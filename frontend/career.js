"use strict";

// Workplace exercises use Brazilian Portuguese in both interface languages.
const n1Cases = [
  ["Triagem e SLA",
   "Registre horário, alcance e impacto. Cruze impacto com urgência na matriz da empresa. SLA define prazos de atendimento ou solução. Avise antes do vencimento.",
   "A filial inteira parou de faturar. Um gerente também quer trocar o mouse, mas tem outro funcionando. Qual chamado vem primeiro?",
   ["Troca do mouse pela hierarquia", "Faturamento pelo impacto e urgência", "O que entrou primeiro, sempre"], 1,
   "O prazo de resposta termina em 5 minutos e a falha continua. O que fazer?",
   ["Aguardar a correção", "Encerrar e abrir outro chamado", "Atualizar o cliente e acionar a equipe responsável agora"], 2],
  ["Windows e suporte remoto",
   "Peça autorização antes da sessão remota. Confirme a impressora selecionada, conexão, fila e erros. Use drivers homologados e valide com uma página de teste.",
   "Só uma pessoa não imprime. Os colegas usam a mesma impressora. Qual o primeiro teste?",
   ["Conferir a impressora e a fila local", "Reiniciar o servidor de impressão", "Substituir o equipamento"], 0,
   "Você precisa entrar no computador da pessoa. Como iniciar?",
   ["Usar a conta de um colega", "Explicar a ação, obter consentimento e usar a ferramenta aprovada", "Pedir a senha por mensagem"], 1],
  ["Active Directory e MFA",
   "Uma conta bloqueada é diferente de uma conta sem permissão. Valide a identidade pelo procedimento oficial. Use apenas ações delegadas ao N1 e nunca solicite senha ou código MFA.",
   "Alguém pede desbloqueio por chat. Você ainda não confirmou a identidade. Como proceder?",
   ["Confiar na foto", "Solicitar o código MFA", "Validar a identidade pelo canal aprovado"], 2,
   "O login funciona, mas uma pasta restrita dá acesso negado. Próximo passo?",
   ["Registrar o recurso e solicitar aprovação ao responsável", "Redefinir a senha", "Adicionar o usuário ao grupo de administradores"], 0],
  ["Microsoft 365 e VPN",
   "Compare o aplicativo com sua versão web. Confira conta, conectividade e alcance da falha. Para recursos internos verifique a VPN e a resolução de nomes antes de alterar configurações.",
   "Outlook na web funciona e só o aplicativo local não sincroniza. Onde investigar primeiro?",
   ["No servidor DHCP da filial", "Na conexão e no perfil do Outlook local", "Na licença de todos os usuários"], 1,
   "O navegador abre sites públicos. A intranet exige VPN e o cliente mostra desconectado. O que testar?",
   ["Trocar o DNS corporativo por um público", "Reinstalar o Windows", "Conectar pela VPN aprovada e testar a intranet novamente"], 2],
  ["Chamado final · Redes e comunicação",
   "No laboratório, inspecione a configuração antes de renovar. Verifique gateway, DNS e acesso pelo nome. Registre sintomas e evidências sem presumir a causa raiz.",
   "Uma estação recebeu 169.254.137.42 sem gateway. O que isso sugere?",
   ["O servidor DNS está fora do ar", "Não há concessão DHCP utilizável", "Toda a filial perdeu internet"], 1,
   "A rede voltou após a renovação. Qual mensagem enviar?",
   ["Renovamos a configuração e testamos a conexão. Pode confirmar se o sistema voltou a abrir?", "O servidor caiu com certeza.", "Fechado sem validação."], 0],
  ["DNS avançado",
   "Compare o acesso por IP com consultas ao DNS configurado. Um registro ausente difere de uma consulta sem resposta.",
   "Gateway responde e a consulta de nome expira. O que verificar?", ["Servidor DNS configurado e alcance", "Toner", "Layout do teclado"], 0,
   "O DNS responde NXDOMAIN para um único nome. O que conferir?", ["Cabo de energia", "Grafia e registro do nome", "Senha do Windows"], 1],
  ["Escalonamento N2",
   "Registre o erro exato, horário, alcance, passos já realizados e resultado de cada teste. Mantenha o cliente informado.",
   "A correção exige privilégio fora do N1. Como agir?", ["Alterar por conta própria", "Encaminhar com evidências", "Encerrar sem aviso"], 1,
   "O que ajuda o N2 a reproduzir o erro?", ["Apenas a prioridade", "A senha do cliente", "Passos, horários e resultados sem segredos"], 2],
  ["Linux e serviços",
   "Em Linux com systemd, systemctl status mostra o estado do serviço. journalctl -u filtra eventos por unidade. Consulte antes de intervir.",
   "Qual comando consulta o estado do serviço cups?", ["systemctl stop cups", "systemctl status cups", "pwd"], 1,
   "Onde consultar eventos da unidade?", ["journalctl -u cups", "ls", "whoami"], 0],
  ["Monitoramento",
   "Correlacione alertas com impacto real e mudanças recentes. Compare com a linha de base antes e depois da intervenção.",
   "Vinte alertas chegam da mesma filial ao mesmo tempo. O que procurar?", ["Uma dependência comum", "Vinte falhas independentes por padrão", "Uma troca de senha"], 0,
   "Como validar recuperação?", ["Silenciar alertas", "Aguardar a troca de turno", "Comparar métricas e testar o serviço com o usuário"], 2],
  ["Incidentes de segurança",
   "Em caso de suspeita, siga o plano de resposta, preserve evidências e avise a equipe de segurança pelo canal oficial.",
   "O usuário relata uma mensagem suspeita. Qual orientação inicial?", ["Abrir o anexo", "Não interagir e reportar pelo canal oficial", "Repassar a todos"], 1,
   "A pessoa informa que já enviou dados. O que registrar?", ["Horário, escopo e ações sem copiar segredos, com escalonamento imediato", "A senha no ticket", "Nada até aparecer outro caso"], 0]
];

