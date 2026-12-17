"use strict";
/* V17 · Motor adaptativo: repaso espaciado, transferencia y sesiones.
   Sin DOM al cargar (se carga antes que progress.js/app.js): Progress y los
   helpers de UI (tr/pair/esc/button/icon/bar, s, lessons, lesson, save,
   render) se resuelven perezosamente en cada llamada. Datos ficticios,
   offline. La evidencia vive en s.adaptive={attempts,reviews,session,
   sessions}; el historial de intentos nunca se borra al fallar. */
globalThis.Adaptive = (() => {
  const DAY = 86400000;
  const INTERVALS = [1, 3, 7, 14, 30]; // días por stage 0..4
  const MODES = ["theory", "guided", "autonomous", "retention"];
  const SESSION_XP = { 15: 10, 30: 20, 60: 35, 120: 60 };
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const num = (v, d = 0) => Number.isFinite(+v) ? +v : d;
  const clamp01 = v => Math.max(0, Math.min(1, num(v, 0)));
  const fmtDate = t => Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : "—";
  const pct = v => v == null ? "—" : Math.round(v * 100) + "%";

  /* ---------- acceso perezoso a globales del runtime ---------- */
  const globalState = () => { try { return typeof s !== "undefined" ? s : globalThis.s; } catch { return globalThis.s; } };
  const globalLessons = () => {
    try { if (typeof lessons !== "undefined" && Array.isArray(lessons)) return lessons; } catch {}
    return Array.isArray(globalThis.Course) ? globalThis.Course.flatMap(m => m.lessons || []) : [];
  };
  const findLesson = id => {
    try { if (typeof lesson === "function") { const l = lesson(id); if (l) return l; } } catch {}
    return globalLessons().find(l => l.id === id) || null;
  };
  const progress = () => (typeof globalThis.Progress === "object" && globalThis.Progress) || null;
  const langIdx = st => st && st.lang === "pt" ? 1 : st && st.lang === "en" ? 2 : 0;
  const escH = v => { try { if (typeof esc === "function") return esc(v); } catch {}
    return String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); };
  const trH = (es, pt, en) => { try { if (typeof tr === "function") return tr(es, pt, en); } catch {}
    const i = langIdx(globalState()); return [es, pt, en][i] ?? es; };
  const pairH = p => { if (!Array.isArray(p)) return String(p ?? "");
    try { if (typeof pair === "function") return pair(p); } catch {}
    return p[langIdx(globalState())] ?? p[0] ?? ""; };
  const buttonH = (text, action, value = "", cls = "primary") => {
    try { if (typeof button === "function") return button(text, action, value, cls); } catch {}
    return `<button type="button" class="${cls}" data-a="${action}" data-v="${escH(value)}">${text}</button>`; };
  const iconH = (id, size) => { try { if (typeof icon === "function") return icon(id, size); } catch {} return ""; };
  const barH = n => { try { if (typeof bar === "function") return bar(n); } catch {}
    return `<div class="track" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, n))}%"></i></div>`; };

  /* ---------- estado ---------- */
  function ensure(st) {
    if (!isObj(st)) throw new TypeError("Adaptive.ensure: estado inválido");
    if (!isObj(st.adaptive)) st.adaptive = { attempts: [], reviews: {}, session: null, sessions: [] };
    const a = st.adaptive;
    if (!Array.isArray(a.attempts)) a.attempts = [];
    if (!isObj(a.reviews)) a.reviews = {};
    if (!("session" in a) || (a.session !== null && !isObj(a.session))) a.session = null;
    if (!Array.isArray(a.sessions)) a.sessions = [];
    // Contenedores que Progress espera; no se pisa nada válido existente.
    for (const k of ["competencies", "cards", "errors", "done"]) if (!isObj(st[k])) st[k] = {};
    return a;
  }
  // Lectura sin mutar: consultas puras sobre estados aún sin adaptive.
  const peek = st => isObj(st) && isObj(st.adaptive)
    ? { attempts: Array.isArray(st.adaptive.attempts) ? st.adaptive.attempts : [],
        reviews: isObj(st.adaptive.reviews) ? st.adaptive.reviews : {},
        session: isObj(st.adaptive.session) ? st.adaptive.session : null,
        sessions: Array.isArray(st.adaptive.sessions) ? st.adaptive.sessions : [] }
    : { attempts: [], reviews: {}, session: null, sessions: [] };
  const attemptsOf = (st, skill) => peek(st).attempts.filter(x => x && x.skill === skill);

  /* ---------- aleatoriedad determinista / variantes ---------- */
  function hashSeed(seed) {
    const str = String(seed ?? "");
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) { // mulberry32
    let a = hashSeed(seed);
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffled(arr, seed) {
    const out = Array.isArray(arr) ? arr.slice() : [];
    const rand = rng(seed);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out; // permutación; la entrada no se muta
  }
  /* Variante reproducible por intento: mismo skill+conteo => mismos datos;
     conteo distinto => caso nuevo (caseId distinto) y datos distintos. */
  function variantFor(skill, attemptCount = 0) {
    const n = Math.max(0, Math.floor(num(attemptCount, 0)));
    const seed = hashSeed(String(skill) + "#" + n);
    const rand = rng(seed);
    const sites = ["Curitiba", "São José dos Pinhais", "Pinhais", "Colombo", "Araucária"];
    const codes = ["HTTP 503", "timeout", "DNS NXDOMAIN", "HTTP 401", "sem rota"];
    return { skill: String(skill), attempt: n, seed, variant: seed % 1000,
      caseId: String(skill) + ".case." + n, version: 1, orderSeed: seed,
      data: { site: sites[Math.floor(rand() * sites.length)],
        users: 2 + Math.floor(rand() * 28),
        minutes: 5 + Math.floor(rand() * 55),
        hour: String(7 + Math.floor(rand() * 12)).padStart(2, "0") + ":" + String(Math.floor(rand() * 60)).padStart(2, "0"),
        code: codes[Math.floor(rand() * codes.length)] } };
  }

  /* ---------- registro de intentos y programación ---------- */
  function schedule(st, skill) {
    const r = peek(st).reviews[skill];
    if (isObj(r) && Number.isFinite(r.nextDue))
      return { ...r, history: Array.isArray(r.history) ? r.history.slice() : [],
        intervalDays: INTERVALS[Math.max(0, Math.min(INTERVALS.length - 1, r.stage | 0))] };
    const card = isObj(st) && isObj(st.cards) ? st.cards[skill] : null;
    if (card && Number.isFinite(card.due))
      return { skill, stage: null, intervalDays: card.interval ?? null, nextDue: card.due,
        lastAt: null, lastOk: null, source: "card", history: [] };
    return null;
  }
  function dueReviews(st, now = Date.now()) {
    const bySkill = new Map();
    for (const r of Object.values(peek(st).reviews))
      if (isObj(r) && r.skill && Number.isFinite(r.nextDue) && r.nextDue <= now)
        bySkill.set(r.skill, { ...r, source: "adaptive",
          intervalDays: INTERVALS[Math.max(0, Math.min(INTERVALS.length - 1, r.stage | 0))] });
    if (isObj(st) && isObj(st.cards))
      for (const [skill, card] of Object.entries(st.cards))
        if (card && Number.isFinite(card.due) && card.due <= now) {
          const prev = bySkill.get(skill);
          if (!prev || card.due < prev.nextDue)
            bySkill.set(skill, { skill, stage: prev ? prev.stage : null,
              intervalDays: card.interval ?? (prev && prev.intervalDays) ?? null,
              nextDue: card.due, source: prev ? "adaptive+card" : "card", history: [] });
        }
    return [...bySkill.values()]
      .map(r => ({ ...r, overdueMs: Math.max(0, now - r.nextDue),
        overdueDays: Math.floor(Math.max(0, now - r.nextDue) / DAY) }))
      .sort((a, b) => a.nextDue - b.nextDue || String(a.skill).localeCompare(String(b.skill)));
  }

  function record(st, input = {}) {
    const a = ensure(st);
    const skill = typeof input.skill === "string" ? input.skill.trim() : "";
    const mode = input.mode;
    if (!skill || !MODES.includes(mode))
      return { recorded: false, duplicate: false, transfer: false, nextDue: null,
        error: !skill ? "skill-required" : "mode-invalid" };
    const at = Number.isFinite(+input.at) && input.at != null ? +input.at : Date.now();
    let id = typeof input.id === "string" && input.id ? input.id : null;
    if (id) {
      const prev = a.attempts.find(x => x && x.id === id);
      if (prev) // dedupe: ni duplica ni reprograma, aunque cambie el payload
        return { recorded: false, duplicate: true, transfer: false,
          nextDue: schedule(st, prev.skill)?.nextDue ?? prev.nextDue ?? null, attempt: { ...prev } };
    } else {
      id = "adaptive." + skill + "." + at + "." + a.attempts.length;
      let k = 1; const base = id;
      while (a.attempts.some(x => x && x.id === id)) id = base + "." + (k++);
    }
    const ok = input.ok === true;
    const caseId = typeof input.caseId === "string" ? input.caseId : "";
    const version = Number.isFinite(+input.version) && input.version != null ? +input.version : 1;
    // Transferencia: acierto autónomo/retención con caso+versión no aprobados antes.
    const seenApproved = a.attempts.some(x => x && x.skill === skill && x.ok === true &&
      x.caseId === caseId && x.version === version);
    const transfer = ok && (mode === "autonomous" || mode === "retention") && !seenApproved;

    const prevReview = isObj(a.reviews[skill]) ? a.reviews[skill] : null;
    let stage, nextDue;
    if (!ok) { stage = 0; nextDue = at + INTERVALS[0] * DAY; } // fallo: repaso en 1 día
    else if (transfer) {
      stage = prevReview ? Math.min(INTERVALS.length - 1, (prevReview.stage | 0) + 1) : 0;
      nextDue = at + INTERVALS[stage] * DAY;
    } else if (prevReview && Number.isFinite(prevReview.nextDue)) {
      // Teoría/guiada o mismo caso ya aprobado: no avanza ni retrasa la retención.
      stage = Math.max(0, Math.min(INTERVALS.length - 1, prevReview.stage | 0));
      nextDue = prevReview.nextDue;
    } else { stage = 0; nextDue = at + INTERVALS[0] * DAY; }

    const attempt = { id, skill, mode, ok,
      hints: Math.max(0, Math.floor(num(input.hints, 0))),
      evidence: typeof input.evidence === "string" ? input.evidence : "",
      autonomy: input.autonomy == null
        ? (mode === "guided" ? 0.5 : mode === "theory" ? 0 : 1) : clamp01(input.autonomy),
      version, caseId, critical: input.critical === true,
      error: typeof input.error === "string" ? input.error : "",
      at, transfer, stage, nextDue };
    a.attempts.push(attempt);
    const history = prevReview && Array.isArray(prevReview.history) ? prevReview.history : [];
    history.push({ at, mode, ok, transfer, stage, nextDue, caseId, version });
    a.reviews[skill] = { skill, stage, intervalDays: INTERVALS[stage], nextDue,
      lastAt: at, lastOk: ok, lastMode: mode, lastCaseId: caseId, lastVersion: version,
      attempts: (prevReview?.attempts || 0) + 1,
      passes: (prevReview?.passes || 0) + (ok ? 1 : 0),
      failures: (prevReview?.failures || 0) + (ok ? 0 : 1),
      transferCount: (prevReview?.transferCount || 0) + (transfer ? 1 : 0),
      history };
    return { recorded: true, duplicate: false, transfer, nextDue, stage, attempt: { ...attempt } };
  }

  /* ---------- resumen por competencia ---------- */
  const STATE_LABEL = {
    "not-started": ["sin iniciar", "não iniciado", "not started"],
    studying: ["en estudio", "em estudo", "studying"],
    revalidate: ["a revalidar", "a revalidar", "needs revalidation"],
    theory: ["teoría aprobada", "teoria aprovada", "theory passed"],
    guided: ["guiada aprobada", "guiada aprovada", "guided passed"],
    demonstrated: ["autónoma demostrada", "autônoma demonstrada", "autonomous demonstrated"],
    review: ["repaso vencido", "revisão vencida", "review due"],
    retained: ["retención demostrada", "retenção demonstrada", "retention demonstrated"],
    critical: ["error crítico vigente", "erro crítico vigente", "open critical error"] };
  const MISSING_LABEL = {
    critical: ["corregir el error crítico", "corrigir o erro crítico", "fix the critical error"],
    theory: ["teoría", "teoria", "theory"], guided: ["práctica guiada", "prática guiada", "guided practice"],
    autonomous: ["práctica autónoma con caso nuevo", "prática autônoma com caso novo", "autonomous practice on a new case"],
    retention: ["retención espaciada con caso nuevo", "retenção espaçada com caso novo", "spaced retention on a new case"],
    review: ["repaso vencido", "revisão vencida", "due review"] };
  const titleOf = l => Array.isArray(l?.title) ? l.title : [String(l?.id || ""), String(l?.id || ""), String(l?.id || "")];

  function skillSummary(st, lessonOrId, now = Date.now()) {
    const l = typeof lessonOrId === "string" ? (findLesson(lessonOrId) || { id: lessonOrId }) : (lessonOrId || {});
    const skill = l.id || String(lessonOrId || "");
    const list = attemptsOf(st, skill);
    const byMode = {};
    for (const m of MODES) {
      const sub = list.filter(x => x.mode === m);
      byMode[m] = { attempts: sub.length, passed: sub.some(x => x.ok === true),
        errors: sub.filter(x => x.ok !== true).length,
        hints: sub.reduce((v, x) => v + (x.hints || 0), 0),
        lastAt: sub.length ? Math.max(...sub.map(x => x.at || 0)) : null };
    }
    const P = progress();
    const evidence = (isObj(st) && isObj(st.competencies) && Array.isArray(st.competencies[skill]?.evidence))
      ? st.competencies[skill].evidence : [];
    const evPassed = m => evidence.some(e => e.result === "passed" && e.mode === m);
    const theoryPassed = byMode.theory.passed ||
      !!(P && isObj(st?.done) && l.id && P.learned && P.learned(st, l));
    const guidedPassed = byMode.guided.passed || evPassed("guided") ||
      !!(P && l.id && P.practiced && P.practiced(st, l));
    const autonomousPassed = byMode.autonomous.passed || evPassed("autonomous");
    const retentionPassed = byMode.retention.passed || evPassed("retention");
    // Crítico vigente: fallos críticos tras el último acierto autónomo/retención,
    // o los que Progress aún no da por resueltos (máx., no suma: puede ser el mismo).
    const lastAutoPass = Math.max(0, ...list
      .filter(x => x.ok === true && (x.mode === "autonomous" || x.mode === "retention"))
      .map(x => x.at || 0));
    const adaptiveCritical = list.filter(x => x.critical === true && x.ok !== true && (x.at || 0) > lastAutoPass).length;
    let progressCritical = 0;
    try { if (P && P.criticalErrors) progressCritical = P.criticalErrors(st, skill).length; } catch {}
    const critical = Math.max(adaptiveCritical, progressCritical);
    const sched = schedule(st, skill);
    const nextDue = sched ? sched.nextDue : null;
    const due = nextDue != null && nextDue <= now;
    let base = null;
    try { if (P && P.competencyState && isObj(st?.cards) && isObj(st?.competencies) && l.id)
      base = P.competencyState(st, l, now); } catch {}
    let state;
    if (critical > 0) state = "critical";
    else if (retentionPassed) state = "retained";
    else if (due && (guidedPassed || autonomousPassed)) state = "review";
    else if (autonomousPassed) state = "demonstrated";
    else if (guidedPassed) state = "guided";
    else if (theoryPassed) state = "theory";
    else if (base === "revalidate" || base === "studying") state = base;
    else if (list.length || evidence.length || st?.last === skill) state = "studying";
    else state = "not-started";
    const missing = [];
    if (critical > 0) missing.push("critical");
    if (!theoryPassed) missing.push("theory");
    if (!guidedPassed) missing.push("guided");
    if (!autonomousPassed) missing.push("autonomous");
    if (!retentionPassed) missing.push("retention");
    else if (due) missing.push("review");
    const errors = list.length ? list.filter(x => x.ok !== true).length
      : (isObj(st?.errors) ? (st.errors[skill] || 0) : 0);
    const last = list.length ? list.reduce((a, b) => (b.at || 0) >= (a.at || 0) ? b : a) : null;
    return { skill, lesson: l.id ? l : null, state,
      attempts: list.length, errors,
      hints: list.reduce((v, x) => v + (x.hints || 0), 0),
      autonomyAvg: list.length ? list.reduce((v, x) => v + clamp01(x.autonomy), 0) / list.length : null,
      lastAt: last ? last.at : null, lastAttempt: last ? { ...last } : null,
      critical, nextDue, stage: sched ? sched.stage : null, due,
      theoryPassed, guidedPassed, autonomousPassed, retentionPassed,
      byMode, evidenceCount: evidence.length, missing };
  }

  const lessonsOf = input => {
    if (Array.isArray(input) && input.length && Array.isArray(input[0]?.lessons))
      return input.flatMap(m => m.lessons || []); // acepta módulos Course
    return Array.isArray(input) ? input : globalLessons();
  };
  const explain = (sum, l) => {
    const t = titleOf(l), miss = i => sum.missing.map(m => MISSING_LABEL[m][i]).join(", ") || "—";
    const mk = i => [
      `${t[i] ?? t[0]} (${sum.skill}): ${STATE_LABEL[sum.state][i]}; ${sum.attempts} intento(s), ${sum.errors} error(es), ${sum.hints} pista(s), autonomía media ${pct(sum.autonomyAvg)}${sum.critical ? `, ${sum.critical} crítico(s) vigente(s)` : ""}; falta: ${miss(i)}; próximo repaso: ${fmtDate(sum.nextDue)}.`,
      `${t[i] ?? t[0]} (${sum.skill}): ${STATE_LABEL[sum.state][i]}; ${sum.attempts} tentativa(s), ${sum.errors} erro(s), ${sum.hints} dica(s), autonomia média ${pct(sum.autonomyAvg)}${sum.critical ? `, ${sum.critical} crítico(s) vigente(s)` : ""}; falta: ${miss(i)}; próxima revisão: ${fmtDate(sum.nextDue)}.`,
      `${t[i] ?? t[0]} (${sum.skill}): ${STATE_LABEL[sum.state][i]}; ${sum.attempts} attempt(s), ${sum.errors} error(s), ${sum.hints} hint(s), average autonomy ${pct(sum.autonomyAvg)}${sum.critical ? `, ${sum.critical} open critical error(s)` : ""}; missing: ${miss(i)}; next review: ${fmtDate(sum.nextDue)}.`][i];
    return [mk(0), mk(1), mk(2)];
  };

  /* ---------- recomendación ---------- */
  function recommend(st, input, now = Date.now()) {
    const list = lessonsOf(input);
    if (!list.length)
      return { lesson: null, kind: "complete", mode: null,
        reason: ["No hay lecciones cargadas para recomendar.", "Não há aulas carregadas para recomendar.", "No lessons loaded to recommend."] };
    const rows = list.map((l, i) => ({ l, i, sum: skillSummary(st, l, now) }));
    const pick = (row, kind, mode, reason) => ({ lesson: row.l, kind, mode, reason,
      summary: row.sum, variant: variantFor(row.l.id, row.sum.attempts) });
    const t = r => titleOf(r.l);
    // 1 · crítico vigente
    let cand = rows.filter(r => r.sum.critical > 0)
      .sort((a, b) => a.i - b.i)[0];
    if (cand) return pick(cand, "critical", "autonomous", [0, 1, 2].map(i => [
      `Error crítico vigente en ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): ${cand.sum.critical} sin corregir, ${cand.sum.errors} error(es) en ${cand.sum.attempts} intento(s). Repítelo en autónomo con un caso nuevo antes de avanzar.`,
      `Erro crítico vigente em ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): ${cand.sum.critical} sem corrigir, ${cand.sum.errors} erro(s) em ${cand.sum.attempts} tentativa(s). Repita em autônomo com um caso novo antes de avançar.`,
      `Open critical error in ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): ${cand.sum.critical} uncorrected, ${cand.sum.errors} error(s) in ${cand.sum.attempts} attempt(s). Redo it autonomously on a new case before moving on.`][i]));
    // 2 · repaso vencido (el más vencido primero)
    cand = rows.filter(r => r.sum.due && (r.sum.attempts > 0 || r.sum.theoryPassed || r.sum.guidedPassed))
      .sort((a, b) => a.sum.nextDue - b.sum.nextDue || a.i - b.i)[0];
    if (cand) { const days = Math.floor((now - cand.sum.nextDue) / DAY);
      return pick(cand, "due-review", cand.sum.autonomousPassed ? "retention" : "autonomous", [0, 1, 2].map(i => [
        `Repaso vencido de ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): tocaba el ${fmtDate(cand.sum.nextDue)}${days ? `, hace ${days} día(s)` : " hoy"} (stage ${cand.sum.stage ?? "—"}). Hazlo con un caso nuevo para que cuente como transferencia.`,
        `Revisão vencida de ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): era em ${fmtDate(cand.sum.nextDue)}${days ? `, há ${days} dia(s)` : " hoje"} (stage ${cand.sum.stage ?? "—"}). Faça com um caso novo para contar como transferência.`,
        `Overdue review of ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): due ${fmtDate(cand.sum.nextDue)}${days ? `, ${days} day(s) ago` : " today"} (stage ${cand.sum.stage ?? "—"}). Use a new case so it counts as transfer.`][i])); }
    // 3 · fallo reciente (último intento fallido hace ≤3 días, sin acierto posterior)
    cand = rows.filter(r => r.sum.lastAttempt && r.sum.lastAttempt.ok !== true &&
        now - (r.sum.lastAttempt.at || 0) <= 3 * DAY)
      .sort((a, b) => (b.sum.lastAttempt.at || 0) - (a.sum.lastAttempt.at || 0))[0];
    if (cand) return pick(cand, "recent-failure", "guided", [0, 1, 2].map(i => [
      `Fallo reciente en ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) el ${fmtDate(cand.sum.lastAt)} en modo ${cand.sum.lastAttempt.mode} con ${cand.sum.lastAttempt.hints || 0} pista(s). Refuérzalo guiado; el repaso ya está programado para el ${fmtDate(cand.sum.nextDue)}.`,
      `Falha recente em ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) em ${fmtDate(cand.sum.lastAt)} no modo ${cand.sum.lastAttempt.mode} com ${cand.sum.lastAttempt.hints || 0} dica(s). Reforce guiado; a revisão já está programada para ${fmtDate(cand.sum.nextDue)}.`,
      `Recent failure in ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) on ${fmtDate(cand.sum.lastAt)} in ${cand.sum.lastAttempt.mode} mode with ${cand.sum.lastAttempt.hints || 0} hint(s). Reinforce it guided; review is already scheduled for ${fmtDate(cand.sum.nextDue)}.`][i]));
    // 4 · teoría sin guiada
    cand = rows.find(r => r.sum.theoryPassed && !r.sum.guidedPassed);
    if (cand) return pick(cand, "theory-to-guided", "guided", [0, 1, 2].map(i => [
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): teoría aprobada (${cand.sum.byMode.theory.attempts} intento(s)) pero sin práctica guiada verificada. Toca el laboratorio guiado.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): teoria aprovada (${cand.sum.byMode.theory.attempts} tentativa(s)), mas sem prática guiada verificada. Hora do laboratório guiado.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): theory passed (${cand.sum.byMode.theory.attempts} attempt(s)) but no verified guided practice yet. Time for the guided lab.`][i]));
    // 5 · guiada sin autónoma
    cand = rows.find(r => r.sum.guidedPassed && !r.sum.autonomousPassed);
    if (cand) return pick(cand, "guided-to-autonomous", "autonomous", [0, 1, 2].map(i => [
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): guiada aprobada, autonomía media ${pct(cand.sum.autonomyAvg)}, pero sin acierto autónomo con caso nuevo. Ese es el siguiente salto.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): guiada aprovada, autonomia média ${pct(cand.sum.autonomyAvg)}, mas sem acerto autônomo com caso novo. Esse é o próximo salto.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): guided passed, average autonomy ${pct(cand.sum.autonomyAvg)}, but no autonomous success on a new case yet. That is the next jump.`][i]));
    // 6 · siguiente sin iniciar (antes, lo empezado/a revalidar)
    cand = rows.find(r => r.sum.state === "studying" || r.sum.state === "revalidate") ||
      rows.find(r => r.sum.state === "not-started");
    if (cand) return pick(cand, "next-lesson", "theory", [0, 1, 2].map(i => [
      `Siguiente en la ruta: ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}), estado ${STATE_LABEL[cand.sum.state][i]}, ${cand.sum.attempts} intento(s). Empieza por la teoría y su evaluación.`,
      `Próxima na trilha: ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}), estado ${STATE_LABEL[cand.sum.state][i]}, ${cand.sum.attempts} tentativa(s). Comece pela teoria e sua avaliação.`,
      `Next on the path: ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}), state ${STATE_LABEL[cand.sum.state][i]}, ${cand.sum.attempts} attempt(s). Start with the theory and its quiz.`][i]));
    // Sin pendientes urgentes: retención programada más cercana, o ruta completa.
    cand = rows.filter(r => !r.sum.retentionPassed)
      .sort((a, b) => (a.sum.nextDue ?? Infinity) - (b.sum.nextDue ?? Infinity) || a.i - b.i)[0];
    if (cand) return pick(cand, "retention", "retention", [0, 1, 2].map(i => [
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): autónoma demostrada; falta la retención espaciada con caso nuevo, programada para el ${fmtDate(cand.sum.nextDue)}.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): autônoma demonstrada; falta a retenção espaçada com caso novo, programada para ${fmtDate(cand.sum.nextDue)}.`,
      `${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}): autonomous demonstrated; spaced retention on a new case is still missing, scheduled for ${fmtDate(cand.sum.nextDue)}.`][i]));
    cand = rows.slice().sort((a, b) => (a.sum.nextDue ?? Infinity) - (b.sum.nextDue ?? Infinity))[0];
    return pick(cand, "complete", "retention", [0, 1, 2].map(i => [
      `Todas las competencias tienen retención demostrada. El próximo repaso es ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) el ${fmtDate(cand.sum.nextDue)}; no hay un promedio que lo sustituya.`,
      `Todas as competências têm retenção demonstrada. A próxima revisão é ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) em ${fmtDate(cand.sum.nextDue)}; não há média que substitua isso.`,
      `Every competency has demonstrated retention. Next review is ${t(cand)[i] ?? t(cand)[0]} (${cand.l.id}) on ${fmtDate(cand.sum.nextDue)}; no average replaces that.`][i]));
  }

  /* ---------- preparación por competencia (sin veredicto binario) ---------- */
  function readiness(st, input, now = Date.now()) {
    const list = lessonsOf(input);
    const counts = { "not-started": 0, studying: 0, revalidate: 0, theory: 0,
      guided: 0, demonstrated: 0, review: 0, retained: 0, critical: 0 };
    const competencies = list.map(l => {
      const sum = skillSummary(st, l, now);
      counts[sum.state] = (counts[sum.state] || 0) + 1;
      return { skill: l.id, lesson: l, title: titleOf(l), state: sum.state,
        attempts: sum.attempts, errors: sum.errors, hints: sum.hints,
        autonomyAvg: sum.autonomyAvg, lastAt: sum.lastAt, critical: sum.critical,
        nextDue: sum.nextDue, stage: sum.stage, missing: sum.missing.slice(),
        byMode: sum.byMode, explanation: explain(sum, l),
        nextExercise: { skill: l.id, mode: sum.critical > 0 ? "autonomous"
            : sum.missing.includes("theory") ? "theory"
            : sum.missing.includes("guided") ? "guided"
            : sum.missing.includes("autonomous") ? "autonomous" : "retention",
          variant: variantFor(l.id, sum.attempts) } };
    });
    const critical = competencies.filter(c => c.critical > 0)
      .map(c => ({ skill: c.skill, lesson: c.lesson, title: c.title, critical: c.critical,
        missing: c.missing, nextDue: c.nextDue, explanation: c.explanation }));
    const rec = recommend(st, list, now);
    const nextExercise = rec.lesson
      ? { lesson: rec.lesson, skill: rec.lesson.id, kind: rec.kind, mode: rec.mode,
          reason: rec.reason, variant: rec.variant }
      : { lesson: null, skill: null, kind: rec.kind, mode: rec.mode, reason: rec.reason, variant: null };
    return { competencies, counts, critical, nextExercise, recommendation: rec, generatedAt: now };
  }

  /* ---------- sesiones de estudio ---------- */
  const BLOCK_LABEL = {
    theory: ["Teoría", "Teoria", "Theory"],
    practice: ["Práctica", "Prática", "Practice"],
    portuguese: ["Portugués técnico", "Português técnico", "Technical Portuguese"] };
  /* Bloques proporcionales a 120=60 teoría+45 práctica+15 portugués;
     el redondeo por mayor resto garantiza que suman exacto. */
  function sessionPlan(minutes) {
    const total = Math.max(0, Math.round(num(minutes, 0)));
    if (!total) { const empty = []; empty.minutes = 0; empty.total = 0; empty.blocks = []; return empty; }
    const exact = total === 120 ? [60, 45, 15]
      : [total * 0.5, total * 0.375, total * 0.125];
    const base = exact.map(Math.floor);
    let rest = total - base.reduce((a, b) => a + b, 0);
    exact.map((v, i) => [v - base[i], i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])
      .forEach(([, i]) => { if (rest > 0) { base[i]++; rest--; } });
    const kinds = ["theory", "practice", "portuguese"];
    const blocks = kinds.map((kind, i) => ({ kind, minutes: base[i], label: BLOCK_LABEL[kind].slice() }))
      .filter(b => b.minutes > 0);
    blocks.minutes = total; blocks.total = total;
    blocks.blocks = blocks.map(b => ({ ...b, label: b.label.slice() }));
    return blocks;
  }
  const sessionElapsed = (st, now = Date.now()) => {
    const ses = peek(st).session;
    if (!ses) return 0;
    return Math.max(0, (ses.elapsedMs || 0) +
      (ses.status === "active" && ses.lastResumedAt != null ? Math.max(0, now - ses.lastResumedAt) : 0));
  };
  function startSession(st, minutes, now = Date.now()) {
    const a = ensure(st);
    if (a.session && (a.session.status === "active" || a.session.status === "paused"))
      return a.session; // no se pierde el tiempo ya acumulado
    const mins = [15, 30, 60, 120].includes(+minutes) ? +minutes
      : Math.max(1, Math.round(num(minutes, 30)));
    let id = "session-" + now + "-" + a.sessions.length, k = 1; const baseId = id;
    while (a.sessions.some(x => x && x.id === id) || st.done["adaptive." + id] === true)
      id = baseId + "-" + (k++);
    a.session = { id, minutes: mins,
      plan: sessionPlan(mins).map(b => ({ kind: b.kind, minutes: b.minutes, label: b.label.slice() })),
      startedAt: now, lastResumedAt: now, pausedAt: null, elapsedMs: 0,
      status: "active", completedAt: null, xp: 0 };
    return a.session;
  }
  function pauseSession(st, now = Date.now()) {
    const a = ensure(st), ses = a.session;
    if (!ses || ses.status !== "active") return ses || null;
    ses.elapsedMs = sessionElapsed(st, now);
    ses.pausedAt = now; ses.lastResumedAt = null; ses.status = "paused";
    return ses;
  }
  function resumeSession(st, now = Date.now()) {
    const a = ensure(st), ses = a.session;
    if (!ses || ses.status !== "paused") return ses || null;
    ses.pausedAt = null; ses.lastResumedAt = now; ses.status = "active";
    return ses;
  }
  function completeSession(st, now = Date.now()) {
    const a = ensure(st), ses = a.session;
    if (!ses) {
      const last = a.sessions[a.sessions.length - 1] || null;
      return { completed: false, duplicate: !!last, xp: 0,
        elapsedMs: last ? (last.elapsedMs || 0) : 0, session: last };
    }
    const already = a.sessions.some(x => x && x.id === ses.id);
    ses.elapsedMs = sessionElapsed(st, now);
    ses.status = "completed"; ses.completedAt = now;
    ses.pausedAt = null; ses.lastResumedAt = null;
    let xp = 0;
    if (!already) {
      const points = SESSION_XP[ses.minutes] ?? Math.max(5, Math.round(ses.minutes / 2));
      const P = progress();
      // XP una sola vez: Progress.award deduplica por id en s.done; restaurar
      // la sesión y repetir completeSession devuelve 0.
      xp = P && P.award ? P.award(st, "adaptive." + ses.id, points, "adaptive.session." + ses.minutes, now)
        : (st.done["adaptive." + ses.id] === true ? 0
          : (st.done["adaptive." + ses.id] = true, st.xp = (st.xp || 0) + points, points));
      ses.xp = xp;
      const studied = Math.min(ses.minutes, Math.round(ses.elapsedMs / 60000));
      if (studied > 0 && Number.isFinite(st.studyMinutes)) st.studyMinutes += studied;
      a.sessions.push(ses);
    } else ses.xp = ses.xp || 0;
    a.session = null;
    return { completed: !already, duplicate: already, xp, elapsedMs: ses.elapsedMs, session: ses };
  }

  /* ---------- vista Repaso/Estadísticas ---------- */
  function view() {
    const st = globalState();
    if (!isObj(st)) return "";
    const now = Date.now(), list = globalLessons();
    const rec = recommend(st, list, now);
    const ready = readiness(st, list, now);
    const a = peek(st), ses = a.session;
    const i = langIdx(st);
    const stateLabel = sName => trH(...STATE_LABEL[sName]);
    const missingLabel = m => trH(...MISSING_LABEL[m]);
    const reviews = Object.values(a.reviews)
      .filter(r => isObj(r) && r.skill).sort((x, y) => (x.nextDue || 0) - (y.nextDue || 0));
    const elapsedMin = Math.floor(sessionElapsed(st, now) / 60000);
    const planText = mins => sessionPlan(mins)
      .map(b => `${trH(...b.label)} ${b.minutes} min`).join(" · ");
    const recTitle = rec.lesson ? pairH(titleOf(rec.lesson)) : "";
    return `<section class="card adaptive">
      <p class="eyebrow">${trH("Repaso adaptativo", "Revisão adaptativa", "Adaptive review")}</p>
      <h2>${trH("Siguiente ejercicio recomendado", "Próximo exercício recomendado", "Recommended next exercise")}</h2>
      ${rec.lesson ? `<p><b>${escH(recTitle)}</b> <small>(${escH(rec.lesson.id)} · ${escH(rec.kind)})</small></p>
      <p>${escH(rec.reason[i] ?? rec.reason[0])}</p>
      <div class="actions">${buttonH(iconH("next", 16) + trH("Abrir lección", "Abrir aula", "Open lesson"), "lesson", rec.lesson.id)}</div>`
      : `<p>${escH(rec.reason[i] ?? rec.reason[0])}</p>`}
      <h3>${trH("Sesión de estudio", "Sessão de estudo", "Study session")}</h3>
      <p>${ses
        ? `${trH("En curso", "Em andamento", "In progress")}: ${ses.minutes} min · ${elapsedMin} min ${trH("acumulados", "acumulados", "elapsed")} · ${ses.status === "paused" ? trH("en pausa", "pausada", "paused") : trH("activa", "ativa", "active")} (${planText(ses.minutes)})`
        : trH("Elige duración; la pausa no cuenta como tiempo de estudio.", "Escolha a duração; a pausa não conta como tempo de estudo.", "Pick a length; paused time does not count as study time.")}</p>
      <div class="actions">${[15, 30, 60, 120].map(m =>
        buttonH(`${m} min`, "adaptive-session", String(m), ses && ses.minutes === m ? "primary" : "soft")).join("")}</div>
      <p><small>${[15, 30, 60, 120].map(m => `${m}: ${planText(m)}`).join("<br>")}</small></p>
      <div class="actions">
        ${buttonH(trH("Pausar", "Pausar", "Pause"), "adaptive-pause", "", "soft")}
        ${buttonH(trH("Reanudar", "Retomar", "Resume"), "adaptive-resume", "", "soft")}
        ${buttonH(trH("Completar sesión", "Concluir sessão", "Complete session"), "adaptive-complete", "")}
      </div>
      <h3>${trH("Revisiones programadas", "Revisões programadas", "Scheduled reviews")} · ${INTERVALS.join(" / ")} ${trH("días", "dias", "days")}</h3>
      ${reviews.length ? `<div class="list">${reviews.map(r => {
        const l = findLesson(r.skill), dueNow = r.nextDue <= now;
        return `<p class="between"><span class="grow"><b>${escH(l ? pairH(titleOf(l)) : r.skill)}</b>
          <small> (${escH(r.skill)}) · stage ${r.stage} · ${INTERVALS[r.stage] ?? "—"} ${trH("días", "dias", "days")}</small></span>
          <span>${dueNow ? `<strong>${trH("VENCIDA", "VENCIDA", "DUE")}</strong> ` : ""}${fmtDate(r.nextDue)}</span></p>`;
      }).join("")}</div>`
      : `<p>${trH("Todavía no hay revisiones programadas: aparecen tras el primer intento registrado.", "Ainda não há revisões programadas: elas aparecem após a primeira tentativa registrada.", "No reviews scheduled yet: they appear after the first recorded attempt.")}</p>`}
      <h3>${trH("Preparación por competencia", "Preparação por competência", "Readiness by competency")}</h3>
      <p><small>${Object.entries(ready.counts).filter(([, n]) => n > 0)
        .map(([sName, n]) => `${stateLabel(sName)}: ${n}`).join(" · ") || "—"}</small></p>
      ${ready.critical.length ? `<p><strong>${trH("CRÍTICO", "CRÍTICO", "CRITICAL")}:</strong> ${ready.critical
        .map(c => `${escH(pairH(c.title))} (${escH(c.skill)}) × ${c.critical}`).join(", ")}</p>` : ""}
      <div class="list">${ready.competencies.map(c => `<p class="between">
        <span class="grow"><b>${escH(pairH(c.title))}</b> <small>(${escH(c.skill)})</small><br>
        <small>${stateLabel(c.state)} · ${c.attempts} ${trH("intento(s)", "tentativa(s)", "attempt(s)")} · ${c.errors} ${trH("error(es)", "erro(s)", "error(s)")} · ${c.hints} ${trH("pista(s)", "dica(s)", "hint(s)")} · ${trH("autonomía", "autonomia", "autonomy")} ${pct(c.autonomyAvg)}${c.critical ? ` · <strong>${trH("CRÍTICO", "CRÍTICO", "CRITICAL")} × ${c.critical}</strong>` : ""}<br>
        ${trH("Falta", "Falta", "Missing")}: ${c.missing.map(missingLabel).join(", ") || "—"} · ${trH("próximo repaso", "próxima revisão", "next review")}: ${fmtDate(c.nextDue)} · ${trH("siguiente ejercicio", "próximo exercício", "next exercise")}: ${escH(c.nextExercise.mode)} (${escH(c.nextExercise.variant.caseId)})</small></span>
        </p>`).join("")}</div>
      <p><small>${trH("Sin promedio binario: cada competencia muestra su evidencia, lo que falta y su siguiente ejercicio.", "Sem média binária: cada competência mostra sua evidência, o que falta e seu próximo exercício.", "No binary average: each competency shows its evidence, what is missing and its next exercise.")}</small></p>
    </section>`;
  }

  function action(a, v) {
    if (!["adaptive-session", "adaptive-pause", "adaptive-resume", "adaptive-complete"].includes(a))
      return false;
    const st = globalState();
    if (!isObj(st)) return false;
    const now = Date.now();
    if (a === "adaptive-session") startSession(st, +v, now);
    else if (a === "adaptive-pause") pauseSession(st, now);
    else if (a === "adaptive-resume") resumeSession(st, now);
    else completeSession(st, now);
    try { if (typeof save === "function") save(); } catch {}
    try { if (typeof render === "function") render(false); } catch {}
    return true;
  }

  return { INTERVALS: INTERVALS.slice(), MODES: MODES.slice(),
    ensure, record, dueReviews, schedule, shuffled, variantFor,
    skillSummary, recommend, readiness, sessionPlan,
    startSession, pauseSession, resumeSession, completeSession, sessionElapsed,
    view, action };
})();
