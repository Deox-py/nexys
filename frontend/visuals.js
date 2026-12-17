"use strict";
const marks={
  home:"M3 10 12 3l9 7v10H15v-7H9v7H3Z",
  route:"M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16",
  labs:"M9 3h6 M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3 M8 14h8",
  learn:"M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  review:"M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v5l3 2",
  career:"M3 7h18v13H3zM8 7V4h8v3M3 11q9 4 18 0M12 12v3",
  settings:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1m0-14.2-2.1 2.1m-10 10-2.1 2.1",
  fund:"M6 6h12v12H6z M10 10h4v4h-4z M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m12 0h3M3 15h3m12 0h3",
  win:"M3 4h18v13H3zM12 17v4m-5 0h10M4 8h16",
  net:"M9 3h6v5H9zM12 8v4m-7 4v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z",
  corp:"M4 21V5l11-2v18M2 21h20M15 10h5v11M8 8h3m-3 4h3m-3 4h3",
  desk:"M3 16V11a9 9 0 0 1 18 0v5M3 12h4v6H5q-2 0-2-2zm18 0h-4v6h2q2 0 2-2zM19 18q0 3-6 3",
  linux:"M3 5h18v14H3zM6 9l3 3-3 3m5 0h5",
  auto:"M7 7l-5 5 5 5m10 0 5-5-5-5M14 4l-4 16",
  ops:"M2 13h5l3-8 4 14 3-9 2 3h3",
  soc:"M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6",
  next:"M5 12h14m-6-6 6 6-6 6",back:"M19 12H5m6-6-6 6 6 6",
  right:"M9 6l6 6-6 6",check:"M4 12l5 5L20 6",lock:"M5 10h14v11H5zM8 10V7a4 4 0 018 0v3",
  bolt:"M14 2 4 14h7l-1 8 10-12h-7z",menu:"M3 6h18M3 12h18M3 18h18",
  mail:"M2 5h20v14H2zM2 6l10 8L22 6",printer:"M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1"
};
const labMark={task:"ops",windows:"linux",powershell:"auto",network:"net",ad:"corp",tickets:"desk",mail:"mail",printer:"printer",linux:"linux",monitor:"ops",auto:"auto"};
const icon=(id,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" aria-hidden="true"><path d="${marks[id]||marks.right}"/></svg>`;
const brand=`<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27V5" stroke="#ac91ff" stroke-width="6"/><path d="M27 27V5" stroke="#40d9cc" stroke-width="6"/><path d="M5 5l22 22" stroke="#7789ff" stroke-width="6"/><path d="M2 2h6v6H2z" fill="#ac91ff"/><path d="M24 24h6v6h-6z" fill="#40d9cc"/></svg>`;
function diagram(id,stage,offline){
  const dora=id==="net-dhcp";
  const data={
    "net-dhcp":[["PC","DHCP"],[
      ["Sin concesión. El cliente busca configuración.","Sem concessão. O cliente procura configuração."],
      ["Discover → El cliente difunde una solicitud.","Discover → O cliente transmite uma solicitação."],
      ["Offer ← El servidor propone una IP y un plazo.","Offer ← O servidor propõe um IP e um prazo."],
      ["Request → El cliente pide esa oferta.","Request → O cliente solicita essa oferta."],
      ["ACK ← Concesión confirmada. IP 192.168.1.105/24.","ACK ← Concessão confirmada. IP 192.168.1.105/24."],
      ["Sin oferta tras varios intentos. Windows podría usar APIPA 169.254.10.25.","Sem oferta após várias tentativas. O Windows pode usar APIPA 169.254.10.25."]]],
    "net-dns":[["PC","DNS","Web"],[
      ["El navegador necesita la IP de portal.test.","O navegador precisa do IP de portal.test."],
      ["Sin una respuesta en caché, el equipo consulta al DNS configurado.","Sem resposta em cache, o computador consulta o DNS configurado."],
      ["El resolvedor devuelve 192.0.2.10 con un tiempo de caché.","O resolvedor retorna 192.0.2.10 com um tempo de cache."],
      ["El navegador abre otra conexión para HTTPS. Resolver el nombre no garantiza acceso.","O navegador abre outra conexão para HTTPS. Resolver o nome não garante acesso."]]],
    "net-ip":[["PC","Gateway","Web"],[
      ["192.168.1.50/24 envía datos a 192.0.2.10.","192.168.1.50/24 envia dados para 192.0.2.10."],
      ["Fuera de la subred local, usa la ruta por defecto vía 192.168.1.1.","Fora da sub-rede local, usa a rota padrão via 192.168.1.1."],
      ["El router consulta su propia tabla y reenvía el paquete.","O roteador consulta a própria tabela e encaminha o pacote."]]],
    "desk-sla":[["N1","N2","N1"],[
      ["Anota la hora, el alcance y la urgencia. Confirma el plazo en la matriz.","Registre horário, alcance e urgência. Confirme o prazo na matriz."],
      ["Envía evidencias al especialista antes de vencer. Mantén al usuario informado.","Envie evidências ao especialista antes do vencimento. Mantenha o usuário informado."],
      ["Confirma la recuperación con el usuario y documenta el resultado.","Confirme a recuperação com o usuário e documente o resultado."]]],
    "corp-ad":[["N1","AD","Login"],[
      ["Valida la identidad por el canal aprobado.","Valide a identidade pelo canal aprovado."],
      ["Consulta el estado y aplica solo acciones delegadas.","Consulte o estado e aplique apenas ações delegadas."],
      ["El titular comprueba el acceso sin compartir credenciales.","O titular confirma o acesso sem compartilhar credenciais."]]]
  }[id];
  if(!data) return "";
  const [nodes,steps]=data;
  const end=stage>=steps.length-1 || (dora&&stage===4);
  const next=end?0:dora&&offline&&stage===1?5:stage+1;
  const active=dora?(stage===5?0:stage%2):id==="net-dns"?[0,1,0,2][stage]:stage;
  return `<section class="card diagram"><h3>${dora?"DHCP · DORA":tr("Flujo paso a paso","Fluxo passo a passo")}</h3>
    <div class="flow">${nodes.map((v,i)=>`<b class="${active===i?'active':''}">${v}</b>`).join(icon(dora&&[2,4].includes(stage)?"back":"next"))}</div>
    <p aria-live="polite">${pair(steps[stage])}</p><div class="actions">
    ${stage?button(tr("Anterior","Anterior","Back"),"diagram",dora&&stage===5?1:stage-1,"soft"):""}
    ${button(end?tr("Reiniciar","Reiniciar"):tr("Siguiente paso","Próximo passo"),"diagram",next,"soft")}
    ${dora?`<label><input id="server" type="checkbox" ${offline?'':'checked'}> ${tr("Servidor disponible","Servidor disponível")}</label>`:""}</div></section>`;
}