function n1Count(s) {
  let i = 0;
  while (i < n1Cases.length && s.done["n1v1-" + i] === true) i++;
  return i;
}

function n1Check(s, i, first, second, commands = []) {
  const item = n1Cases[i];
  if (!item || n1Count(s) !== i) return "locked";
  if (first !== item[4] || second !== item[7]) return "retry";
  if (i !== 4) return "ok";
  if (!s.labSolved || !(s.quizBest >= 6)) return "lab";
  const expected = [/^ipconfig( \/all)?$/, /^ipconfig \/renew$/, /^ping 192\.168\.1\.1$/, /^nslookup ejemplo\.com$/, /^ping ejemplo\.com$/];
  return expected.every((pattern, j) => pattern.test((commands[j] || "").trim().toLowerCase().replace(/\s+/g, " "))) ? "ok" : "commands";
}

function n1Summary() {
  const n = n1Count(state);
  const pt = state.lang === "pt";
  return `<section class="card" style="margin-bottom:18px">
    <span class="tag violet">Service Desk N1 · Brasil</span>
    <h2>${n * 10}% · ${n}/10 ${pt ? "casos concluídos" : "casos superados"}</h2>
    <div class="bar"><div class="bar-fill" style="width:${n * 10}%"></div></div>
    <p>${n >= 5 ? (pt ? "Já pode começar a se candidatar. Inclua o chamado #1042 como prática simulada e confira escolaridade, experiência e escala de cada vaga." : "Ya puedes empezar a postularte. Incluye el ticket #1042 como práctica simulada y revisa estudios, experiencia y horario de cada vacante.") :
      (pt ? "Meta de 50% · Resolva os cinco primeiros casos, incluindo o laboratório e a prova de redes." : "Meta del 50 % · Resuelve los cinco primeros casos, incluidos el laboratorio y la evaluación de redes.")}</p>
    ${n >= 5 ? "<p><b>Service Desk N1 · Help Desk Júnior · Técnico de Suporte Jr</b><br>Curitiba / Remoto</p>" : ""}
    <button type="button" class="btn" id="n1-open">${pt ? "Ver trilha" : "Ver ruta"} →</button>
  </section>`;
}

