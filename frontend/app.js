"use strict";
/* ============================================================
   NExys - frontend vanilla (sin frameworks, sin dependencias).
   Funciona igual en tres contextos:
   1) App nativa Tauri (Windows/Android): progreso en archivo JSON
      via comandos Rust, con localStorage como respaldo.
   2) Navegador abriendo index.html: progreso en localStorage.
   ============================================================ */

/* ---------- Puente con Tauri (opcional, con fallback silencioso) ---------- */
const tauriInvoke = (window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke)
  ? window.__TAURI__.core.invoke.bind(window.__TAURI__.core)
  : null;

/* ---------- Estado persistente ---------- */
const LS_KEY = "nexys-progress-v1";
const defaultState = () => ({
  xp: 0,
  lang: "es",
  studyMinutes: 0,
  done: {},          // hitos completados: { lessonTheory:true, ... }
  quizBest: null,    // mejor puntaje de la evaluacion (0-8)
  cards: {},         // SRS: { id: { interval: dias, due: timestamp } }
  labSolved: false,
  activeRoute: "service-desk",
});
let state = defaultState();
let saveQueue = Promise.resolve();

function persist() {
  state.revision = (state.revision || 0) + 1;
  const snapshot = JSON.stringify(state);
  try { localStorage.setItem(LS_KEY, snapshot); } catch {}
  if (tauriInvoke) {
    saveQueue = saveQueue.then(() => tauriInvoke("save_progress", { state: snapshot })).catch(() => {});
  }
}

async function loadState() {
  let disk, local;
  try { if (tauriInvoke) disk = JSON.parse(await tauriInvoke("load_progress")); } catch {}
  try { local = JSON.parse(localStorage.getItem(LS_KEY)); } catch {}
  const latest = !disk || (local?.revision || 0) > (disk.revision || 0) ? local : disk;
  state = Object.assign(defaultState(), latest);
}

function addXp(amount, milestone) {
  if (milestone) {
    if (state.done[milestone]) return false; // XP solo la primera vez
    state.done[milestone] = true;
  }
  state.xp += amount;
  persist();
  renderSidebar();
  toast("+" + amount + " XP");
  return true;
}
const levelOf = (xp) => Math.floor(xp / 200) + 1;
const levelProgress = (xp) => (xp % 200) / 200;

/* ---------- Internacionalizacion ES/PT (interfaz principal) ---------- */
const I18N = {
  es: {
    brandSub: "Aprende practicando", navPanel: "Panel", navRoutes: "Rutas",
    navLesson: "Lección de redes", navLab: "Laboratorio", navReview: "Repaso",
    navGlossary: "Glosario", navSettings: "Ajustes", level: "Nivel",
    panelTitle: "Hola, Maick", panelLead: "Tu progreso se guarda automáticamente en este dispositivo.",
    kpiXp: "Experiencia total", kpiLevel: "Nivel actual", kpiStudy: "Minutos de estudio",
    kpiDue: "Fichas disponibles", continueTitle: "Práctica complementaria",
    continueText: "Lección: Fundamentos de redes — IP, DNS, DHCP y puerta de enlace.",
    continueBtn: "Ir a la lección", routesTitle: "Rutas de aprendizaje",
    routesLead: "Elige una ruta. Networking ya tiene su primera lección completa; las demás muestran su temario.",
    modules: "Módulos", openLesson: "Abrir lección", comingSoon: "Próximamente",
    settingsTitle: "Ajustes", language: "Idioma de la interfaz",
    exportBtn: "Exportar progreso (JSON)", resetBtn: "Restablecer progreso",
    resetConfirm: "¿Seguro? Se borrará tu XP, repasos y avance en este dispositivo.",
    appInfo: "Información de la aplicación", browserMode: "Modo navegador (sin backend Rust)",
    savedLocal: "El progreso se guarda localmente en este dispositivo; no se sincroniza entre PC y celular.",
    reviewTitle: "Repaso con repetición espaciada",
    reviewLead: "Toca la tarjeta para ver la respuesta y califica qué tan bien la recordabas. Las difíciles vuelven pronto; las fáciles, en varios días.",
    tapToFlip: "Toca para ver la respuesta", again: "Otra vez", hard: "Difícil", good: "Bien", easy: "Fácil",
    noCards: "No hay tarjetas pendientes por hoy. Vuelve mañana o repasa la lección.",
    cardsLeft: "pendientes hoy", glossaryTitle: "Glosario técnico",
    glossaryLead: "Busca términos de redes, soporte, Linux y ciberseguridad (ES/PT).",
    searchPh: "Buscar término… ej.: DNS, gateway, permissões",
    labTitle: "NExys LAB", labLead: "Terminal simulada. Nada de lo que escribas afecta tu equipo real.",
    labHint: "Prueba los comandos help, ping, ipconfig o nslookup.",
    termPh: "Escribe un comando…", run: "Ejecutar",
    lessonTitle: "Fundamentos de redes", lessonLead: "IP, DNS, DHCP y puerta de enlace: cómo se comunican los dispositivos y qué pasa cuando algo falla.",
  },
  pt: {
    brandSub: "Aprenda praticando", navPanel: "Painel", navRoutes: "Trilhas",
    navLesson: "Lição de redes", navLab: "Laboratório", navReview: "Revisão",
    navGlossary: "Glossário", navSettings: "Ajustes", level: "Nível",
    panelTitle: "Olá, Maick", panelLead: "Seu progresso é salvo automaticamente neste dispositivo.",
    kpiXp: "Experiência total", kpiLevel: "Nível atual", kpiStudy: "Minutos de estudo",
    kpiDue: "Fichas disponíveis", continueTitle: "Prática complementar",
    continueText: "Lição: Fundamentos de redes — IP, DNS, DHCP e gateway.",
    continueBtn: "Ir para a lição", routesTitle: "Trilhas de aprendizagem",
    routesLead: "Escolha uma trilha. Networking já tem a primeira lição completa; as outras mostram o conteúdo.",
    modules: "Módulos", openLesson: "Abrir lição", comingSoon: "Em breve",
    settingsTitle: "Ajustes", language: "Idioma da interface",
    exportBtn: "Exportar progresso (JSON)", resetBtn: "Redefinir progresso",
    resetConfirm: "Tem certeza? Seu XP, revisões e avanço serão apagados neste dispositivo.",
    appInfo: "Informações do aplicativo", browserMode: "Modo navegador (sem backend Rust)",
    savedLocal: "O progresso é salvo localmente neste dispositivo; não sincroniza entre PC e celular.",
    reviewTitle: "Revisão com repetição espaçada",
    reviewLead: "Toque no cartão para ver a resposta e avalie o quanto você lembrou. Os difíceis voltam logo; os fáceis, em vários dias.",
    tapToFlip: "Toque para ver a resposta", again: "De novo", hard: "Difícil", good: "Bom", easy: "Fácil",
    noCards: "Não há cartões pendentes para hoje. Volte amanhã ou revise a lição.",
    cardsLeft: "pendentes hoje", glossaryTitle: "Glossário técnico",
    glossaryLead: "Busque termos de redes, suporte, Linux e cibersegurança (ES/PT).",
    searchPh: "Buscar termo… ex.: DNS, gateway, permissões",
    labTitle: "NExys LAB", labLead: "Terminal simulado. Nada do que você digitar afeta seu equipamento real.",
    labHint: "Teste os comandos help, ping, ipconfig ou nslookup.",
    termPh: "Digite um comando…", run: "Executar",
    lessonTitle: "Fundamentos de redes", lessonLead: "IP, DNS, DHCP e gateway: como os dispositivos se comunicam e o que acontece quando algo falha.",
  },
};
const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.es[key] || key;

