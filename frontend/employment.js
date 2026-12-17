"use strict";
/* V18 · Empleabilidad: hito 50% (examen de 10 casos), examen final y
   entrevista PT-BR son tres cosas distintas; ninguna garantiza empleo.
   Portafolio/CV solo con evidencia real registrada y etiquetada como
   simulación. Postulaciones: registro local, nunca se envía nada.
   Sin DOM al cargar: los helpers de app.js (tr/pair/esc/button/icon/bar/s,
   save/render) se resuelven al llamar, con fallback para pruebas en vm. */
globalThis.Employment = (() => {
  const G = name => globalThis[name];
  const obj = v => v && typeof v === "object" && !Array.isArray(v);
  const str = v => typeof v === "string" ? v : "";
  const DIMS = ["diagnosis", "communication", "evidence", "limits"];
  const STATUSES = ["saved", "applied", "interview", "offer", "rejected"];
  const INTERVIEW_XP = 60;

  /* ---------- helpers de runtime (app.js) con fallback ---------- */
  function globalState() { try { return s; } catch { return globalThis.s || null; } }
  function T(es, pt, en) {
    try { return tr(es, pt, en); } catch {
      const lang = globalState()?.lang;
      return lang === "pt" ? pt : lang === "en" ? (en ?? es) : es;
    }
  }
  function ESC(v) {
    try { return esc(v); } catch {
      return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
  }
  function BTN(text, action, value = "", cls = "primary") {
    try { return button(text, action, value, cls); } catch {
      return `<button type="button" class="${cls}" data-a="${action}" data-v="${ESC(value)}">${text}</button>`;
    }
  }
  function ICON(id, size) { try { return icon(id, size); } catch { return ""; } }
  function BAR(n) {
    try { return bar(n); } catch {
      return `<div class="track" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, n))}%"></i></div>`;
    }
  }
  function PAIR(p) {
    try { return pair(p); } catch {
      const lang = globalState()?.lang;
      return p[lang === "pt" ? 1 : lang === "en" ? 2 : 0] ?? p[0];
    }
  }
  function saveRender() {
    try { save(); } catch { /* integración aún no cargada */ }
    try { render(false); } catch { /* idem */ }
  }

  /* ---------- estado ---------- */
  function ensure(s) {
    if (!obj(s)) return s;
    if (!obj(s.employment)) s.employment = {};
    const e = s.employment;
    if (!obj(e.interview)) e.interview = {};
    if (!Number.isInteger(e.interview.index) || e.interview.index < 0) e.interview.index = 0;
    if (!Array.isArray(e.interview.answers)) e.interview.answers = [];
    e.interview.index = Math.min(e.interview.index, 6);
    e.interview.done = e.interview.done === true || e.interview.answers.filter(Boolean).length >= 6;
    if (e.interview.done) e.interview.index = 6;
    if (!obj(e.cv)) e.cv = {};
    for (const k of ["role", "summary", "skills", "links"]) e.cv[k] = str(e.cv[k]);
    if (!Array.isArray(e.applications)) e.applications = [];
    if (!obj(e.checklist)) e.checklist = {};
    return e;
  }

  /* ---------- hito 50% vs examen final vs entrevista ---------- */
  function milestone(s) {
    ensure(s);
    const P = G("Progress"), A = G("Assessment");
    const ready = !!(P && P.ready(s));
    const percent = P ? P.percent(s) : 0;
    const unlocked = !!(P && P.unlocked(s));
    let best = null;
    for (const r of Array.isArray(s.results) ? s.results : []) {
      if (!A || !Array.isArray(r?.answers) || r.answers.length !== 10 || !A.verified(r)) continue;
      const correct = r.answers.filter(Boolean).length;
      const entry = {
        correct,
        passed: A.score(r.answers).passed === true,
        criticalOk: (A.critical || []).every(i => r.answers[i] === true)
      };
      if (!best || entry.correct > best.correct || (entry.correct === best.correct && entry.passed && !best.passed)) best = entry;
    }
    const finalExam = s.parity?.done?.finalexam === true;
    const interviewDone = s.employment.interview.done === true;
    const missing = [[], [], []];
    const add = (es, pt, en) => { missing[0].push(es); missing[1].push(pt); missing[2].push(en); };
    if (!ready) add("completar los módulos 1–5 para habilitar el examen del 50%",
      "concluir os módulos 1–5 para liberar o exame dos 50%",
      "finish modules 1–5 to unlock the 50% exam");
    else if (!best) add("rendir el examen de 10 casos (mínimo 8 correctos y todas las competencias críticas)",
      "fazer o exame de 10 casos (mínimo 8 acertos e todas as competências críticas)",
      "take the 10-case exam (at least 8 correct and every critical competency)");
    else if (!best.passed) add(
      `superar el examen de 10 casos: mejor resultado ${best.correct}/10${best.criticalOk ? "" : " con una competencia crítica fallada"}; se exige mínimo 8 y críticas correctas`,
      `passar no exame de 10 casos: melhor resultado ${best.correct}/10${best.criticalOk ? "" : " com uma competência crítica reprovada"}; exige-se mínimo 8 e críticas corretas`,
      `pass the 10-case exam: best result ${best.correct}/10${best.criticalOk ? "" : " with a failed critical competency"}; at least 8 and criticals correct are required`);
    if (!finalExam) add("aprobar el examen final (distinto del hito del 50%)",
      "passar no exame final (diferente do marco dos 50%)",
      "pass the final exam (separate from the 50% milestone)");
    if (!interviewDone) add("completar la entrevista simulada en portugués (6 preguntas)",
      "concluir a entrevista simulada em português (6 perguntas)",
      "complete the simulated Portuguese interview (6 questions)");
    const head = [
      "Hito del 50%, examen final y entrevista se miden por separado. ",
      "Marco dos 50%, exame final e entrevista são medidos separadamente. ",
      "The 50% milestone, final exam and interview are measured separately. "];
    const tail = [
      " Cumplirlos demuestra preparación en simulaciones; no garantiza empleo.",
      " Cumprir os três demonstra preparo em simulações; não garante emprego.",
      " Meeting them shows preparation in simulations; it does not guarantee a job."];
    const explanation = missing.map((list, i) => head[i] + (list.length
      ? ["Falta: ", "Falta: ", "Still missing: "][i] + list.join("; ") + "."
      : ["Nada pendiente de los tres hitos.", "Nada pendente dos três marcos.", "Nothing pending on the three milestones."][i]) + tail[i]);
    return { ready, percent, best, unlocked, finalExam, interviewDone, explanation };
  }

  /* ---------- entrevista PT-BR ---------- */
  const INTERVIEW = [
    {
      q: "Um usuário diz que ficou sem rede e o computador mostra IP 169.254.x.x, sem gateway. Como você diagnostica e conduz o atendimento?",
      followups: {
        diagnosis: "Como você diferenciaria uma falha de DHCP de um cabo desconectado ou de um problema só daquele computador?",
        communication: "O que você diria ao usuário enquanto ainda não sabe a causa, e que prazo de retorno combinaria?",
        evidence: "Quais dados exatos você registraria no chamado antes de escalar para redes?",
        limits: "Em que ponto esse caso deixa de ser N1 e o que você não tentaria fazer sozinho?"
      },
      example: "Primeiro confirmo o alcance: é só esse computador ou a sala inteira? Verifico o ipconfig: 169.254.x.x sem gateway indica APIPA, ou seja, sem concessão DHCP utilizável. Testo cabo e porta, comparo com um colega da mesma rede e tento renovar a configuração. Explico ao usuário o impacto e combino um retorno em 15 minutos. Registro no chamado o horário, o IP, os testes e os resultados. Se vários computadores estiverem iguais, escalo para redes com essa evidência, porque servidor DHCP está fora do meu limite de N1."
    },
    {
      q: "Uma usuária está com a conta bloqueada no Active Directory e pede pelo chat para você 'só desbloquear rápido'. O que você faz?",
      followups: {
        diagnosis: "Como você confirma que é bloqueio de conta e não senha expirada ou falta de permissão?",
        communication: "Como você acolhe a pressa da usuária sem pular a validação de identidade?",
        evidence: "O que você anota no chamado sobre a validação e o desbloqueio?",
        limits: "O que você nunca pediria à usuária, mesmo que ela ofereça?"
      },
      example: "Entendo a urgência e explico que preciso validar a identidade pelo canal oficial antes de desbloquear. Nunca peço senha nem código MFA, e oriento a usuária a não compartilhar esses dados com ninguém. Confirmo se é bloqueio de conta, senha expirada ou falta de permissão, porque cada caso tem um caminho. Se o desbloqueio estiver dentro da minha permissão delegada, executo e acompanho o teste de acesso com ela. Registro horário, validação feita e resultado no chamado. Se houver suspeita de comprometimento, escalo para segurança em vez de apenas desbloquear."
    },
    {
      q: "Você recebe ao mesmo tempo um chamado P1 da filial sem faturar e um pedido de troca de mouse de um gerente. Como prioriza e comunica?",
      followups: {
        diagnosis: "Quais perguntas você faz para medir impacto e urgência de cada chamado?",
        communication: "Como você avisa o gerente sem prometer um prazo que não pode cumprir?",
        evidence: "Como o SLA de cada chamado aparece no seu registro?",
        limits: "Quando você aciona seu líder em vez de decidir a prioridade sozinho?"
      },
      example: "Priorizo pelo impacto e pela urgência, não pela hierarquia: a filial sem faturar afeta muitos usuários e a operação, então é o P1. Confirmo o alcance, registro horário e impacto no chamado e aciono a equipe responsável já no início, sem esperar o SLA vencer. Aviso o gerente com respeito, explico que há um incidente maior, ofereço um mouse reserva se existir e combino um prazo de retorno realista. Atualizo os dois chamados com evidências e horários. Se os prazos forem incompatíveis, escalo para o líder decidir com os dados registrados."
    },
    {
      q: "Só uma pessoa não imprime; os colegas usam a mesma impressora normalmente. Como você investiga sem parar a fila de todos?",
      followups: {
        diagnosis: "Qual é o primeiro teste local e como você separa problema do computador de problema da impressora?",
        communication: "Como você mantém a usuária informada enquanto testa?",
        evidence: "Que mensagem de erro e quais passos você registra?",
        limits: "O que você evita reiniciar ou alterar porque afetaria os colegas?"
      },
      example: "Como os colegas imprimem, começo pelo computador da usuária: confirmo a impressora selecionada, a fila local e a mensagem de erro exata. Verifico se há documento travado e o estado do serviço spooler só naquela estação, sem reiniciar o servidor de impressão nem parar a fila de todos. Testo uma página de teste e comparo com o comportamento de um colega. Explico cada passo à usuária e confirmo com ela se voltou a imprimir. Registro erro, horário, testes e resultado no chamado. Se precisar de driver novo ou permissão de administrador, escalo com a evidência coletada."
    },
    {
      q: "O monitoramento dispara alerta de HTTP 503 em um serviço interno. Como você confirma impacto e decide os próximos passos?",
      followups: {
        diagnosis: "Como você confirma se o 503 é real e qual é o alcance: um usuário, uma filial ou todos?",
        communication: "Quem você avisa primeiro e com que informação, sem afirmar causa raiz?",
        evidence: "Quais horários, métricas e testes você anexa ao incidente?",
        limits: "O que você não reinicia nem altera sem autorização da equipe dona do serviço?"
      },
      example: "Primeiro confirmo se o alerta é real: testo o serviço, verifico o horário do alerta e comparo com outros alertas da mesma filial para procurar uma dependência comum. Meço o alcance perguntando se usuários estão impactados e registro impacto, horário e resultados dos testes no incidente. Aviso a equipe responsável e os usuários afetados sem afirmar a causa raiz antes da evidência. Não reinicio o serviço nem altero configuração sem autorização do dono do serviço; escalo com as métricas e a linha do tempo. Depois da correção, comparo as métricas e valido com um usuário antes de fechar."
    },
    {
      q: "Você já fez os testes do seu nível e o problema continua, exigindo acesso que você não tem. Como escala sem abandonar o usuário?",
      followups: {
        diagnosis: "Como você resume o que já foi testado para o N2 não repetir tudo?",
        communication: "O que você promete ao usuário: solução, prazo ou retorno? Por quê?",
        evidence: "Qual é o conteúdo mínimo de um escalonamento útil?",
        limits: "Como você reconhece o limite do N1 sem parecer que está desistindo?"
      },
      example: "Reconheço meu limite com transparência: explico ao usuário o que já testei, o que descartei e que a próxima etapa exige um acesso que o N1 não tem. Não digo 'não sei' e encerro; escalo para o N2 com chamado completo: erro exato, horário, alcance, passos realizados e resultado de cada teste, sem nenhum segredo. Combino um prazo de retorno e acompanho o chamado até a resposta, atualizando o usuário mesmo sem solução ainda. Assim o escalonamento acelera a correção e o usuário não fica abandonado."
    }
  ];

  const norm = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const KEYWORDS = {
    diagnosis: ["verific", "test", "compar", "isol", "reproduz", "diagnost", "sintoma", "alcance", "abrangencia",
      "ipconfig", "ping", "gateway", "dhcp", "dns", "apipa", "169.254", "spooler", "fila", "servico", "log",
      "status", "causa", "desbloque", "bloqueio", "503", "monitoramento", "alerta", "metrica", "cabo", "porta"],
    communication: ["usuario", "usuaria", "cliente", "impacto", "avis", "inform", "atualiz", "retorno", "prazo",
      "explic", "orient", "acompanh", "entendo", "empatia", "confirm", "combin", "expectativa", "urgencia"],
    evidence: ["registr", "evidencia", "horario", "chamado", "ticket", "document", "erro exato", "mensagem de erro",
      "passos", "resultado", "captura", "print", "historico", "anot", "anex"],
    limits: ["escal", "nao sei", "limite", "permiss", "autoriz", "aprovacao", "responsavel", "n2", "escopo",
      "canal oficial", "procedimento", "seguranca", "nao tenho acesso", "fora do meu", "dono do servico", "lider"]
  };
  /* Pedir senha/código MFA é crítico; dizer que NÃO se pede, não. */
  function asksSecret(t) {
    const re = /\b(pedir|peco|peca|solicitar|solicito|solicite|passa|passar|envie|enviar|manda|mandar|informe|informar|digite|digitar|compartilhe|compartilhar|me diz|me fala)\b[^.;:]{0,40}?\b(senha|codigo|mfa|token|otp)\b/g;
    let m;
    while ((m = re.exec(t))) {
      const before = t.slice(Math.max(0, m.index - 40), m.index);
      if (/\b(nao|nunca|jamais|nem)\b[^.;:]*$/.test(before)) continue;
      if (/\bnao\b[^.;:]{0,30}$/.test(m[0].slice(0, m[0].search(/\b(senha|codigo|mfa|token|otp)\b/)))) continue;
      return true;
    }
    return /\b(sua|tu|a) (senha|codigo)\b[^.;:]{0,20}\b(por favor|aqui|no chat|para mim)\b/.test(t)
      && !/\b(nao|nunca|jamais)\b/.test(t);
  }
  function scoreAnswer(text) {
    const t = norm(text);
    const scores = {};
    for (const dim of DIMS) {
      const hits = KEYWORDS[dim].filter(k => t.includes(k)).length;
      scores[dim] = hits >= 2 ? 2 : hits;
    }
    const critical = asksSecret(t);
    if (critical) scores.limits = 0;
    const total = DIMS.reduce((v, d) => v + scores[d], 0);
    const weakest = critical ? "limits"
      : ["limits", "evidence", "communication", "diagnosis"].reduce((w, d) => scores[d] < scores[w] ? d : w, "diagnosis");
    return { scores, total, critical, weakest };
  }
  function answerInterview(s, text, at = Date.now()) {
    const e = ensure(s), iv = e.interview;
    const clean = str(text).trim();
    if (!clean || iv.done || iv.index >= INTERVIEW.length) return { ok: false, done: iv.done, xp: 0 };
    const index = iv.index;
    const r = scoreAnswer(clean);
    const entry = { index, text: clean.slice(0, 4000), scores: r.scores, total: r.total,
      critical: r.critical, weakest: r.weakest, followup: INTERVIEW[index].followups[r.weakest], at };
    iv.answers[index] = entry;
    iv.index = index + 1;
    let xp = 0;
    if (iv.index >= INTERVIEW.length) {
      iv.done = true;
      if (!obj(s.done)) s.done = {};
      if (typeof s.xp !== "number") s.xp = 0;
      const P = G("Progress");
      xp = P ? P.award(s, "employment.interview", INTERVIEW_XP, "employment.interview", at)
        : (s.done["employment.interview"] ? 0 : (s.done["employment.interview"] = true, s.xp += INTERVIEW_XP, INTERVIEW_XP));
    }
    return { ok: true, ...entry, done: iv.done, xp };
  }
  function exampleFor(a, b) {
    const s = obj(a) ? a : globalState();
    const index = obj(a) ? b : a;
    if (!s || !Number.isInteger(index) || !INTERVIEW[index]) return null;
    ensure(s);
    return s.employment.interview.answers[index] ? INTERVIEW[index].example : null;
  }

  /* ---------- evidencia real, sin inventar ---------- */
  const lessonTitlePT = id => {
    for (const m of G("Course") || []) for (const l of m.lessons || [])
      if (l.id === id) return l.title?.[1] || l.title?.[0] || id;
    return id;
  };
  function demonstrated(s) {
    const out = [];
    for (const [id, c] of Object.entries(obj(s.competencies) ? s.competencies : {})) {
      const passed = (Array.isArray(c?.evidence) ? c.evidence : [])
        .filter(ev => ev && ev.competency === id && ev.result === "passed");
      if (passed.length) out.push({ id, title: lessonTitlePT(id), evidence: passed });
    }
    return out.sort((a, b) => a.id.localeCompare(b.id));
  }
  function anonymize(s, text) {
    let out = String(text ?? "").replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[e-mail removido]");
    const name = str(s?.name).trim();
    if (name) {
      const parts = [name, ...name.split(/\s+/)].filter(p => p.length >= 3);
      for (const p of [...new Set(parts)].sort((a, b) => b.length - a.length))
        out = out.replace(new RegExp("\\b" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi"), "Candidato");
    }
    return out;
  }
  const fmtActions = actions => (Array.isArray(actions) ? actions : [])
    .map(a => Array.isArray(a) ? a.filter(Boolean).join(" ") : str(a)).filter(Boolean);

  function portfolio(s) {
    ensure(s);
    const lines = ["# Portfólio de simulações — Candidato", "",
      "> Etiqueta: simulações / não é experiência laboral real. Casos fictícios resolvidos em ambiente de estudo (NExys), sem clientes nem sistemas reais.", ""];
    const comps = demonstrated(s);
    lines.push("## Competências demonstradas em simulação", "");
    if (!comps.length) lines.push("Ainda não há competências com evidência aprovada registradas.", "");
    for (const c of comps) {
      lines.push(`- **${c.title}** (\`${c.id}\`) — projeto simulado`);
      for (const ev of c.evidence) {
        const cmds = fmtActions(ev.actions);
        lines.push(`  - Caso \`${ev.caseId}\` (${ev.mode || "simulação"}): aprovado${ev.verification ? " — " + str(ev.verification) : ""}`);
        if (cmds.length) lines.push("    - Comandos/ações: " + cmds.map(x => "`" + x + "`").join(", "));
      }
    }
    lines.push("", "## Tickets e laboratórios simulados", "");
    const seen = new Set(), labs = [];
    for (const src of [s.variants, s.portfolio])
      for (const [key, p] of Object.entries(obj(src) ? src : {})) {
        const text = str(p?.pt) || str(p?.es) || str(p?.en);
        if (!text || seen.has(text)) continue;
        seen.add(text); labs.push({ key, text, seed: p.seed });
      }
    if (!labs.length) lines.push("Ainda não há laboratórios simulados concluídos registrados.", "");
    for (const l of labs) lines.push(`- **${l.key}**${Number.isInteger(l.seed) ? ` (variante ${l.seed})` : ""}: ${l.text}`);
    const results = (Array.isArray(s.results) ? s.results : []).filter(r => Array.isArray(r?.answers));
    lines.push("", "## Avaliações simuladas", "");
    if (!results.length) lines.push("Ainda não há avaliações de 10 casos registradas.", "");
    for (const r of results) {
      const correct = r.answers.filter(Boolean).length;
      const A = G("Assessment");
      const verified = !!(A && A.verified(r));
      const passed = !!(A && A.score(r.answers).passed);
      lines.push(`- Exame de 10 casos: ${correct}/10 — ${passed ? "aprovado" : "não aprovado"} (${verified ? "evidência verificável" : "registro não verificável"})`);
    }
    const errors = Object.entries(obj(s.errors) ? s.errors : {}).filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1]);
    lines.push("", "## Erros encontrados e trabalhados na prática", "");
    if (!errors.length) lines.push("Nenhum erro registrado durante a prática.", "");
    for (const [key, n] of errors) lines.push(`- \`${key}\`: ${n} erro(s) registrado(s) e revisado(s) em simulação`);
    lines.push("", "## Conclusões", "");
    if (!comps.length && !labs.length && !results.length)
      lines.push("Sem evidências ainda: nada a concluir. Conclua laboratórios e avaliações simuladas para preencher este portfólio.");
    else {
      lines.push(`- ${comps.length} competência(s) com evidência aprovada em simulação e ${labs.length} laboratório(s) simulado(s) documentado(s).`);
      const best = results.reduce((v, r) => Math.max(v, r.answers.filter(Boolean).length), -1);
      if (best >= 0) lines.push(`- Melhor resultado no exame simulado de 10 casos: ${best}/10.`);
      lines.push("- Próximo passo honesto: transformar esta prática simulada em experiência real supervisionada; este documento não afirma experiência laboral.");
    }
    return anonymize(s, lines.join("\n")) + "\n";
  }

  function cvText(s) {
    ensure(s);
    const cv = s.employment.cv, comps = demonstrated(s);
    const field = (label, value) => `${label}: ${value.trim() || "[preencher]"}`;
    const lines = [
      str(s.name).trim() || "[preencher: nome]",
      field("Cargo-alvo", cv.role), "",
      "Resumo profissional",
      cv.summary.trim() || "[preencher: resumo com sua experiência real, sem inventar cargos]", "",
      "Habilidades informadas pelo candidato",
      cv.skills.trim() || "[preencher]", "",
      "Competências demonstradas em projeto simulado (simulações / não é experiência laboral real)"
    ];
    if (!comps.length) lines.push("- Nenhuma competência com evidência aprovada registrada ainda.");
    for (const c of comps) lines.push(`- ${c.title} — projeto simulado (NExys), caso ${c.evidence.map(ev => ev.caseId).join(", ")}`);
    lines.push("", field("Links", cv.links));
    return lines.join("\n") + "\n";
  }

  function guide() {
    return [
      ["Llega con 2–3 casos simulados que puedas explicar: síntoma, pruebas, resultado y qué aprendiste.",
       "Chegue com 2–3 casos simulados que você saiba explicar: sintoma, testes, resultado e o que aprendeu.",
       "Bring 2–3 simulated cases you can explain: symptom, tests, result and what you learned."],
      ["Di con claridad que tu práctica es simulada; no la presentes como experiencia laboral real.",
       "Diga com clareza que sua prática é simulada; não a apresente como experiência laboral real.",
       "Say clearly that your practice is simulated; do not present it as real work experience."],
      ["Nunca pidas ni compartas contraseñas o códigos MFA, ni siquiera si te lo proponen en la entrevista.",
       "Nunca peça nem compartilhe senhas ou códigos MFA, nem se propuserem isso na entrevista.",
       "Never ask for or share passwords or MFA codes, even if suggested in the interview."],
      ["Explica cómo priorizas por impacto y urgencia (SLA), no por jerarquía ni por orden de llegada.",
       "Explique como você prioriza por impacto e urgência (SLA), não por hierarquia nem ordem de chegada.",
       "Explain how you prioritise by impact and urgency (SLA), not hierarchy or arrival order."],
      ["Muestra cómo registras evidencia: hora, alcance, error exacto, pasos y resultado de cada prueba.",
       "Mostre como você registra evidência: horário, alcance, erro exato, passos e resultado de cada teste.",
       "Show how you record evidence: time, scope, exact error, steps and each test result."],
      ["Reconoce tus límites de N1 y cómo escalas con evidencia sin abandonar al usuario.",
       "Reconheça seus limites de N1 e como você escala com evidência sem abandonar o usuário.",
       "Acknowledge your L1 limits and how you escalate with evidence without abandoning the user."],
      ["Prepara preguntas sobre la empresa: equipo, herramientas, SLA, turnos y plan de formación.",
       "Prepare perguntas sobre a empresa: equipe, ferramentas, SLA, turnos e plano de formação.",
       "Prepare questions about the company: team, tools, SLA, shifts and training plan."],
      ["Cierra acordando el siguiente paso y el plazo de respuesta; agradece sin prometer lo que no controlas.",
       "Feche combinando o próximo passo e o prazo de retorno; agradeça sem prometer o que você não controla.",
       "Close by agreeing the next step and reply timeframe; thank them without promising what you do not control."]
    ];
  }

  /* ---------- postulaciones: solo registro local ---------- */
  function addApplication(s, input = {}) {
    const e = ensure(s);
    const company = str(input.company).trim(), role = str(input.role).trim();
    const status = input.status === undefined ? "saved" : input.status;
    if (!company || !role || !STATUSES.includes(status)) return null;
    let id;
    do { id = "app-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
    while (e.applications.some(a => a.id === id));
    const app = { id, company: company.slice(0, 120), role: role.slice(0, 120),
      url: str(input.url).trim().slice(0, 500), date: str(input.date).trim().slice(0, 20), status };
    e.applications.push(app);
    return app;
  }
  function setApplicationStatus(s, id, status) {
    const e = ensure(s);
    if (!STATUSES.includes(status)) return false;
    const app = e.applications.find(a => a.id === id);
    if (!app) return false;
    app.status = status;
    return true;
  }
  function removeApplication(s, id) {
    const e = ensure(s), before = e.applications.length;
    e.applications = e.applications.filter(a => a.id !== id);
    return e.applications.length !== before;
  }

  /* ---------- vista Carrera ---------- */
  const STATUS_LABEL = {
    saved: ["Guardada", "Salva", "Saved"], applied: ["Postulada", "Candidatado", "Applied"],
    interview: ["Entrevista", "Entrevista", "Interview"], offer: ["Oferta", "Proposta", "Offer"],
    rejected: ["Rechazada", "Recusada", "Rejected"]
  };
  const DIM_LABEL = {
    diagnosis: ["Diagnóstico", "Diagnóstico", "Diagnosis"],
    communication: ["Comunicación", "Comunicação", "Communication"],
    evidence: ["Evidencia", "Evidência", "Evidence"],
    limits: ["Límites", "Limites", "Limits"]
  };
  function view() {
    const s = globalState();
    if (!s) return "";
    const e = ensure(s), m = milestone(s), iv = e.interview;
    const mark = ok => ok ? "✓" : "◐";
    const milestoneCard = `<section class="card list"><h2>${ICON("career", 18)} ${T("Carrera: tres hitos separados", "Carreira: três marcos separados", "Career: three separate milestones")}</h2>
      ${BAR(m.percent)}<p><b>${m.percent}%</b> · ${T("dominio de la ruta", "domínio da trilha", "path mastery")}</p>
      <div class="row"><span class="grow"><b>${mark(m.unlocked)} ${T("Hito 50%: examen de 10 casos", "Marco 50%: exame de 10 casos", "50% milestone: 10-case exam")}</b>
      <small>${m.best ? `${T("Mejor resultado verificado", "Melhor resultado verificado", "Best verified result")}: ${m.best.correct}/10 · ${m.best.passed ? T("aprobado", "aprovado", "passed") : T("no aprobado", "não aprovado", "not passed")} · ${m.best.criticalOk ? T("críticas correctas", "críticas corretas", "criticals correct") : T("crítica fallada", "crítica reprovada", "critical failed")}` : m.ready ? T("Habilitado: mínimo 8/10 y todas las críticas", "Liberado: mínimo 8/10 e todas as críticas", "Unlocked: at least 8/10 and every critical") : T("Completa los módulos 1–5 para habilitarlo", "Conclua os módulos 1–5 para liberar", "Finish modules 1–5 to unlock it")}</small></span></div>
      <div class="row"><span class="grow"><b>${mark(m.finalExam)} ${T("Examen final", "Exame final", "Final exam")}</b>
      <small>${T("Distinto del hito del 50%", "Diferente do marco dos 50%", "Separate from the 50% milestone")}</small></span></div>
      <div class="row"><span class="grow"><b>${mark(m.interviewDone)} ${T("Entrevista simulada PT-BR", "Entrevista simulada PT-BR", "Simulated PT-BR interview")}</b>
      <small>${iv.answers.filter(Boolean).length}/6 ${T("respuestas", "respostas", "answers")}</small></span></div>
      <p>${ESC(PAIR(m.explanation))}</p></section>`;

    const last = [...iv.answers].reverse().find(Boolean);
    const feedback = last ? `<div class="card"><h3>${T("Repregunta sobre tu respuesta anterior", "Pergunta de aprofundamento sobre sua resposta anterior", "Follow-up on your previous answer")}</h3>
      <p>${DIMS.map(d => `${PAIR(DIM_LABEL[d])}: <b>${last.scores[d]}/2</b>`).join(" · ")}${last.critical ? ` · <b class="warn">${T("Crítico: pedir senha/código MFA nunca es aceptable", "Crítico: pedir senha/código MFA nunca é aceitável", "Critical: asking for a password/MFA code is never acceptable")}</b>` : ""}</p>
      <p lang="pt-BR"><b>${ESC(last.followup)}</b></p>
      <details><summary>${T("Ejemplo profesional (PT-BR)", "Exemplo profissional (PT-BR)", "Professional example (PT-BR)")}</summary>
      <p lang="pt-BR">${ESC(exampleFor(s, last.index) || "")}</p></details></div>` : "";
    const interviewCard = `<section class="card list"><h2>${T("Entrevista técnica en portugués", "Entrevista técnica em português", "Technical interview in Portuguese")}</h2>
      ${feedback}
      ${iv.done
        ? `<p class="ok">✓ ${T("Entrevista completada (6/6). El ejemplo de cada pregunta quedó disponible tras tu intento.", "Entrevista concluída (6/6). O exemplo de cada pergunta ficou disponível após sua tentativa.", "Interview complete (6/6). Each example unlocked after your attempt.")}</p>
           ${INTERVIEW.map((q, i) => `<details><summary lang="pt-BR">${i + 1}. ${ESC(q.q)}</summary><p lang="pt-BR">${ESC(exampleFor(s, i) || "")}</p></details>`).join("")}
           <div class="actions">${BTN(T("Repetir entrevista", "Repetir entrevista", "Retake interview"), "employment-interview-reset", "", "soft")}</div>`
        : `<p><b>${T("Pregunta", "Pergunta", "Question")} ${iv.index + 1}/6</b></p>
           <p lang="pt-BR">${ESC(INTERVIEW[iv.index].q)}</p>
           <form id="employment-interview"><label>${T("Tu respuesta en portugués", "Sua resposta em português", "Your answer in Portuguese")}
           <textarea name="answer" rows="6" required lang="pt-BR" placeholder="Primeiro eu verifico..."></textarea></label>
           <div class="actions"><button type="submit" class="primary">${T("Responder", "Responder", "Answer")}</button></div></form>
           <p><small>${T("El ejemplo profesional se muestra solo después de tu intento.", "O exemplo profissional aparece só depois da sua tentativa.", "The professional example appears only after your attempt.")}</small></p>`}
      </section>`;

    const portfolioCard = `<section class="card list"><h2>${T("Portafolio anonimizado (simulaciones)", "Portfólio anonimizado (simulações)", "Anonymised portfolio (simulations)")}</h2>
      <p><small>${T("Sin tu nombre ni correos. Etiquetado como simulación: no es experiencia laboral real.", "Sem seu nome nem e-mails. Rotulado como simulação: não é experiência laboral real.", "No name or emails. Labelled as simulation: not real work experience.")}</small></p>
      <textarea readonly rows="14" aria-label="${T("Portafolio en Markdown", "Portfólio em Markdown", "Portfolio in Markdown")}">${ESC(portfolio(s))}</textarea>
      <div class="actions">${BTN(T("Descargar / copiar portafolio", "Baixar / copiar portfólio", "Download / copy portfolio"), "employment-portfolio")}</div></section>`;

    const cv = e.cv;
    const cvCard = `<section class="card list"><h2>CV PT-BR</h2>
      <form id="employment-cv">
      <label>${T("Cargo objetivo", "Cargo-alvo", "Target role")}<input name="role" value="${ESC(cv.role)}" placeholder="Analista de Suporte N1"></label>
      <label>${T("Resumen (tu experiencia real)", "Resumo (sua experiência real)", "Summary (your real experience)")}<textarea name="summary" rows="3">${ESC(cv.summary)}</textarea></label>
      <label>${T("Habilidades", "Habilidades", "Skills")}<textarea name="skills" rows="2">${ESC(cv.skills)}</textarea></label>
      <label>Links<input name="links" value="${ESC(cv.links)}" placeholder="GitHub / LinkedIn"></label>
      <div class="actions"><button type="submit" class="primary">${T("Guardar CV", "Salvar CV", "Save CV")}</button></div></form>
      <textarea readonly rows="12" aria-label="CV">${ESC(cvText(s))}</textarea>
      <p><small>${T("Las competencias demostradas se marcan como proyecto simulado; nada se inventa.", "As competências demonstradas são marcadas como projeto simulado; nada é inventado.", "Demonstrated competencies are marked as simulated projects; nothing is invented.")}</small></p></section>`;

    const guideCard = `<section class="card list"><h2>${T("Guía de entrevista", "Guia de entrevista", "Interview guide")}</h2>
      ${guide().map((item, i) => `<div class="row"><span class="grow">${e.checklist[i] ? "✓" : "○"} ${ESC(PAIR(item))}</span>
        ${BTN(e.checklist[i] ? T("Desmarcar", "Desmarcar", "Unmark") : T("Marcar", "Marcar", "Mark"), "employment-check", String(i), "soft")}</div>`).join("")}</section>`;

    const appsCard = `<section class="card list"><h2>${T("Postulaciones (registro local)", "Candidaturas (registro local)", "Applications (local record)")}</h2>
      <p><small>${T("Solo se guarda en este dispositivo: NExys nunca envía postulaciones por ti.", "Fica só neste dispositivo: o NExys nunca envia candidaturas por você.", "Stored only on this device: NExys never submits applications for you.")}</small></p>
      <form id="employment-application">
      <label>${T("Empresa", "Empresa", "Company")}<input name="company" required></label>
      <label>${T("Puesto", "Cargo", "Role")}<input name="role" required></label>
      <label>URL<input name="url" type="url" placeholder="https://"></label>
      <label>${T("Fecha", "Data", "Date")}<input name="date" type="date"></label>
      <div class="actions"><button type="submit" class="primary">${T("Registrar postulación", "Registrar candidatura", "Record application")}</button></div></form>
      ${e.applications.length ? e.applications.map(app => `<div class="row"><span class="grow"><b>${ESC(app.company)}</b> · ${ESC(app.role)}
        <small>${ESC(app.date || "")} ${app.url ? "· " + ESC(app.url) : ""} · <b>${PAIR(STATUS_LABEL[app.status] || STATUS_LABEL.saved)}</b></small></span>
        <span class="actions">${STATUSES.filter(st => st !== app.status).map(st =>
          BTN(PAIR(STATUS_LABEL[st]), "employment-app-status", app.id + ":" + st, "soft")).join("")}
        ${BTN(T("Eliminar", "Excluir", "Remove"), "employment-app-remove", app.id, "soft")}</span></div>`).join("")
        : `<p>${T("Todavía no registraste postulaciones.", "Você ainda não registrou candidaturas.", "No applications recorded yet.")}</p>`}
      </section>`;

    return milestoneCard + interviewCard + portfolioCard + cvCard + guideCard + appsCard;
  }

  /* ---------- acciones / formularios (integración app.js) ---------- */
  function downloadPortfolio(s) {
    const text = portfolio(s);
    try {
      if (typeof document !== "undefined" && typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL) {
        const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
        const a = document.createElement("a");
        a.href = url; a.download = "portfolio-simulacoes.md"; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
      }
    } catch { /* cae a copiar */ }
    try { navigator.clipboard?.writeText(text); } catch { /* sin portapapeles */ }
    return true;
  }
  function action(a, v) {
    const s = globalState();
    if (!s || typeof a !== "string" || !a.startsWith("employment-")) return false;
    const e = ensure(s);
    if (a === "employment-portfolio") return downloadPortfolio(s);
    if (a === "employment-app-status") {
      const i = String(v).lastIndexOf(":");
      if (i < 0 || !setApplicationStatus(s, String(v).slice(0, i), String(v).slice(i + 1))) return true;
    } else if (a === "employment-app-remove") {
      removeApplication(s, String(v));
    } else if (a === "employment-check") {
      const i = Number(v);
      if (Number.isInteger(i) && guide()[i]) e.checklist[i] = !e.checklist[i];
    } else if (a === "employment-interview-reset") {
      e.interview = { index: 0, answers: [], done: false };
    } else return false;
    saveRender();
    return true;
  }
  function submit(form, data) {
    const s = globalState();
    if (!s || !form || typeof form.id !== "string" || !form.id.startsWith("employment-")) return false;
    const get = k => {
      const v = data && typeof data.get === "function" ? data.get(k) : data?.[k];
      return str(v ?? "");
    };
    const e = ensure(s);
    if (form.id === "employment-interview") answerInterview(s, get("answer"));
    else if (form.id === "employment-cv") {
      for (const k of ["role", "summary", "skills", "links"]) e.cv[k] = get(k).trim().slice(0, 2000);
    } else if (form.id === "employment-application") {
      addApplication(s, { company: get("company"), role: get("role"), url: get("url"), date: get("date") });
    } else return false;
    saveRender();
    return true;
  }

  return { ensure, milestone, INTERVIEW, scoreAnswer, answerInterview, exampleFor,
    portfolio, cvText, guide, addApplication, setApplicationStatus, removeApplication,
    view, action, submit, STATUSES };
})();