function viewCareer() {
  const n = n1Count(state);
  const tr = (es, pt) => state.lang === "pt" ? pt : es;
  const choices = (item, k) => `<fieldset style="min-width:0;margin:14px 0">
    <legend>${item[k]}</legend>${item[k+1].map((a,j) =>
      `<label style="display:block;padding:9px"><input type="radio" required name="q${k}" value="${j}"> ${a}</label>`).join("")}</fieldset>`;
  const lab = `<p>Redes · ${state.quizBest ?? "–"}/8 · #1042 ${state.labSolved ? "✓" : "…"}</p>
    <div class="btn-row"><button type="button" class="btn secondary" id="n1-lesson">Redes · 6/8</button>
    <button type="button" class="btn secondary" id="n1-lab">LAB #1042</button></div>
    <p>Reconstrua o diagnóstico do simulador em ordem. Use um comando por campo.</p>
    ${["Inspecionar IP", "Renovar DHCP", "Testar gateway 192.168.1.1", "Consultar DNS de ejemplo.com", "Testar resposta de ejemplo.com"].map((s,j) =>
      `<label style="display:block;margin:10px 0">${s}<input class="term-input" style="width:100%" required name="cmd${j}" autocomplete="off" autocapitalize="off"></label>`).join("")}`;
  $("#main").innerHTML = `<h1>Service Desk N1 · ${n*10}%</h1>
    <p class="lead">${tr("Casos en portugués para practicar la atención en Brasil. Cada caso vale un 10 %.","Cada caso vale 10%. Pratique o atendimento em português.")}</p>
    ${n1Cases.map((item,i) => `${i===0 || i===5 ? "<h2>"+(i===0 ? tr("Preparación para postularte","Preparação para candidaturas") : tr("Profundización","Aprofundamento"))+"</h2>" : ""}
      <details class="card" style="margin-bottom:10px" ${i===n ? "open" : ""}>
      <summary style="cursor:pointer">${i<n ? "✓ " : ""}${i+1}. ${item[0]}</summary>
      <p>${item[1]}</p>
      ${i===n ? `<form id="n1-form">${i===4 ? lab : ""}${choices(item,2)}${choices(item,5)}
        <button class="btn" type="submit">${tr("Evaluar","Avaliar")}</button><p role="status" id="n1-result"></p></form>` :
        i<n ? [2,5].map(k=>`<p>${item[k]}<br>✓ ${item[k+1][item[k+2]]}</p>`).join("") : tr("Completa el caso anterior para evaluarte.","Conclua o caso anterior para fazer a avaliação.")}</details>`).join("")}
    <button class="btn secondary" id="n1-home">${t("navPanel")}</button>`;
  $("#n1-home").onclick = () => go("panel");
  if (n === 4) {
    $("#n1-lesson").onclick = () => go("lesson");
    $("#n1-lab").onclick = () => go("lab");
  }
  if (n === n1Cases.length) return;
  $("#n1-form").onsubmit = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const result = n1Check(state, n, Number(data.get("q2") ?? -1), Number(data.get("q5") ?? -1),
      Array.from({length:5}, (_,j) => data.get("cmd"+j)));
    if (result !== "ok") {
      $("#n1-result").textContent = ({
        lab: tr("Resuelve el ticket #1042 y consigue al menos 6/8 en Redes.","Resolva o chamado #1042 e alcance pelo menos 6/8 em Redes."),
        commands: tr("Revisa los comandos y su orden en la guía del laboratorio.","Confira os comandos e a ordem no guia do laboratório.")
      })[result] || tr("Revisa el caso y vuelve a intentarlo. Debes acertar ambas decisiones.","Revise o caso e tente novamente. Acerte as duas decisões.");
      return;
    }
    if (addXp(20, "n1v1-"+n)) {
      go(n===4 || n===9 ? "panel" : "career");
      if (currentView === "career") $("#main details[open]").scrollIntoView({block:"start"});
    }
  };
}