/* ---------- Datos de contenido ---------- */
const ROUTES = [
  { id: "service-desk", name: "Service Desk", color: "violet", desc: "Soporte a usuarios, tickets, Windows y Active Directory.",
    modules: ["Metodología de troubleshooting", "Tickets, prioridad y SLA", "Windows: usuarios y servicios", "Active Directory básico", "Microsoft 365"] },
  { id: "networking", name: "Networking", color: "blue", desc: "TCP/IP, DNS, DHCP, Wi-Fi y diagnóstico de conectividad.",
    modules: ["Fundamentos: IP, DNS, DHCP, gateway", "Modelo OSI / TCP-IP", "Subnetting IPv4", "Puertos y protocolos", "Wi-Fi y troubleshooting"] },
  { id: "linux", name: "Linux", color: "teal", desc: "Terminal, permisos, procesos y servicios.",
    modules: ["Terminal y filesystem", "Permisos rwx", "Procesos y systemd", "Red en Linux: ip, ss, dig", "Scripting Bash básico"] },
  { id: "cybersecurity", name: "Cybersecurity", color: "amber", desc: "Defensa, phishing, MFA, logs y flujo SOC.",
    modules: ["Tríada CIA y amenazas", "Phishing e ingeniería social", "Contraseñas, MFA y hashing", "Logs y detección", "Respuesta a incidentes"] },
];

const FLASHCARDS = [
  { id: "dns", front: "¿Qué hace el DNS?", back: "Traduce nombres (ejemplo.com) a direcciones IP. Sin DNS, la red puede funcionar por IP pero no por nombre.", deep: "Por qué importa: casi todo servicio se accede por nombre. Ejemplo: ping 8.8.8.8 responde pero ping ejemplo.com falla = sospecha DNS. Comprueba con nslookup ejemplo.com y revisa qué servidor responde. Error frecuente: cambiar la IP cuando el fallo es de resolución." },
  { id: "dhcp", front: "¿Qué entrega el DHCP?", back: "Configuración automática: IP, máscara, puerta de enlace y servidores DNS, mediante el proceso DORA.", deep: "Por qué importa: sin DHCP el equipo puede quedar sin IP útil. Ejemplo: al conectar, Windows pide configuración y el router responde. Comprueba con ipconfig /all: busca Servidor DHCP, gateway y DNS. Error frecuente: renovar sin revisar cable/Wi-Fi ni si el adaptador usa DHCP." },
  { id: "dora", front: "¿Qué significa DORA?", back: "Discover, Offer, Request, Acknowledge: los 4 pasos con los que un equipo obtiene su IP por DHCP.", deep: "Por qué importa: cada paso puede fallar en un punto distinto. Discover busca servidor, Offer propone, Request acepta y Acknowledge confirma. Si no hay Offer, revisa enlace, VLAN/puerto y servicio DHCP antes de tocar el equipo." },
  { id: "gateway", front: "¿Para qué sirve la puerta de enlace?", back: "Es la salida de tu red local: todo tráfico hacia otra red (internet) pasa por el router/gateway.", deep: "Por qué importa: sin gateway solo hablas con tu red local. Ejemplo: ping a otro PC local funciona pero ninguna web abre. Comprueba ipconfig y ping a la gateway. Error frecuente: poner una gateway fuera de tu subred." },
  { id: "apipa", front: "Ves una IP 169.254.x.x. ¿Qué pasó?", back: "APIPA: el equipo no recibió respuesta del DHCP y se autoasignó una IP. Revisa cable/Wi-Fi y el servidor DHCP.", deep: "Por qué importa: 169.254.x.x no es una IP de trabajo, es un síntoma. Significa que no llegó una concesión DHCP utilizable. Revisa enlace, Wi-Fi, puerto/VLAN y DHCP; después ipconfig /renew y verifica IP, máscara, gateway y DNS." },
  { id: "ping", front: "¿Qué comprueba ping?", back: "Alcanzabilidad y latencia usando ICMP. Ping a la gateway prueba tu red local; ping a 8.8.8.8 prueba salida a internet.", deep: "Por qué importa: separa capas del problema. Ping a gateway prueba LAN, a 8.8.8.8 prueba salida IP y a un nombre prueba también DNS. Un timeout puede ser filtrado ICMP, no siempre caída. Documenta destino, pérdida y latencia." },
  { id: "nslookup", front: "ping 8.8.8.8 funciona pero no abre ninguna web. ¿Sospechoso?", back: "DNS. Compruébalo con nslookup ejemplo.com: si no resuelve, el problema es de nombres, no de conexión.", deep: "Por qué importa: distingue conexión de resolución de nombres. Si nslookup falla, revisa servidor DNS configurado y si responde; si resuelve pero HTTPS falla, sigue con puerto/servicio. No concluyas «sin internet» solo porque una web no abre." },
  { id: "private", front: "Rangos de IP privada más comunes", back: "192.168.0.0/16, 10.0.0.0/8 y 172.16.0.0/12. No se enrutan en internet; salen vía NAT.", deep: "Por qué importa: reconocerlas evita diagnósticos absurdos y errores de NAT. 192.168.1.50 es local; para salir a internet el router la traduce. Si un equipo recibe una IP pública inesperada o de otra red, revisa origen y configuración." },
  { id: "mask", front: "¿Qué indica la máscara /24?", back: "255.255.255.0: los primeros 24 bits son la red y quedan 254 direcciones útiles para equipos.", deep: "Por qué importa: la máscara decide qué destinos son locales y cuáles van a la gateway. En /24, 192.168.1.50 y 192.168.1.1 son vecinos; 192.168.2.1 ya es otra red. Máscara errónea = rutas locales imposibles." },
  { id: "tracert", front: "¿Para qué sirve tracert?", back: "Muestra los saltos (routers) hasta el destino y dónde se detiene el tráfico: ideal para ubicar el tramo que falla.", deep: "Por qué importa: ubica el tramo donde se detiene el tráfico. Asteriscos pueden ser filtrado ICMP, no prueba automática de avería. Compara con ping a gateway y a destino, y documenta el último salto que responde." },
  { id: "mac", front: "IP vs MAC", back: "La IP es lógica y cambia según la red; la MAC es física, viene en la tarjeta de red y opera en la red local (capa 2).", deep: "Por qué importa: en la LAN la entrega final usa MAC; entre redes manda la IP y cada router reescribe la trama. Ejemplo: cambiar de Wi-Fi cambia tu IP, no la MAC de la tarjeta. Útil para reservas DHCP e inventario." },
  { id: "arp", front: "¿Qué hace ARP?", back: "Asocia una IP local con la MAC del equipo dueño de esa IP, para poder entregarle las tramas en la LAN.", deep: "Por qué importa: si ARP no resuelve la gateway, el equipo no puede entregarle tramas aunque la IP parezca correcta. Comprueba con arp -a tras ping a la gateway. Entrada ausente no prueba caída: puede no haber tráfico reciente." },
];

const GLOSSARY = [
  ["DNS", "Domain Name System: traduce nombres a IP. / Traduz nomes em IP."],
  ["DHCP", "Asigna IP, máscara, gateway y DNS automáticamente (DORA). / Atribui IP automaticamente."],
  ["Gateway / Puerta de enlace", "Router que conecta tu red local con otras redes. / Roteador de saída da rede local."],
  ["APIPA", "IP automática 169.254.x.x cuando el DHCP no responde. / IP automática quando o DHCP falha."],
  ["NAT", "Traduce IP privadas a una IP pública para salir a internet."],
  ["Subnetting", "Dividir una red en subredes más pequeñas usando la máscara. / Divisão de redes."],
  ["VLAN", "Red local virtual: segmenta un switch en redes lógicas separadas."],
  ["SLA", "Acuerdo de nivel de servicio: tiempos máximos de respuesta/resolución de tickets."],
  ["Ticket", "Registro de una solicitud o incidente en Service Desk, con prioridad y estado."],
  ["Active Directory", "Servicio de Microsoft para usuarios, grupos, equipos y políticas (GPO) en Windows."],
  ["GPO", "Group Policy: políticas que configuran equipos y usuarios de forma centralizada."],
  ["chmod", "Comando Linux para cambiar permisos de archivos (rwx)."],
  ["systemctl", "Gestiona servicios en Linux con systemd: start, stop, status, enable."],
  ["Phishing", "Engaño para robar credenciales o datos suplantando a alguien legítimo."],
  ["MFA", "Autenticación multifactor: contraseña + segundo factor (app, llave, biometría)."],
  ["Hash", "Huella irreversible de un dato; se usa para guardar contraseñas de forma segura."],
  ["SOC", "Security Operations Center: equipo que monitoriza alertas y responde a incidentes."],
  ["SIEM", "Plataforma que centraliza logs y genera alertas de seguridad."],
  ["VPN", "Túnel cifrado que conecta un equipo o red de forma segura a otra red."],
  ["Firewall", "Filtra tráfico de red según reglas de seguridad."],
  ["Latencia", "Tiempo que tarda un paquete en ir y volver (ms). / Latência."],
  ["Ancho de banda", "Capacidad máxima de transferencia de un enlace (Mbps). / Largura de banda."],
];

const QUIZ = [
  { q: "Un usuario dice: «no tengo internet». Su IP es 169.254.137.42. ¿Cuál es la causa más probable?",
    opts: ["El DNS está caído", "No recibió configuración del DHCP (APIPA)", "La página web está caída", "El cable HDMI está flojo"],
    ok: 1, why: "169.254.x.x es APIPA: el equipo no obtuvo respuesta del servidor DHCP." },
  { q: "¿Qué servicio traduce ejemplo.com a una dirección IP?",
    opts: ["DHCP", "NAT", "DNS", "ARP"], ok: 2,
    why: "DNS es la «agenda telefónica» de la red: nombre → IP." },
  { q: "ping 192.168.1.1 responde, ping 8.8.8.8 responde, pero no abre ninguna web. ¿Qué revisas primero?",
    opts: ["La puerta de enlace", "El DNS con nslookup", "El cable de red", "La máscara de subred"], ok: 1,
    why: "Hay conectividad por IP local y externa; si fallan los nombres, sospecha del DNS." },
  { q: "En el proceso DORA, ¿quién envía el mensaje Offer?",
    opts: ["El cliente", "El servidor DHCP", "El DNS", "El switch"], ok: 1,
    why: "El cliente hace Discover y el servidor DHCP responde con una Offer de configuración." },
  { q: "¿Cuál de estas es una IP privada?",
    opts: ["8.8.8.8", "192.168.1.50", "1.1.1.1", "203.0.113.7"], ok: 1,
    why: "192.168.0.0/16 es rango privado, típico en casas y oficinas." },
  { q: "Tu PC: 192.168.1.50/24, gateway 192.168.1.1. ¿Qué hace la gateway?",
    opts: ["Traduce nombres a IP", "Asigna direcciones IP", "Envía el tráfico fuera de tu red local", "Cifra la conexión Wi-Fi"], ok: 2,
    why: "La puerta de enlace es la salida hacia otras redes, incluida internet." },
  { q: "¿Qué comando muestra la ruta y los saltos hasta un destino en Windows?",
    opts: ["ipconfig", "tracert", "nslookup", "arp -a"], ok: 1,
    why: "tracert lista cada router intermedio y dónde se detiene el tráfico." },
  { q: "Tras reparar un problema de red, ¿cuál es el paso profesional correcto?",
    opts: ["Cerrar el ticket sin probar", "Verificar con el usuario y documentar causa y solución", "Reiniciar todo de nuevo", "Cambiar la IP a una pública"], ok: 1,
    why: "En Service Desk: verificar la solución con el usuario y documentar en el ticket." },
];

/* ---------- Utilidades de UI ---------- */
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}


/* ---------- Navegación ---------- */
const VIEWS = [
  { id: "panel", key: "navPanel" },
  { id: "career", key: "Service Desk N1" },
  { id: "routes", key: "navRoutes" },
  { id: "lesson", key: "navLesson" },
  { id: "lab", key: "navLab" },
  { id: "review", key: "navReview" },
  { id: "glossary", key: "navGlossary" },
  { id: "settings", key: "navSettings" },
];
let currentView = "panel";
let sessionStart = Date.now();

function renderSidebar() {
  $("#side-level").textContent = t("level") + " " + levelOf(state.xp);
  $("#side-xp").textContent = state.xp + " XP";
  $("#side-bar").style.width = Math.round(levelProgress(state.xp) * 100) + "%";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $("#lang-es").classList.toggle("active", state.lang === "es");
  $("#lang-pt").classList.toggle("active", state.lang === "pt");
  document.documentElement.lang = state.lang === "pt" ? "pt-BR" : "es";
}

function renderNav() {
  $("#nav").innerHTML = VIEWS.map((v) =>
    `<button type="button" class="nav-btn ${v.id === currentView ? "active" : ""}" data-view="${v.id}">
       <span class="dot"></span>${esc(t(v.key))}
     </button>`).join("");
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => go(b.dataset.view)));
}

function go(view) {
  currentView = view;
  renderNav();
  ({ panel: viewPanel, career: viewCareer, routes: viewRoutes, lesson: viewLesson, lab: viewLab,
     review: viewReview, glossary: viewGlossary, settings: viewSettings }[view])();
  $("#main").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------- Panel ---------- */
function viewPanel() {
  const due = FLASHCARDS.length;
  $("#main").innerHTML = `
    <h1>${esc(t("panelTitle"))}</h1>
    <p class="lead">${esc(t("panelLead"))}</p>
    ${n1Summary()}
    <div class="grid">
      <div class="card"><div class="kpi">${state.xp}</div><div class="kpi-label">${esc(t("kpiXp"))} (XP)</div></div>
      <div class="card"><div class="kpi">${levelOf(state.xp)}</div><div class="kpi-label">${esc(t("kpiLevel"))}</div>
        <div class="bar" style="margin-top:10px"><div class="bar-fill" style="width:${Math.round(levelProgress(state.xp) * 100)}%"></div></div></div>
      <div class="card"><div class="kpi">${state.studyMinutes}</div><div class="kpi-label">${esc(t("kpiStudy"))}</div></div>
      <div class="card"><div class="kpi">${due}</div><div class="kpi-label">${esc(t("kpiDue"))}</div></div>
    </div>
    <h2>${esc(t("continueTitle"))}</h2>
    <div class="card">
      <span class="tag">Networking</span>
      <p>${esc(t("continueText"))}</p>
      <p class="muted small">${state.quizBest === null ? "" : "Evaluación: " + state.quizBest + "/8 · "}
        ${state.labSolved ? "Laboratorio de diagnóstico: resuelto ✓" : ""}</p>
      <div class="btn-row">
        <button class="btn" id="go-lesson" type="button">${esc(t("continueBtn"))}</button>
        <button class="btn secondary" id="go-review" type="button">${esc(t("navReview"))} (${due})</button>
      </div>
    </div>`;
  $("#n1-open").onclick = () => go("career");
  $("#go-lesson").addEventListener("click", () => go("lesson"));
  $("#go-review").addEventListener("click", () => go("review"));
}

/* ---------- Rutas ---------- */
function viewRoutes() {
  $("#main").innerHTML = `
    <h1>${esc(t("routesTitle"))}</h1>
    <p class="lead">${esc(t("routesLead"))}</p>
    <div class="grid">
      ${ROUTES.map((r) => `
        <div class="card route-card" data-route="${r.id}" tabindex="0" role="button" aria-label="${esc(r.name)}">
          <span class="tag ${r.color}">${esc(r.name)}</span>
          <p>${esc(r.desc)}</p>
          <div class="muted small"><b>${esc(t("modules"))}</b></div>
          <ul>${r.modules.map((m, i) => `<li>${esc(m)}${r.id === "networking" && i === 0 ? " ✓" : ""}</li>`).join("")}</ul>
          <div class="btn-row">
            ${r.id === "service-desk" ? `<span class="tag teal">${n1Count(state)*10}% · N1</span>` : r.id === "networking"
              ? `<button class="btn" type="button" data-open-lesson>${esc(t("openLesson"))}</button>`
              : `<span class="tag amber">${esc(t("comingSoon"))}</span>`}
          </div>
        </div>`).join("")}
    </div>`;
  document.querySelectorAll("[data-route]").forEach((card) => {
    const open = () => {
      state.activeRoute = card.dataset.route;
      persist();
      if (card.dataset.route === "service-desk") go("career");
      else if (card.dataset.route === "networking") go("lesson");
      else toast(card.querySelector(".tag").textContent + ": " + t("comingSoon"));
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

/* ---------- Lección de redes ---------- */
const DNS_STEPS = [
  { msg: "¿Cuál es la IP de ejemplo.com?", color: "violet", arrow: 0, dir: "→",
    desc: "Tu computadora consulta al servidor DNS. Todavía no sabe a qué IP conectarse: solo conoce el nombre." },
  { msg: "IP: 192.0.2.10", color: "blue", arrow: 0, dir: "←",
    desc: "El DNS devuelve la dirección IP del servidor. La respuesta queda en caché un tiempo (TTL)." },
  { msg: "Conexión establecida", color: "teal", arrow: 1, dir: "→",
    desc: "Tu computadora utiliza la IP para conectarse al servidor web. El DNS ya no participa en la conexión." },
];
let dnsStep = 0;

function viewLesson() {
  dnsStep = 0;
  $("#main").innerHTML = `
    <span class="tag">Networking</span>
    <h1 style="margin-top:10px">${esc(t("lessonTitle"))}</h1>
    <p class="lead">${esc(t("lessonLead"))}</p>

    <h2>1 · La idea intuitiva</h2>
    <p>Piensa en la red como una ciudad: la <b>dirección IP</b> es la dirección de cada casa,
    el <b>DNS</b> es la agenda que traduce nombres («casa de Ana») a direcciones,
    el <b>DHCP</b> es la oficina que asigna direcciones automáticamente a quien llega,
    y la <b>puerta de enlace</b> (gateway) es la salida de tu barrio hacia el resto de la ciudad.</p>
    <div class="callout">Si algo falla, la pregunta profesional no es «¿hay internet?», sino
    <b>¿qué pieza falló?</b>: ¿tengo IP válida? ¿responde la gateway? ¿resuelve el DNS?</div>

    <h2>2 · Diagrama interactivo: una consulta DNS</h2>
    <div class="diagram" id="dns-diagram"></div>

    <h2>3 · Las cuatro piezas</h2>
    <div class="grid">
      <div class="card"><span class="tag violet">Dirección IP</span>
        <p>Identifica a cada equipo en la red. Ejemplo: <code>192.168.1.50</code>.
        La <b>máscara</b> (<code>/24</code> = 255.255.255.0) dice qué parte es la red y qué parte el equipo.</p></div>
      <div class="card"><span class="tag">DNS</span>
        <p>Traduce nombres a IP. Puerto 53. Si el DNS cae, «no abre ninguna página»
        aunque la conexión funcione: prueba con <code>nslookup</code>.</p></div>
      <div class="card"><span class="tag teal">DHCP</span>
        <p>Entrega IP, máscara, gateway y DNS automáticamente con el proceso
        <b>DORA</b>: Discover → Offer → Request → Acknowledge.</p></div>
      <div class="card"><span class="tag amber">Puerta de enlace</span>
        <p>Normalmente tu router (<code>192.168.1.1</code>). Todo tráfico hacia fuera
        de tu red local pasa por ella.</p></div>
    </div>

    <h2>4 · Ejemplo real: el ticket típico</h2>
    <p>Usuario: «No tengo internet». Ejecutas <code>ipconfig</code> y ves
    <code>169.254.137.42</code>. Esa es una IP <b>APIPA</b>: el equipo no recibió respuesta
    del DHCP. Causas típicas: cable desconectado, Wi-Fi sin asociar o servidor DHCP caído.
    La solución no es «reiniciar todo»: es restaurar la comunicación con el DHCP
    (revisar enlace y luego <code>ipconfig /renew</code>) y verificar con <code>ping</code>.</p>
    <div class="callout warn"><b>Orden de diagnóstico:</b> 1) ¿IP válida? → 2) ping a la gateway →
    3) ping a una IP externa (8.8.8.8) → 4) nslookup de un nombre. Cada paso descarta una capa.</div>

    <h2>5 · DNS vs DHCP (no confundir)</h2>
    <table class="cmp">
      <tr><th></th><th>DNS</th><th>DHCP</th></tr>
      <tr><td><b>Pregunta que responde</b></td><td>¿Qué IP tiene este nombre?</td><td>¿Cuál es mi configuración de red?</td></tr>
      <tr><td><b>Puerto</b></td><td>53</td><td>67/68</td></tr>
      <tr><td><b>Síntoma si falla</b></td><td>No abren páginas por nombre; sí por IP</td><td>IP APIPA 169.254.x.x; sin conexión útil</td></tr>
      <tr><td><b>Comando de prueba</b></td><td><code>nslookup</code></td><td><code>ipconfig /renew</code></td></tr>
    </table>

    <h2>6 · Práctica</h2>
    <p>Ve al laboratorio y resuelve el escenario de diagnóstico con la terminal.
    Tendrás pistas progresivas: experimenta antes de pedirlas.</p>
    <div class="btn-row"><button class="btn" id="lesson-to-lab" type="button">${esc(t("navLab"))}</button></div>

    <h2>7 · Evaluación</h2>
    <p class="muted">8 preguntas con retroalimentación inmediata. ${state.quizBest === null ? "" : "Tu mejor resultado: " + state.quizBest + "/8."}</p>
    <div id="quiz"></div>
    <div class="btn-row"><button class="btn secondary" id="quiz-restart" type="button">Reiniciar evaluación</button>
    <span id="quiz-score" class="muted"></span></div>`;
  renderDns();
  renderQuiz();
  addXp(20, "lessonTheory");
  $("#lesson-to-lab").addEventListener("click", () => go("lab"));
  $("#quiz-restart").addEventListener("click", renderQuiz);
}

function renderDns() {
  const s = DNS_STEPS[dnsStep];
  const nodes = [
    { name: "Tu PC", icon: "🖥", cls: "violet" },
    { name: "DNS", icon: "🗄", cls: "blue" },
    { name: "Servidor web", icon: "📄", cls: "teal" },
  ];
  const arrows = [0, 1].map((i) =>
    `<div class="arrow ${i === s.arrow ? "on-" + s.color : ""}">${i === s.arrow ? s.dir : "·"}</div>`);
  $("#dns-diagram").innerHTML = `
    <div class="diagram-head"><b>Simulación de una consulta DNS</b><span class="tag">Redes</span></div>
    <div class="nodes">
      <div class="node violet ${dnsStep === 1 ? "dim" : ""}"><div class="node-icon">${nodes[0].icon}</div><div class="node-name">${nodes[0].name}</div></div>
      ${arrows[0]}
      <div class="node blue ${dnsStep === 2 ? "dim" : ""}"><div class="node-icon">${nodes[1].icon}</div><div class="node-name">${nodes[1].name}</div></div>
      ${arrows[1]}
      <div class="node teal ${dnsStep === 0 ? "dim" : ""}"><div class="node-icon">${nodes[2].icon}</div><div class="node-name">${nodes[2].name}</div></div>
    </div>
    <div class="diagram-msg" style="color:var(--${s.color})">${esc(s.msg)}</div>
    <p class="diagram-desc">${esc(s.desc)}</p>
    <div class="diagram-controls">
      <button class="btn secondary" id="dns-prev" type="button" ${dnsStep === 0 ? "disabled" : ""}>Anterior</button>
      <span class="muted">${dnsStep + 1} de ${DNS_STEPS.length}</span>
      <button class="btn" id="dns-next" type="button">${dnsStep === DNS_STEPS.length - 1 ? "Reiniciar" : "Siguiente"}</button>
    </div>`;
  $("#dns-prev").addEventListener("click", () => { if (dnsStep > 0) { dnsStep--; renderDns(); } });
  $("#dns-next").addEventListener("click", () => {
    dnsStep = dnsStep === DNS_STEPS.length - 1 ? 0 : dnsStep + 1;
    if (dnsStep === DNS_STEPS.length - 1) addXp(15, "dnsDiagram");
    renderDns();
  });
}

function renderQuiz() {
  let answered = 0, correct = 0;
  $("#quiz-score").textContent = "";
  $("#quiz").innerHTML = QUIZ.map((item, qi) => `
    <div class="quiz-q card">
      <b>${qi + 1}. ${esc(item.q)}</b>
      <div class="quiz-opts">
        ${item.opts.map((opt, oi) => `<button type="button" class="quiz-opt" data-q="${qi}" data-o="${oi}">${esc(opt)}</button>`).join("")}
      </div>
      <div class="feedback" id="fb-${qi}"></div>
    </div>`).join("");
  document.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const qi = Number(btn.dataset.q), oi = Number(btn.dataset.o);
      const item = QUIZ[qi];
      const group = document.querySelectorAll(`.quiz-opt[data-q="${qi}"]`);
      if ([...group].some((b) => b.disabled)) return;
      group.forEach((b) => {
        b.disabled = true;
        if (Number(b.dataset.o) === item.ok) b.classList.add("correct");
      });
      const isOk = oi === item.ok;
      if (!isOk) btn.classList.add("wrong");
      $("#fb-" + qi).innerHTML = (isOk ? "✓ Correcto. " : "✗ No exactamente. ") + esc(item.why);
      answered++; if (isOk) correct++;
      if (answered === QUIZ.length) {
        $("#quiz-score").textContent = `Resultado: ${correct}/${QUIZ.length}` +
          (correct >= 6 ? " — conceptos comprendidos. ¡Buen trabajo!" : " — repasa el diagrama y el laboratorio, y reinténtalo.");
        if (state.quizBest === null || correct > state.quizBest) state.quizBest = correct;
        persist();
        if (correct >= 6) addXp(50, "quizPassed");
      }
    });
  });
}

/* ---------- Laboratorio: terminal simulada + escenario ---------- */
const lab = { broken: true, hintsUsed: 0, diagnosed: false, gatewayVerified: false, dnsVerified: false };
const LAB_HINTS = [
  "Pista 1: empieza mirando la configuración actual del equipo. ¿Qué comando la muestra en Windows?",
  "Pista 2: la IP empieza por 169.254… Eso tiene nombre propio (APIPA) y apunta a un servicio concreto que no respondió.",
  "Pista 3: el servicio que asigna IP automáticamente es DHCP. Hay un comando ipconfig con un modificador para pedir una configuración nueva.",
  "Pista 4: prueba `ipconfig /renew` y luego verifica con `ping 192.168.1.1` y `nslookup ejemplo.com`, después `ping ejemplo.com`.",
];

function viewLab() {
  $("#main").innerHTML = `
    <h1>${esc(t("labTitle"))}</h1>
    <p class="lead">${esc(t("labLead"))}</p>
    <div class="card" style="margin-bottom:14px">
      <span class="tag amber">Ticket #1042</span>
      <p><b>Usuario:</b> «Desde esta mañana no tengo internet. Ayer funcionaba.
      Los demás en la oficina sí tienen conexión».</p>
      <p class="muted small">Tu misión: diagnosticar con la terminal, reparar y verificar.
      ${state.labSolved ? "Ya lo resolviste una vez ✓ (puedes repetirlo)." : "Sin prisa: experimenta, equivócate y usa pistas solo si te atascas."}</p>
      <div class="btn-row">
        <button class="btn secondary" id="lab-hint" type="button">Pedir una pista</button>
        <button class="btn secondary" id="lab-reset" type="button">Reiniciar escenario</button>
        <span id="lab-status" class="muted">${lab.broken ? "" : "Estado: IP recuperada; falta verificar"}</span>
      </div>
      <div id="lab-hints"></div>
    </div>
    <section class="card"><h2>Guía de procedimientos</h2><p class="muted">Consulta cómo ejecutar cada acción en un equipo real. La terminal inferior es simulada.</p><div id="procedure-guide"></div></section>
    <div class="terminal">
      <div class="terminal-head"><b>NExys LAB</b><span class="tag teal">Simulación</span></div>
      <p class="muted small" style="margin:0 0 10px">${esc(t("labHint"))}</p>
      <div class="term-output" id="term-out" aria-live="polite"></div>
      <form class="term-input-row" id="term-form">
        <span class="term-prompt">&gt;</span>
        <input class="term-input" id="term-in" type="text" autocomplete="off" autocapitalize="off"
               spellcheck="false" placeholder="${esc(t("termPh"))}" aria-label="Comando">
        <button class="btn" type="submit">${esc(t("run"))}</button>
      </form>
    </div>`;
  renderProcedureGuide();
  const out = $("#term-out");
  const print = (text, cls) => {
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  };
  print("NExys LAB - equipo del usuario (simulado). Escribe `help` para ver los comandos.");
  $("#lab-hint").addEventListener("click", () => {
    const box = $("#lab-hints");
    if (lab.hintsUsed < LAB_HINTS.length) {
      const p = document.createElement("div");
      p.className = "callout warn";
      p.textContent = LAB_HINTS[lab.hintsUsed++];
      box.appendChild(p);
    } else toast("Ya usaste todas las pistas.");
  });
  $("#lab-reset").addEventListener("click", () => {
    lab.broken = true; lab.hintsUsed = 0; lab.diagnosed = false; lab.gatewayVerified = false; lab.dnsVerified = false;
    viewLab();
  });
  $("#term-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#term-in");
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    print("> " + raw, "cmd");
    runCommand(raw, print);
  });
  $("#term-in").focus();
}

function runCommand(raw, print) {
  const parts = raw.toLowerCase().split(/\s+/);
  const cmd = parts[0], arg = parts[1] || "";
  const ip = lab.broken ? "169.254.137.42" : "192.168.1.50";
  const gw = lab.broken ? "" : "192.168.1.1";

  if (cmd === "help") {
    print("Comandos disponibles:\n  ipconfig [/all | /renew | /release | /flushdns]\n  ping <ip o nombre>\n  nslookup <nombre>\n  tracert <ip o nombre>\n  arp -a\n  clear");
  } else if (cmd === "clear" || cmd === "cls") {
    $("#term-out").innerHTML = "";
  } else if (cmd === "ipconfig") {
    if (parts.length > 2 || !["", "/all", "/renew", "/release", "/flushdns"].includes(arg)) {
      print("Uso: ipconfig [/all | /renew | /release | /flushdns]", "err"); return;
    }
    if (arg === "/renew") {
      if (lab.broken) {
        lab.broken = false; lab.gatewayVerified = false; lab.dnsVerified = false;
        print("Renovando configuración DHCP…\nNueva IP: 192.168.1.50  Máscara: 255.255.255.0\nPuerta de enlace: 192.168.1.1  DNS: 192.168.1.1", "good");
        print("Ahora verifica: ping a la gateway, nslookup ejemplo.com y ping ejemplo.com.");
        const st = $("#lab-status"); if (st) st.textContent = "Estado: IP recuperada; falta verificar";
        addXp(30, "labRenew");
      } else print("La configuración ya es válida (192.168.1.50). Nada que renovar.");
    } else if (arg === "/release") {
      lab.broken = true; lab.gatewayVerified = false; lab.dnsVerified = false;
      lab.diagnosed = false;
      $("#lab-status").textContent = "Estado: sin IP válida";
      print("Configuración liberada. El equipo quedó sin IP válida (APIPA al reconectar).");
    } else if (arg === "/flushdns") {
      print("Caché de resolución DNS vaciada correctamente.");
    } else {
      print(`Adaptador Ethernet:\n   Dirección IPv4 . . . . . . . . : ${ip}\n   Máscara de subred . . . . . . . : ${lab.broken ? "255.255.0.0" : "255.255.255.0"}\n   Puerta de enlace predeterminada : ${gw || "(ninguna)"}` +
        (arg === "/all" ? `\n   Servidor DHCP . . . . . . . . . : ${lab.broken ? "(sin respuesta)" : "192.168.1.1"}\n   Servidores DNS . . . . . . . . : ${lab.broken ? "(ninguno)" : "192.168.1.1"}\n   Dirección física (MAC) . . . . : 8C-16-45-2A-9F-01` : ""));
      if (lab.broken && !lab.diagnosed) {
        lab.diagnosed = true;
        print("Observa la IP: 169.254.x.x es APIPA. ¿Qué servicio no respondió?", "err");
        addXp(15, "labDiagnose");
      }
    }
  } else if (cmd === "ping") {
    if (!arg) { print("Uso: ping <ip o nombre>", "err"); return; }
    if (lab.broken) {
      print(`Haciendo ping a ${arg}…\nError general. Paquetes: enviados = 4, recibidos = 0, perdidos = 4 (100% pérdida).`, "err");
    } else if (arg === "192.168.1.1") {
      print("Respuesta desde 192.168.1.1: tiempo=1ms TTL=64 (x4). Gateway alcanzable.", "good");
      lab.gatewayVerified = true; addXp(10, "labPingGw");
    } else if (arg === "8.8.8.8") {
      print("Respuesta desde 8.8.8.8: tiempo=12ms TTL=117 (x4). Hay salida a internet.", "good");
    } else if (arg === "ejemplo.com") {
      print(`Haciendo ping a ${arg} [192.0.2.10]…\nRespuesta: tiempo=18ms TTL=54 (x4). El nombre resolvió y el servidor responde.`, "good");
      if (lab.diagnosed && lab.gatewayVerified && lab.dnsVerified) {
        const status = $("#lab-status"); if (status) status.textContent = "Estado: ticket verificado";
        if (!state.labSolved) {
        state.labSolved = true; persist();
        print("✓ Ticket #1042 resuelto y verificado. Documenta causa (DHCP/APIPA) y solución (/renew).", "good");
        addXp(40, "labSolved");
        }
      } else print("Falta evidencia: inspección inicial, ping a gateway y nslookup ejemplo.com.", "err");
    } else print("Destino no definido en este escenario; no se puede inferir conectividad.", "err");
  } else if (cmd === "nslookup") {
    if (!arg) { print("Uso: nslookup <nombre>", "err"); return; }
    if (lab.broken) print(`Servidor: (desconocido)\n*** No se puede resolver ${arg}: sin servidor DNS configurado.`, "err");
    else if (arg === "ejemplo.com") { lab.dnsVerified = true; print(`Servidor: 192.168.1.1\nNombre: ${arg}\nDirección: 192.0.2.10`, "good"); }
    else print("Nombre no definido en este escenario.", "err");
  } else if (cmd === "tracert") {
    if (!arg) { print("Uso: tracert <ip o nombre>", "err"); return; }
    if (lab.broken) print("Traza a " + arg + ":\n  1  *  *  *  Tiempo de espera agotado.\nEl tráfico ni siquiera sale del equipo.", "err");
    else print(`Traza a ${arg}:\n  1  1ms  192.168.1.1 (gateway)\n  2  6ms  10.20.0.1 (ISP)\n  3  18ms 192.0.2.10 (destino)\nTraza completa.`, "good");
  } else if (cmd === "arp") {
    print(lab.broken
      ? "Tabla ARP vacía: sin IP válida no hay vecinos que resolver."
      : "Interfaz: 192.168.1.50\n  192.168.1.1   8c-16-45-00-00-01  dinámico\n  192.168.1.23  8c-16-45-00-00-23  dinámico");
  } else {
    print(`'${cmd}' no se reconoce como comando de la simulación. Escribe help.`, "err");
  }
}

/* ---------- Fichas de conocimiento: enciclopedia interactiva, sin XP por navegar ---------- */
function viewReview() {
  let selected = null;
  let tab = "concepto";
  const knowledge = {"dns":["DNS — resolución de nombres","El cliente consulta un resolver; este puede responder desde caché o consultar servidores raíz, TLD y autoritativos. Los registros A y AAAA contienen direcciones IPv4 e IPv6; el TTL limita la caché.","Ejecuta nslookup ejemplo.com y compara con nslookup ejemplo.com 8.8.8.8 si la política lo permite. Un timeout y NXDOMAIN tienen significados distintos."],"dhcp":["DHCP — configuración automática","DORA negocia una concesión temporal. DHCPv4 utiliza UDP 67 en servidor y 68 en cliente; un relay permite alcanzar servidores de otra subred.","Consulta ipconfig /all; identifica DHCP habilitado, servidor, concesión, máscara, gateway y DNS. Renueva solo después de revisar el enlace."],"dora":["DORA — negociación DHCP","Discover busca servidores; Offer propone una concesión; Request selecciona una oferta; ACK confirma la configuración.","En una captura autorizada de Wireshark usa el filtro dhcp y compara los cuatro mensajes. Ausencia de Offer orienta a enlace, VLAN, relay o servidor."],"gateway":["Puerta de enlace","La tabla de rutas decide el siguiente salto. Para destinos fuera de la subred, el cliente entrega la trama al router según la ruta aplicable.","Consulta route print y ipconfig. Prueba ping a la gateway; un timeout por sí solo no demuestra caída."],"apipa":["APIPA — IPv4 link-local","Windows puede asignar 169.254.0.0/16 cuando no obtiene una concesión DHCP. Es conectividad local limitada, no evidencia concluyente de servidor caído.","Revisa enlace, DHCP habilitado y alcance del incidente. Ejecuta ipconfig /renew cuando proceda y verifica la configuración resultante."],"ping":["Ping — ICMP","Echo Request y Echo Reply permiten medir respuesta y latencia. ICMP puede estar filtrado aunque el servicio TCP funcione.","Compara ping a gateway y destino autorizado. Registra pérdida y latencia; comprueba el puerto del servicio por separado."],"nslookup":["Nslookup — diagnóstico DNS","Consulta un servidor DNS y muestra la respuesta. No reproduce necesariamente toda la resolución del navegador, que puede usar caché o DNS seguro.","Ejecuta nslookup ejemplo.com. Identifica servidor consultado, respuesta, NXDOMAIN o timeout; compara con el DNS corporativo autorizado."],"private":["IPv4 privada y NAT","RFC 1918 reserva 10/8, 172.16/12 y 192.168/16. NAT es una forma habitual, no obligatoria, de conectar estas redes con internet.","Identifica el rango de tu IP con ipconfig. Compara con la red esperada; no confundas una IP privada con ausencia de internet."],"mask":["Máscara y prefijo IPv4","Un /24 contiene 256 direcciones; normalmente 254 son asignables. La operación AND entre IP y máscara obtiene la dirección de red.","Compara 192.168.1.50/24 con 192.168.2.1/24: pertenecen a redes distintas. Comprueba la máscara antes de modificar rutas."],"tracert":["Tracert — ruta IP","Incrementa el TTL de las sondas para provocar respuestas de routers intermedios. Las rutas de ida y vuelta pueden diferir.","Ejecuta tracert -d ejemplo.com. Un salto sin respuesta no implica fallo si los siguientes responden."],"mac":["Direcciones IP y MAC","La IP identifica interfaces a nivel de red; la MAC identifica interfaces en el enlace local y puede ser administrada o aleatorizada.","Consulta getmac e ipconfig /all. Relaciona la interfaz activa con su dirección física sin asumir que es inmutable."],"arp":["ARP — resolución local IPv4","ARP consulta por broadcast quién posee una IPv4 local y guarda la asociación IP-MAC en caché. No resuelve direcciones de redes remotas.","Ejecuta ping a la gateway y luego arp -a. Identifica la entrada correspondiente; una entrada ausente no demuestra por sí sola una avería."]};
  let stage = 0, server = true;
  const render = () => {
    if (!selected) {
      $("#main").innerHTML = `<h1>Fichas de conocimiento</h1>
        <p class="lead">Comprende primero. La información está visible desde el principio: nada que adivinar ni revelar. Sin recompensas por pulsar botones.</p>
        ${FLASHCARDS.map((c, i) => `<div class="card" style="margin-bottom:10px">
          <p class="muted small">Fundamentos de redes · ${String(i + 1).padStart(2, "0")} / ${String(FLASHCARDS.length).padStart(2, "0")}</p>
          <h2>${esc(knowledge[c.id]?.[0] || c.front)}</h2><p>${esc(c.back)}</p>
          <div class="btn-row"><button class="btn secondary" data-card="${c.id}" type="button">Explorar ficha</button></div></div>`).join("")}`;
      document.querySelectorAll("[data-card]").forEach((b) =>
        b.addEventListener("click", () => { selected = FLASHCARDS.find((c) => c.id === b.dataset.card); tab = "concepto"; stage=0; server=true; render(); }));
      return;
    }
    const c = selected;
    const body = tab === "concepto"
      ? `<p>${esc(c.back)}</p>`
      : tab === "funcionamiento"
        ? `<p>${esc(knowledge[c.id]?.[1] || c.deep || c.back)}</p>`
        : `<p>${esc(knowledge[c.id]?.[2] || c.deep || c.back)}</p>
           <div class="btn-row"><button class="btn" id="kc-lab" type="button">Ir al laboratorio</button></div>`;
    const simulator = ["dhcp","dora","apipa"].includes(c.id) && tab === "funcionamiento" ? `<div class="card"><h3>Simulador DORA</h3><label><input id="kc-server" type="checkbox" ${server?"checked":""}> Servidor disponible</label><p aria-live="polite">${["Cliente sin concesión","Discover → búsqueda","Offer ← propuesta","Request → solicitud","ACK ← concesión: 192.168.1.105","Sin oferta: Windows puede usar APIPA 169.254.10.25"][stage]}</p><button class="btn" id="kc-next" type="button">${stage>=4?"Reiniciar":"Siguiente paso"}</button></div>` : "";
    $("#main").innerHTML = `<p class="muted small">NEXYS / KNOWLEDGE CARDS</p>
      <h1>${esc(knowledge[c.id]?.[0] || c.front)}</h1>
      <div class="btn-row">
        ${[["concepto", "Concepto"], ["funcionamiento", "Funcionamiento"], ["practica", "Práctica"]].map(([id, label]) =>
          `<button class="btn ${tab === id ? "" : "secondary"}" data-tab="${id}" type="button">${label}</button>`).join("")}
      </div>
      <div class="card">${body}</div>${simulator}
      <p class="muted small">Ficha educativa · Sin recompensas por pulsar botones. Consulta ilimitada.</p>
      <div class="btn-row"><button class="btn secondary" id="kc-back" type="button">Volver a las fichas</button></div>`;
    document.querySelectorAll("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => { tab = b.dataset.tab; render(); }));
    $("#kc-back").addEventListener("click", () => { selected = null; render(); });
    const toggle = $("#kc-server"), next = $("#kc-next");
    if(toggle) toggle.addEventListener("change", () => {server=toggle.checked; stage=0; render();});
    if(next) next.addEventListener("click", () => {stage=stage>=4?0:!server&&stage===1?5:stage+1; render();});
    const labBtn = $("#kc-lab");
    if (labBtn) labBtn.addEventListener("click", () => go("lab"));
  };
  render();
}

/* ---------- Glosario ---------- */
function viewGlossary() {
  $("#main").innerHTML = `
    <h1>${esc(t("glossaryTitle"))}</h1>
    <p class="lead">${esc(t("glossaryLead"))}</p>
    <input class="search" id="gloss-search" type="search" placeholder="${esc(t("searchPh"))}" aria-label="Buscar">
    <div id="gloss-list"></div>`;
  const render = (q) => {
    const query = q.trim().toLowerCase();
    const rows = GLOSSARY.filter(([term, def]) =>
      !query || term.toLowerCase().includes(query) || def.toLowerCase().includes(query));
    $("#gloss-list").innerHTML = rows.length
      ? rows.map(([term, def]) => `<div class="term-row"><b>${esc(term)}</b> — ${esc(def)}</div>`).join("")
      : `<p class="muted">Sin resultados para «${esc(q)}».</p>`;
  };
  render("");
  $("#gloss-search").addEventListener("input", (e) => render(e.target.value));
}

/* ---------- Ajustes ---------- */
async function viewSettings() {
  $("#main").innerHTML = `
    <h1>${esc(t("settingsTitle"))}</h1>
    <div class="card">
      <h3 style="margin-top:0">${esc(t("language"))}</h3>
      <div class="btn-row" style="margin-top:0">
        <button class="btn ${state.lang === "es" ? "" : "secondary"}" id="set-es" type="button">Español</button>
        <button class="btn ${state.lang === "pt" ? "" : "secondary"}" id="set-pt" type="button">Português</button>
      </div>
      <p class="muted small">${esc(t("savedLocal"))}</p>
      <div class="btn-row">
        <button class="btn secondary" id="export-btn" type="button">${esc(t("exportBtn"))}</button>
        <button class="btn secondary" id="reset-btn" type="button">${esc(t("resetBtn"))}</button>
      </div>
    </div>
    <h2>${esc(t("appInfo"))}</h2>
    <div class="card" id="app-info"><p class="muted">${tauriInvoke ? "…" : esc(t("browserMode"))}</p></div>`;
  const setLang = (lang) => { state.lang = lang; persist(); renderSidebar(); renderNav(); viewSettings(); };
  $("#set-es").addEventListener("click", () => setLang("es"));
  $("#set-pt").addEventListener("click", () => setLang("pt"));
  $("#reset-btn").addEventListener("click", () => {
    if (!confirm(t("resetConfirm"))) return;
    const lang = state.lang;
    state = { ...defaultState(), lang, revision: state.revision || 0 };
    lab.broken = true; lab.hintsUsed = 0; lab.diagnosed = false; lab.gatewayVerified = false; lab.dnsVerified = false;
    persist(); renderSidebar(); go("panel");
  });
  $("#export-btn").addEventListener("click", async () => {
    const json = JSON.stringify(state, null, 2);
    if (tauriInvoke) {
      try {
        const path = await tauriInvoke("export_progress", { state: json });
        toast("Exportado: " + path);
        return;
      } catch (e) { /* caer a descarga del navegador */ }
    }
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nexys-progress-export.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  if (tauriInvoke) {
    try {
      const info = await tauriInvoke("get_app_info");
      $("#app-info").innerHTML =
        `<p><b>${esc(info.name)}</b> v${esc(info.version)} · ${esc(info.platform)}<br>
         <span class="muted small">${esc(info.data_dir)}</span></p>`;
    } catch (e) { $("#app-info").innerHTML = `<p class="muted">${esc(t("browserMode"))}</p>`; }
  }
}

/* ---------- Arranque ---------- */
function trackStudyTime() {
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    const mins = Math.floor((Date.now() - sessionStart) / 60000);
    if (mins >= 1) {
      state.studyMinutes += mins;
      sessionStart = Date.now();
      persist();
    }
  }, 30000);
}

(async function init() {
  await loadState();
  renderSidebar();
  renderNav();
  $("#lang-es").addEventListener("click", () => { state.lang = "es"; persist(); renderSidebar(); go(currentView); });
  $("#lang-pt").addEventListener("click", () => { state.lang = "pt"; persist(); renderSidebar(); go(currentView); });
  go("panel");
  trackStudyTime();
})();
