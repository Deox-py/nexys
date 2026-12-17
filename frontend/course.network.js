'use strict';

Course.push({
  id: 'net', start: 20, end: 30,
  title: ['Redes y conectividad', 'Redes e conectividade'],
  lessons: [
    {
      id: 'net-ip', lab: 'network',
      title: ['TCP/IP y puerta de enlace', 'TCP/IP e gateway'],
      what: ['IP lleva paquetes entre direcciones. TCP organiza una entrega ordenada entre puertos de aplicaciones. La puerta de enlace conecta tu red con otras.', 'IP leva pacotes entre endereços. TCP organiza a entrega em ordem entre portas de aplicativos. O gateway conecta sua rede a outras.'],
      why: ['Permite distinguir entre falta de ruta, fallo del servidor y fallo de una aplicación específica.', 'Permite distinguir falta de rota, falha do servidor e falha de um aplicativo específico.'],
      how: ['El equipo consulta su tabla de rutas. En una red local entrega las tramas al vecino. Si solo coincide la ruta predeterminada, las envía al router. TCP confirma datos y retransmite pérdidas.', 'O computador consulta sua tabela de rotas. Na rede local entrega os quadros ao vizinho. Se apenas a rota padrão corresponder, envia ao roteador. TCP confirma dados e retransmite perdas.'],
      daily: ['Para entregar un paquete fuera del edificio, lo dejas con el transportista que conoce el siguiente tramo.', 'Para entregar um pacote fora do prédio, você o deixa com a transportadora que conhece o próximo trecho.'],
      job: ['El PC llega a una impresora local, pero no a un destino externo por IP. La puerta de enlace manual difiere del perfil aprobado.', 'O PC alcança uma impressora local, mas não um destino externo por IP. O gateway manual difere do perfil aprovado.'],
      steps: [
        ['Anota dirección, prefijo, gateway y perfil del adaptador.', 'Registre endereço, prefixo, gateway e perfil do adaptador.'],
        ['Compara una prueba al gateway con otra a la IP externa de referencia.', 'Compare um teste ao gateway com outro ao IP externo de referência.'],
        ['Aplica el perfil autorizado si difiere. Verifica la salida y la aplicación.', 'Aplique o perfil autorizado se houver divergência. Verifique a saída e o aplicativo.']
      ],
      mistake: ['Suponer que un ping correcto demuestra que el puerto de la aplicación funciona.', 'Presumir que um ping bem-sucedido comprova o funcionamento da porta do aplicativo.'],
      practice: ['Compara el alcance de la puerta de enlace y el destino externo. Determina si debes cambiar la ruta o investigar nombres.', 'Compare o alcance do gateway e do destino externo. Decida se deve mudar a rota ou investigar nomes.'],
      quiz: [
        { q: ['Solo hay una ruta local y falta gateway. ¿Qué puede seguir funcionando?', 'Só há uma rota local e falta o gateway. O que pode continuar funcionando?'],
          options: [['Impresora de la misma subred', 'Impressora da mesma sub-rede'], ['Portal web en otra subred', 'Portal web em outra sub-rede'], ['Servidor DNS externo IPv4', 'Servidor DNS externo IPv4']], answer: 0,
          feedback: ['El vecino local es accesible sin router. Para los otros destinos hace falta una ruta adicional.', 'O vizinho local é acessível sem roteador. Para os demais destinos é preciso uma rota adicional.'], optionWhy: [["La impresora de la misma subred es vecina: no necesita gateway.", "A impressora da mesma sub-rede é vizinha: não precisa de gateway.", "The printer on the same subnet is a neighbor: no gateway needed."], ["Otra subred exige entregar el paquete a una puerta de enlace.", "Outra sub-rede exige entregar o pacote a um gateway.", "Another subnet requires handing the packet to a gateway."], ["Un DNS externo está fuera de la subred: también necesita ruta.", "Um DNS externo está fora da sub-rede: também precisa de rota.", "An external DNS is off-subnet: it also needs a route."]] },
        { q: ['En una conexión TCP se pierde un segmento. ¿Qué mecanismo permite recuperarlo?', 'Um segmento se perde em uma conexão TCP. Qual mecanismo permite recuperá-lo?'],
          options: [['Nueva concesión DHCP', 'Nova concessão DHCP'], ['Retransmisión de TCP', 'Retransmissão do TCP'], ['Nueva consulta al servidor DNS', 'Nova consulta ao servidor DNS']], answer: 1,
          feedback: ['TCP utiliza secuencias y confirmaciones para detectar pérdidas y retransmitir datos.', 'TCP usa sequências e confirmações para detectar perdas e retransmitir dados.'], optionWhy: [["DHCP asigna configuración; no recupera segmentos perdidos.", "O DHCP atribui configuração; não recupera segmentos perdidos.", "DHCP assigns configuration; it does not recover lost segments."], ["TCP detecta la pérdida por secuencias y retransmite el segmento.", "O TCP detecta a perda por sequências e retransmite o segmento.", "TCP detects loss via sequence numbers and retransmits."], ["DNS resuelve nombres; no participa en la fiabilidad de TCP.", "O DNS resolve nomes; não participa da confiabilidade do TCP.", "DNS resolves names; it plays no part in TCP reliability."]] }
      ]
    },
    {
      id: 'net-subnet', lab: 'network',
      title: ['Máscara y cálculo de subredes', 'Máscara e cálculo de sub-redes'],
      what: ['El prefijo IPv4 cuenta los bits de red de una dirección de 32 bits. /24 equivale a 255.255.255.0 y deja ocho bits para hosts.', 'O prefixo IPv4 conta os bits de rede de um endereço de 32 bits. /24 equivale a 255.255.255.0 e deixa oito bits para hosts.'],
      why: ['Una máscara incorrecta puede hacer que el equipo intente entregar directamente un paquete que necesita un router.', 'Uma máscara incorreta pode levar o computador a tentar entregar diretamente um pacote que precisa de um roteador.'],
      how: ['Con /26 quedan 6 bits y 2⁶ = 64 direcciones por bloque. Los bloques empiezan en .0, .64, .128 y .192. En estas subredes se reservan la primera para red y la última para difusión.', 'Com /26 sobram 6 bits e 2⁶ = 64 endereços por bloco. Os blocos começam em .0, .64, .128 e .192. Nessas sub-redes o primeiro endereço é de rede e o último é de broadcast.'],
      daily: ['Dos pisos comparten calle, pero para pasar de un edificio a otro sales por la portería.', 'Dois apartamentos ficam na mesma rua, mas para passar de um prédio a outro você sai pela portaria.'],
      job: ['En 192.168.4.70/26 el bloque es .64–.127. Los hosts van de .65 a .126. El gateway .1 queda fuera del bloque.', 'Em 192.168.4.70/26 o bloco é .64–.127. Os hosts vão de .65 a .126. O gateway .1 fica fora do bloco.'],
      steps: [
        ['Resta el prefijo a 32 y calcula 2 elevado a ese resultado.', 'Subtraia o prefixo de 32 e calcule 2 elevado a esse resultado.'],
        ['Para /24 a /30, localiza el múltiplo del tamaño del bloque igual o inferior al último octeto.', 'Para /24 a /30, localize o múltiplo do tamanho do bloco igual ou inferior ao último octeto.'],
        ['Suma el tamaño menos uno para hallar la difusión. Sitúa equipo y gateway entre los extremos.', 'Some o tamanho menos um para achar o broadcast. Localize computador e gateway entre os extremos.']
      ],
      mistake: ['Decidir que dos IP están en la misma subred solo porque coinciden sus tres primeros octetos.', 'Decidir que dois IPs estão na mesma sub-rede só porque os três primeiros octetos coincidem.'],
      practice: ['Calcula el rango del /24 mostrado. Comprueba si el gateway pertenece al rango y si además responde.', 'Calcule a faixa do /24 exibido. Confira se o gateway pertence à faixa e se também responde.'],
      quiz: [
        { q: ['¿Qué host comparte subred con 10.0.0.131/26?', 'Qual host está na mesma sub-rede de 10.0.0.131/26?'],
          options: [['10.0.0.128', '10.0.0.128'], ['10.0.0.200', '10.0.0.200'], ['10.0.0.150', '10.0.0.150']], answer: 2,
          feedback: ['El bloque .128–.191 admite hosts .129–.190. .128 identifica la red.', 'O bloco .128–.191 admite hosts .129–.190. .128 identifica a rede.'], optionWhy: [["10.0.0.128 es la dirección de red del bloque /26, no un host.", "10.0.0.128 é o endereço de rede do bloco /26, não um host.", "10.0.0.128 is the /26 network address, not a host."], ["10.0.0.200 cae en el bloque siguiente (.192–.255).", "10.0.0.200 cai no bloco seguinte (.192–.255).", "10.0.0.200 falls in the next block (.192–.255)."], ["El bloque es .128–.191 y .150 es un host válido dentro.", "O bloco é .128–.191 e .150 é um host válido dentro dele.", "The block is .128–.191 and .150 is a valid host inside it."]] },
        { q: ['¿Cuántos hosts útiles tiene una subred IPv4 convencional /27?', 'Quantos hosts utilizáveis há em uma sub-rede IPv4 convencional /27?'],
          options: [['30', '30'], ['32', '32'], ['62', '62']], answer: 0,
          feedback: ['32 − 27 = 5 bits. De las 32 direcciones, reserva red y difusión.', '32 − 27 = 5 bits. Dos 32 endereços, reserve rede e broadcast.'], optionWhy: [["Un /27 tiene 32 direcciones menos red y difusión: 30 hosts.", "Um /27 tem 32 endereços menos rede e difusão: 30 hosts.", "A /27 has 32 addresses minus network and broadcast: 30 hosts."], ["32 es el total de direcciones, sin descontar red y difusión.", "32 é o total de endereços, sem descontar rede e difusão.", "32 is the address total, before removing network/broadcast."], ["62 hosts corresponden a un /26, no a un /27.", "62 hosts correspondem a um /26, não a um /27.", "62 hosts belong to a /26, not a /27."]] }
      ]
    },
    {
      id: 'net-dhcp', lab: 'windows',
      title: ['DHCP, DORA y APIPA', 'DHCP, DORA e APIPA'],
      what: ['DHCP asigna una configuración de red por un tiempo de concesión. APIPA es una dirección local que Windows puede elegir si falta una concesión IPv4 útil.', 'O DHCP atribui uma configuração de rede por um período de concessão. APIPA é um endereço local que o Windows pode escolher na falta de uma concessão IPv4 válida.'],
      why: ['Evita configurar cada estación a mano y ayuda a reconocer un fallo de asignación antes de investigar nombres.', 'Evita configurar cada estação à mão e ajuda a reconhecer uma falha de atribuição antes de investigar nomes.'],
      how: ['En una asignación inicial, el cliente busca servidores (Discover), recibe una oferta (Offer), solicita una (Request) y recibe confirmación (ACK). Una renovación puede empezar directamente con Request.', 'Na atribuição inicial, o cliente procura servidores (Discover), recebe uma oferta (Offer), solicita uma delas (Request) e recebe confirmação (ACK). Uma renovação pode começar diretamente com Request.'],
      daily: ['En un hotel recibes una habitación por un período y puedes pedir una prórroga antes de salir.', 'Em um hotel você recebe um quarto por um período e pode pedir prorrogação antes de sair.'],
      job: ['Una estación con DHCP activo muestra 169.254.137.42 sin gateway. Revisa el enlace y si otros equipos recibieron concesión.', 'Uma estação com DHCP ativo mostra 169.254.137.42 sem gateway. Verifique a conexão e se outros computadores receberam concessão.'],
      steps: [
        ['Ejecuta ipconfig /all y confirma que DHCP está activo en el adaptador correcto.', 'Execute ipconfig /all e confirme se o DHCP está ativo no adaptador correto.'],
        ['Si el enlace funciona y falta concesión, prueba ipconfig /renew en el caso simulado.', 'Se o enlace funciona e falta concessão, teste ipconfig /renew no caso simulado.'],
        ['Compara IP, máscara, gateway y DNS. Prueba el gateway, el nombre y el destino.', 'Compare IP, máscara, gateway e DNS. Teste o gateway, o nome e o destino.']
      ],
      mistake: ['Usar /release en una sesión remota puede cortar tu propio acceso. Una IP 169.254 por sí sola tampoco identifica al responsable.', 'Usar /release em uma sessão remota pode derrubar seu próprio acesso. Um IP 169.254 sozinho também não identifica a causa.'],
      practice: ['Determina si falta una concesión. Renueva solo si corresponde y registra las pruebas posteriores al cambio.', 'Determine se falta uma concessão. Renove apenas se necessário e registre os testes posteriores à mudança.'],
      quiz: [
        { q: ['Un portátil nuevo recibe Offer de dos servidores. ¿Qué mensaje envía el cliente para elegir una?', 'Um notebook novo recebe Offer de dois servidores. Que mensagem o cliente envia para escolher uma?'],
          options: [['ACK', 'ACK'], ['Request', 'Request'], ['Discover', 'Discover']], answer: 1,
          feedback: ['El cliente solicita la oferta elegida mediante Request. El servidor puede confirmarla con ACK.', 'O cliente solicita a oferta escolhida com Request. O servidor pode confirmá-la com ACK.'], optionWhy: [["ACK lo envía el servidor al final, no el cliente al elegir.", "O ACK é enviado pelo servidor no fim, não pelo cliente.", "ACK is sent by the server at the end, not by the client."], ["Con Request el cliente elige una de las ofertas recibidas.", "Com Request o cliente escolhe uma das ofertas recebidas.", "With Request the client picks one of the offers received."], ["Discover ya ocurrió: fue el mensaje que buscó servidores.", "Discover já ocorreu: foi a mensagem que procurou servidores.", "Discover already happened: it was the server-seeking message."]] },
        { q: ['169.254.7.9 sin gateway, DHCP activo. ¿Qué hipótesis explica mejor el conjunto?', '169.254.7.9 sem gateway, DHCP ativo. Qual hipótese explica melhor o conjunto?'],
          options: [['Caché DNS con datos antiguos', 'Cache DNS com dados antigos'], ['Servidor web interno detenido', 'Servidor web interno parado'], ['Falta de concesión utilizable', 'Falta de concessão utilizável']], answer: 2,
          feedback: ['El patrón sugiere autoconfiguración local. Verifica enlace y alcance antes de atribuirlo al servidor.', 'O padrão sugere autoconfiguração local. Confira o enlace e a abrangência antes de atribuir a falha ao servidor.'], optionWhy: [["Una caché DNS antigua no produce una IP 169.254.", "Um cache DNS antigo não produz um IP 169.254.", "A stale DNS cache does not produce a 169.254 address."], ["Un servidor web detenido no cambia la IP del equipo.", "Um servidor web parado não muda o IP do computador.", "A stopped web server does not change the computer's IP."], ["169.254 sin gateway es autoconfiguración: falta concesión útil.", "169.254 sem gateway é autoconfiguração: falta concessão útil.", "169.254 with no gateway is autoconfiguration: no usable lease."]] }
      ]
    },
    {
      id: 'net-dns', lab: 'network',
      title: ['Resolución DNS y caché', 'Resolução DNS e cache'],
      what: ['DNS asocia nombres con registros. Un registro A indica una IPv4 y uno AAAA indica una IPv6.', 'O DNS associa nomes a registros. Um registro A indica um IPv4 e um AAAA indica um IPv6.'],
      why: ['Acceder a servicios por nombre permite cambiar sus direcciones y mantener una referencia estable para el usuario.', 'Acessar serviços pelo nome permite mudar os endereços e manter uma referência estável para o usuário.'],
      how: ['El equipo puede reutilizar una respuesta en caché durante su TTL. Si hace falta, pregunta a un resolvedor que consulta su caché o busca la respuesta en servidores DNS.', 'O computador pode reutilizar uma resposta em cache durante o TTL. Se necessário, consulta um resolvedor que verifica seu cache ou busca a resposta em servidores DNS.'],
      daily: ['Puedes tener un número antiguo en tu agenda aunque el directorio ya tenga el nuevo.', 'Você pode ter um número antigo na agenda mesmo que o diretório já tenha o novo.'],
      job: ['Una IP de referencia responde y la consulta del portal expira. Comprueba el servidor configurado y el acceso a la red interna.', 'Um IP de referência responde e a consulta do portal expira. Confira o servidor configurado e o acesso à rede interna.'],
      steps: [
        ['Anota el nombre exacto, el DNS configurado y el resultado por IP.', 'Registre o nome exato, o DNS configurado e o resultado por IP.'],
        ['Consulta el nombre con nslookup. Distingue NXDOMAIN, que indica nombre inexistente en esa vista, de un tiempo de espera agotado.', 'Consulte o nome com nslookup. Distinga NXDOMAIN, que indica nome inexistente nessa visão, de um tempo limite excedido.'],
        ['Restablece el perfil corporativo si difiere. Repite la consulta y prueba el servicio por nombre.', 'Restaure o perfil corporativo se houver divergência. Repita a consulta e teste o serviço pelo nome.']
      ],
      mistake: ['Cambiar a DNS público puede impedir resolver nombres internos.', 'Mudar para DNS público pode impedir a resolução de nomes internos.'],
      practice: ['Contrasta la prueba por IP y la consulta del nombre antes de cambiar la configuración. Verifica ambas después.', 'Compare o teste por IP e a consulta do nome antes de alterar a configuração. Verifique ambos depois.'],
      quiz: [
        { q: ['El DNS devuelve NXDOMAIN para un portal y resuelve otros. ¿Qué compruebas?', 'O DNS retorna NXDOMAIN para um portal e resolve outros. O que verificar?'],
          options: [['Ortografía y registro del portal', 'Grafia e registro do portal'], ['Estado del cable de red local', 'Estado do cabo de rede local'], ['Carga de CPU del equipo cliente', 'Carga de CPU do computador cliente']], answer: 0,
          feedback: ['El servidor respondió. Confirma que el nombre y la vista DNS de la red sean correctos.', 'O servidor respondeu. Confirme se o nome e a visão DNS da rede estão corretos.'], optionWhy: [["NXDOMAIN es respuesta del servidor: revisa nombre y registro.", "NXDOMAIN é resposta do servidor: confira nome e registro.", "NXDOMAIN is a server answer: check the name and record."], ["El cable funciona si otros nombres resuelven por la misma red.", "O cabo funciona se outros nomes resolvem pela mesma rede.", "The cable works if other names resolve over the same network."], ["La carga de CPU no hace que un solo nombre dé NXDOMAIN.", "A carga de CPU não faz um único nome dar NXDOMAIN.", "CPU load does not make a single name return NXDOMAIN."]] },
        { q: ['Tras mover un servicio, algunas estaciones conservan la IP anterior. ¿Qué dato importa?', 'Após mover um serviço, algumas estações mantêm o IP anterior. Qual dado importa?'],
          options: [['PID del proceso del navegador', 'PID do processo do navegador'], ['TTL de la respuesta almacenada', 'TTL da resposta armazenada'], ['Prefijo de red de la impresora', 'Prefixo de rede da impressora']], answer: 1,
          feedback: ['El TTL limita la vigencia de la respuesta en caché. Compara la respuesta local con la del DNS autorizado.', 'O TTL limita a validade da resposta em cache. Compare a resposta local com a do DNS autorizado.'], optionWhy: [["El PID identifica el proceso; no guarda respuestas DNS.", "O PID identifica o processo; não guarda respostas DNS.", "The PID identifies the process; it stores no DNS answers."], ["El TTL marca cuánto vive la respuesta anterior en caché.", "O TTL marca quanto vive a resposta anterior em cache.", "The TTL sets how long the old answer lives in cache."], ["El prefijo de la impresora no interviene en resolver el servicio.", "O prefixo da impressora não intervém na resolução do serviço.", "The printer's prefix plays no part in resolving the service."]] }
      ]
    },
    {
      id: 'net-wifi', lab: 'network',
      title: ['Wi-Fi y alcance del fallo', 'Wi-Fi e abrangência da falha'],
      what: ['Wi-Fi conecta el dispositivo por radio con un punto de acceso. El SSID identifica la red anunciada.', 'O Wi-Fi conecta o dispositivo por rádio a um ponto de acesso. O SSID identifica a rede anunciada.'],
      why: ['Ver barras de señal solo confirma que se detecta la red. Todavía hay que comprobar acceso, dirección y salida.', 'Ver barras de sinal só confirma que a rede foi detectada. Ainda é preciso verificar acesso, endereço e saída.'],
      how: ['El dispositivo se asocia al punto de acceso y completa la autenticación requerida. Después necesita configuración IP y una ruta. Interferencia y distancia pueden aumentar las retransmisiones.', 'O dispositivo se associa ao ponto de acesso e conclui a autenticação exigida. Depois precisa de configuração IP e rota. Interferência e distância podem aumentar as retransmissões.'],
      daily: ['Oír una conversación desde lejos no garantiza que te escuchen al responder.', 'Ouvir uma conversa de longe não garante que ouçam sua resposta.'],
      job: ['En una sala de reuniones se cortan las llamadas. Junto al punto de acceso las mismas personas trabajan bien.', 'Em uma sala de reuniões as chamadas caem. Perto do ponto de acesso as mesmas pessoas trabalham bem.'],
      steps: [
        ['Confirma el SSID aprobado, ubicación y personas afectadas.', 'Confirme o SSID aprovado, o local e as pessoas afetadas.'],
        ['Compara señal y estabilidad en otra ubicación. Revisa IP y gateway.', 'Compare sinal e estabilidade em outro local. Confira IP e gateway.'],
        ['Prueba el destino y entrega a redes los lugares y horarios de las pérdidas repetidas.', 'Teste o destino e encaminhe à equipe de redes os locais e horários das perdas repetidas.']
      ],
      mistake: ['Confundir la red de invitados con la corporativa porque ambas ofrecen internet.', 'Confundir a rede de visitantes com a corporativa porque ambas oferecem internet.'],
      practice: ['Supón que ya confirmaste el SSID. En el panel simulado comprueba el tramo IP y explica qué datos de radio aún faltan.', 'Suponha que você já confirmou o SSID. No painel simulado confira a etapa IP e explique quais dados de rádio ainda faltam.'],
      quiz: [
        { q: ['Varios equipos fallan solo en una sala. ¿Qué comparación aporta más?', 'Vários computadores falham só em uma sala. Qual comparação ajuda mais?'],
          options: [['Cambiar las contraseñas Wi-Fi', 'Trocar as senhas do Wi-Fi'], ['Renovar las licencias de red', 'Renovar as licenças de rede'], ['Mismo equipo y SSID en otra sala', 'Mesmo computador e SSID em outra sala']], answer: 2,
          feedback: ['Mantener equipo y red permite evaluar el efecto de la ubicación.', 'Manter computador e rede permite avaliar o efeito do local.'], optionWhy: [["Cambiar contraseñas afecta a todos y no aísla la sala.", "Trocar senhas afeta todos e não isola a sala.", "Changing passwords affects everyone and does not isolate the room."], ["Las licencias no explican un fallo limitado a una sala.", "Licenças não explicam uma falha limitada a uma sala.", "Licenses do not explain a fault limited to one room."], ["Mismo equipo y SSID en otra sala aísla el efecto del lugar.", "Mesmo computador e SSID em outra sala isola o efeito do local.", "Same device and SSID in another room isolates the location."]] },
        { q: ['El SSID de invitados permite navegar pero bloquea la intranet. ¿Qué confirmar?', 'O SSID de visitantes permite navegar, mas bloqueia a intranet. O que confirmar?'],
          options: [['Red autorizada para el recurso', 'Rede autorizada para o recurso'], ['Tiempo de CPU del portátil', 'Tempo de CPU do notebook'], ['Espacio libre en el disco', 'Espaço livre no disco']], answer: 0,
          feedback: ['Una red de invitados puede tener acceso restringido por diseño. Sigue la política de conexión.', 'Uma rede de visitantes pode ter acesso restrito por projeto. Siga a política de conexão.'], optionWhy: [["La red de invitados puede bloquear la intranet por diseño.", "A rede de convidados pode bloquear a intranet por desenho.", "The guest network may block the intranet by design."], ["La CPU no decide qué redes alcanza el equipo.", "A CPU não decide quais redes o computador alcança.", "CPU does not decide which networks the device can reach."], ["El espacio en disco no filtra el acceso a la intranet.", "O espaço em disco não filtra o acesso à intranet.", "Disk space does not filter intranet access."]] }
      ]
    },
    {
      id: 'net-vpn', lab: 'windows',
      title: ['VPN y servicios internos', 'VPN e serviços internos'],
      what: ['Una VPN de acceso remoto crea un túnel protegido entre un equipo y la red de la organización.', 'Uma VPN de acesso remoto cria um túnel protegido entre um computador e a rede da organização.'],
      why: ['Permite usar servicios internos desde casa según las rutas y permisos asignados.', 'Permite usar serviços internos de casa conforme as rotas e permissões atribuídas.'],
      how: ['Tras autenticar al usuario y al dispositivo, el cliente instala rutas y puede ajustar el DNS. En un túnel dividido, solo determinados destinos pasan por la VPN.', 'Após autenticar usuário e dispositivo, o cliente instala rotas e pode ajustar o DNS. Em um túnel dividido, só certos destinos passam pela VPN.'],
      daily: ['Tener acceso al edificio por un pasillo reservado no concede acceso a cada despacho.', 'Ter acesso ao prédio por um corredor reservado não dá acesso a cada sala.'],
      job: ['Desde casa, tiendas en línea abren y el portal interno falla. El usuario acaba de cambiar de Wi-Fi.', 'Em casa, lojas virtuais abrem e o portal interno falha. O usuário acabou de mudar de Wi-Fi.'],
      steps: [
        ['Verifica conexión básica y estado del cliente autorizado.', 'Confira a conexão básica e o estado do cliente autorizado.'],
        ['Pide al usuario conectar la VPN y completar su propia autenticación.', 'Peça ao usuário que conecte a VPN e conclua a própria autenticação.'],
        ['Compara DNS y acceso al recurso. Si persiste, registra el error y la hora para redes.', 'Compare DNS e acesso ao recurso. Se persistir, registre o erro e o horário para a equipe de redes.']
      ],
      mistake: ['Tratar toda denegación de acceso tras conectar la VPN como un corte de internet.', 'Tratar toda negativa de acesso após conectar a VPN como uma queda de internet.'],
      practice: ['Usa el terminal para comprobar los requisitos de conectividad y DNS. Explica qué faltaría comprobar en el cliente VPN real.', 'Use o terminal para verificar os requisitos de conectividade e DNS. Explique o que faltaria verificar no cliente VPN real.'],
      quiz: [
        { q: ['Una persona navega pero olvidó abrir la VPN exigida para el ERP. ¿Qué sigue?', 'Uma pessoa navega, mas esqueceu de abrir a VPN exigida para o ERP. Qual o próximo passo?'],
          options: [['Cambiar al DNS público externo', 'Trocar para o DNS público externo'], ['Conectar la VPN y repetir el acceso', 'Conectar a VPN e repetir o acesso'], ['Cambiar la contraseña del ERP', 'Trocar a senha do ERP']], answer: 1,
          feedback: ['El acceso público puede funcionar fuera del túnel. Prueba la ruta exigida para el ERP.', 'O acesso público pode funcionar fora do túnel. Teste a rota exigida para o ERP.'], optionWhy: [["Un DNS público no sustituye el túnel exigido para el ERP.", "Um DNS público não substitui o túnel exigido para o ERP.", "Public DNS does not replace the tunnel required for the ERP."], ["Sin VPN no hay ruta interna: conéctala y repite el acceso.", "Sem VPN não há rota interna: conecte e repita o acesso.", "Without VPN there is no internal route: connect and retry."], ["La contraseña no es el fallo si ni siquiera hay ruta al ERP.", "A senha não é a falha se nem há rota até o ERP.", "The password is not the fault if there is no route to the ERP."]] },
        { q: ['La intranet abre, pero un informe indica acceso denegado. ¿Qué investigar?', 'A intranet abre, mas um relatório indica acesso negado. O que investigar?'],
          options: [['Canal Wi-Fi del punto de acceso', 'Canal Wi-Fi do ponto de acesso'], ['Estado de la concesión DHCP', 'Estado da concessão DHCP'], ['Permisos de la cuenta al informe', 'Permissões da conta ao relatório']], answer: 2,
          feedback: ['Ya hubo respuesta del servicio. Confirma la cuenta y la autorización del recurso.', 'Já houve resposta do serviço. Confirme a conta e a autorização do recurso.'], optionWhy: [["La intranet abre: el canal Wi-Fi no deniega un informe.", "A intranet abre: o canal Wi-Fi não nega um relatório.", "The intranet loads: the Wi-Fi channel does not deny a report."], ["Con intranet abierta, DHCP ya entregó configuración útil.", "Com a intranet aberta, o DHCP já entregou configuração útil.", "With the intranet loading, DHCP already gave usable config."], ["Acceso denegado del servicio apunta a permisos de la cuenta.", "Acesso negado do serviço aponta para permissões da conta.", "A service-level access denial points to account permissions."]] }
      ]
    }
  ]
});

Course.push({
  id: 'corp', start: 30, end: 40,
  title: ['Soporte corporativo', 'Suporte corporativo'],
  lessons: [
    {
      id: 'corp-ad', lab: 'ad',
      title: ['Active Directory y bloqueo de cuenta', 'Active Directory e bloqueio de conta'],
      what: ['Active Directory Domain Services (AD DS) organiza cuentas, grupos y equipos de un dominio de Windows.', 'O Active Directory Domain Services (AD DS) organiza contas, grupos e computadores de um domínio Windows.'],
      why: ['Permite aplicar políticas comunes y delegar operaciones de soporte sin entregar control total del dominio.', 'Permite aplicar políticas comuns e delegar operações de suporte sem conceder controle total do domínio.'],
      how: ['Los controladores de dominio mantienen copias del directorio. Una política puede bloquear temporalmente una cuenta tras intentos fallidos. Una cuenta deshabilitada requiere otra autorización.', 'Os controladores de domínio mantêm cópias do diretório. Uma política pode bloquear temporariamente uma conta após tentativas sem sucesso. Uma conta desabilitada exige outra autorização.'],
      daily: ['La recepción suspende una credencial después de varios intentos erróneos. Solo personal autorizado puede reactivarla.', 'A recepção suspende um crachá após várias tentativas incorretas. Só a equipe autorizada pode reativá-lo.'],
      job: ['Un equipo mantiene credenciales antiguas tras un cambio de contraseña. El usuario vuelve a quedar bloqueado minutos después de entrar.', 'Um computador mantém credenciais antigas após uma troca de senha. O usuário volta a ficar bloqueado minutos depois de entrar.'],
      steps: [
        ['Valida la identidad por el procedimiento oficial y confirma cuenta y dominio.', 'Valide a identidade pelo procedimento oficial e confirme conta e domínio.'],
        ['Distingue bloqueo, deshabilitación y falta de permiso. Actúa dentro de la delegación de N1.', 'Diferencie bloqueio, desabilitação e falta de permissão. Aja dentro da delegação do N1.'],
        ['Pide una prueba de inicio de sesión. Si se repite el bloqueo, registra horarios y escala.', 'Peça um teste de login. Se o bloqueio se repetir, registre horários e escalone.']
      ],
      mistake: ['Desbloquear repetidamente sin investigar la recurrencia ni informar un patrón inusual.', 'Desbloquear repetidamente sem investigar a recorrência nem informar um padrão incomum.'],
      practice: ['Valida la identidad, identifica el estado de la cuenta y comprueba el acceso tras la acción autorizada.', 'Valide a identidade, identifique o estado da conta e confira o acesso após a ação autorizada.'],
      quiz: [
        { q: ['Una cuenta figura deshabilitada y N1 solo puede desbloquear. ¿Qué haces?', 'Uma conta consta como desabilitada e o N1 só pode desbloquear. Como agir?'],
          options: [['Pedir revisión al equipo autorizado', 'Pedir revisão à equipe autorizada'], ['Repetir el desbloqueo de cuenta', 'Repetir o desbloqueio da conta'], ['Cambiar la cuenta de grupo', 'Trocar a conta de grupo']], answer: 0,
          feedback: ['La habilitación es una operación distinta y exige la aprobación correspondiente.', 'A habilitação é uma operação diferente e exige a aprovação correspondente.'], optionWhy: [["Deshabilitada no es bloqueada: N1 no puede habilitarla.", "Desabilitada não é bloqueada: o N1 não pode habilitá-la.", "Disabled is not locked: N1 cannot enable the account."], ["Repetir desbloqueos no habilita una cuenta deshabilitada.", "Repetir desbloqueios não habilita uma conta desabilitada.", "Repeating unlocks does not enable a disabled account."], ["Cambiar de grupo no reactiva la cuenta ni está autorizado.", "Trocar de grupo não reativa a conta nem está autorizado.", "Changing groups neither reactivates the account nor is allowed."]] },
        { q: ['La cuenta vuelve a bloquearse en cinco minutos. ¿Qué incluir al escalar?', 'A conta volta a bloquear em cinco minutos. O que incluir ao escalonar?'],
          options: [['Solo el nombre del área afectada', 'Só o nome do setor afetado'], ['Horarios, recurrencia y equipos', 'Horários, recorrência e computadores'], ['Contraseña anterior del usuario', 'Senha anterior do usuário']], answer: 1,
          feedback: ['El patrón temporal ayuda a correlacionar eventos sin recoger secretos.', 'O padrão temporal ajuda a correlacionar eventos sem coletar segredos.'], optionWhy: [["El área no permite correlacionar de dónde vienen los bloqueos.", "O setor não permite correlacionar de onde vêm os bloqueios.", "The department does not help correlate where lockouts come from."], ["Horarios, recurrencia y equipos permiten rastrear el origen.", "Horários, recorrência e computadores permitem rastrear a origem.", "Times, recurrence and devices let the source be traced."], ["La contraseña anterior es un secreto: nunca se recoge.", "A senha anterior é um segredo: nunca deve ser coletada.", "The previous password is a secret: never collect it."]] }
      ]
    },
    {
      id: 'corp-mfa', lab: 'ad',
      title: ['MFA y verificación de identidad', 'MFA e verificação de identidade'],
      what: ['La autenticación multifactor (MFA) combina factores distintos, como algo que sabes y algo que posees.', 'A autenticação multifator (MFA) combina fatores diferentes, como algo que você sabe e algo que possui.'],
      why: ['Reduce la dependencia de una contraseña y protege los cambios de acceso de alto impacto.', 'Reduz a dependência de uma senha e protege mudanças de acesso de alto impacto.'],
      how: ['El proveedor de identidad solicita una prueba adicional según la política. El titular confirma su propio acceso en el canal registrado y el sistema emite una sesión.', 'O provedor de identidade solicita uma prova adicional conforme a política. O titular confirma o próprio acesso no canal cadastrado e o sistema emite uma sessão.'],
      daily: ['Para retirar un pedido muestras el documento y presentas el comprobante que recibiste.', 'Para retirar um pedido você mostra o documento e apresenta o comprovante recebido.'],
      job: ['Una persona cambió de teléfono y no puede confirmar el acceso. N1 aplica el proceso oficial de recuperación de identidad.', 'Uma pessoa trocou de celular e não consegue confirmar o acesso. O N1 aplica o processo oficial de recuperação de identidade.'],
      steps: [
        ['Aclara si la solicitud fue iniciada por el usuario.', 'Verifique se a solicitação partiu do usuário.'],
        ['Si es inesperada, pide rechazarla y reportarla. Si perdió el método, valida su identidad por el canal alternativo aprobado.', 'Se for inesperada, peça para recusar e reportar. Se perdeu o método, valide a identidade pelo canal alternativo aprovado.'],
        ['Deriva el nuevo registro al equipo autorizado y pide al titular probar el acceso.', 'Encaminhe o novo cadastro à equipe autorizada e peça ao titular que teste o acesso.']
      ],
      mistake: ['Pedir un código de un solo uso o una contraseña por chat.', 'Pedir um código de uso único ou uma senha pelo chat.'],
      practice: ['En el caso de cuenta, elige un método de validación que mantenga los secretos bajo control del usuario.', 'No caso de conta, escolha um método de validação que mantenha os segredos sob controle do usuário.'],
      quiz: [
        { q: ['Una persona recibe una solicitud MFA sin iniciar sesión. ¿Qué orientar?', 'Uma pessoa recebe uma solicitação MFA sem fazer login. Qual orientação dar?'],
          options: [['Aprobar y comprobarlo después', 'Aprovar e conferir depois'], ['Enviar el código a soporte N1', 'Enviar o código ao suporte N1'], ['Rechazar e informar por canal oficial', 'Rejeitar e informar pelo canal oficial']], answer: 2,
          feedback: ['Una solicitud inesperada requiere atención. Registra la hora y avisa según el procedimiento.', 'Uma solicitação inesperada exige atenção. Registre o horário e avise conforme o procedimento.'], optionWhy: [["Aprobar sin iniciar sesión puede dejar entrar a un atacante.", "Aprovar sem ter iniciado sessão pode deixar um atacante entrar.", "Approving without signing in may let an attacker in."], ["El código nunca se envía a soporte ni a nadie.", "O código nunca é enviado ao suporte nem a ninguém.", "The code is never sent to support or anyone else."], ["Rechazar e informar por el canal oficial protege la cuenta.", "Rejeitar e informar pelo canal oficial protege a conta.", "Rejecting and reporting via the official channel protects it."]] },
        { q: ['¿Qué combinación reúne factores diferentes?', 'Qual combinação reúne fatores diferentes?'],
          options: [['Contraseña y dispositivo registrado', 'Senha e dispositivo cadastrado'], ['Dos contraseñas diferentes', 'Duas senhas diferentes'], ['PIN y pregunta secreta personal', 'PIN e pergunta secreta pessoal']], answer: 0,
          feedback: ['Conocimiento y posesión pertenecen a categorías distintas. Dos respuestas memorizadas son conocimiento.', 'Conhecimento e posse pertencem a categorias distintas. Duas respostas memorizadas são conhecimento.'], optionWhy: [["Contraseña (saber) y dispositivo (poseer) son factores distintos.", "Senha (saber) e dispositivo (possuir) são fatores distintos.", "Password (know) and device (have) are different factors."], ["Dos contraseñas son el mismo factor: conocimiento.", "Duas senhas são o mesmo fator: conhecimento.", "Two passwords are the same factor: knowledge."], ["PIN y pregunta secreta también son solo conocimiento.", "PIN e pergunta secreta também são só conhecimento.", "PIN and secret question are also knowledge only."]] }
      ]
    },
    {
      id: 'corp-m365', lab: 'mail',
      title: ['Microsoft 365 y licencias', 'Microsoft 365 e licenças'],
      what: ['Microsoft 365 reúne servicios de trabajo. La organización administra identidades, licencias y acceso a los servicios contratados.', 'O Microsoft 365 reúne serviços de trabalho. A organização gerencia identidades, licenças e acesso aos serviços contratados.'],
      why: ['Antes de reinstalar una aplicación conviene separar cuenta incorrecta, servicio sin asignar e incidencia general.', 'Antes de reinstalar um aplicativo, vale distinguir conta incorreta, serviço não atribuído e incidente geral.'],
      how: ['Al autenticarse, la cuenta se identifica en la organización correspondiente. El acceso depende también del plan, del aprovisionamiento del recurso y de sus permisos.', 'Ao entrar, a conta é identificada na organização correspondente. O acesso depende também do plano, do provisionamento do recurso e das permissões.'],
      daily: ['La tarjeta del gimnasio te identifica. El plan contratado determina las clases disponibles.', 'O cartão da academia identifica você. O plano contratado determina as aulas disponíveis.'],
      job: ['Una persona recién contratada entra en el portal, pero aún no dispone de buzón de correo.', 'Uma pessoa recém-contratada entra no portal, mas ainda não dispõe de caixa de correio.'],
      steps: [
        ['Confirma cuenta laboral y organización. Pregunta si el servicio funcionaba antes.', 'Confirme a conta de trabalho e a organização. Pergunte se o serviço funcionava antes.'],
        ['Compara acceso web y aplicación. Determina si hay más personas afectadas.', 'Compare acesso pela Web e pelo aplicativo. Determine se há mais pessoas afetadas.'],
        ['Solicita al administrador comprobar estado del servicio, licencia y recurso si el fallo persiste.', 'Peça ao administrador que confira a integridade do serviço, a licença e o recurso se a falha persistir.']
      ],
      mistake: ['Asignar licencias nuevas ante cualquier error sin confirmar el plan autorizado.', 'Atribuir licenças novas diante de qualquer erro sem confirmar o plano autorizado.'],
      practice: ['Contrasta el buzón web y el cliente local. Decide qué evidencia justificaría consultar al administrador.', 'Compare a caixa de correio na Web e o cliente local. Decida que evidência justificaria consultar o administrador.'],
      quiz: [
        { q: ['La persona nueva nunca tuvo buzón y falla también en la web. ¿Qué confirmar?', 'A pessoa nova nunca teve caixa de correio e também falha na Web. O que confirmar?'],
          options: [['Solo la caché del cliente local', 'Só o cache do cliente local'], ['Licencia y creación del buzón', 'Licença e criação da caixa de correio'], ['Permisos de la carpeta compartida', 'Permissões da pasta compartilhada']], answer: 1,
          feedback: ['La autenticación puede funcionar aunque el recurso aún no esté disponible.', 'A autenticação pode funcionar mesmo que o recurso ainda não esteja disponível.'], optionWhy: [["Falla también en la web: no es solo la caché local.", "Falha também na web: não é só o cache local.", "It fails on the web too: not just the local cache."], ["Sin buzón creado ni licencia, el correo no puede funcionar.", "Sem caixa criada nem licença, o e-mail não pode funcionar.", "With no mailbox or license, mail cannot work at all."], ["Permisos de carpeta no crean un buzón inexistente.", "Permissões de pasta não criam uma caixa inexistente.", "Folder permissions do not create a nonexistent mailbox."]] },
        { q: ['Varias sucursales pierden correo web a la misma hora. ¿Qué priorizar?', 'Várias filiais perdem acesso ao webmail no mesmo horário. O que priorizar?'],
          options: [['Recrear el perfil de Outlook', 'Recriar o perfil do Outlook'], ['Sustituir el router de una sede', 'Substituir o roteador de uma sede'], ['Comprobar el servicio compartido', 'Verificar o serviço compartilhado']], answer: 2,
          feedback: ['El alcance sugiere una dependencia común. Correlaciona horarios y avisos del servicio.', 'A abrangência sugere uma dependência comum. Correlacione horários e avisos do serviço.'], optionWhy: [["Recrear un perfil no arregla varias sucursales a la vez.", "Recriar um perfil não resolve várias filiais de uma vez.", "Recreating one profile does not fix several branches at once."], ["Un router local no explica el fallo simultáneo en sedes.", "Um roteador local não explica a falha simultânea nas sedes.", "One local router does not explain simultaneous branch failure."], ["Alcance amplio y simultáneo sugiere el servicio compartido.", "Alcance amplo e simultâneo sugere o serviço compartilhado.", "Wide, simultaneous scope suggests the shared service."]] }
      ]
    },
    {
      id: 'corp-outlook', lab: 'mail',
      title: ['Sincronización de Outlook', 'Sincronização do Outlook'],
      what: ['Outlook es un cliente de correo. La copia local puede mostrar mensajes antiguos mientras el buzón del servidor sigue recibiendo nuevos.', 'O Outlook é um cliente de e-mail. A cópia local pode mostrar mensagens antigas enquanto a caixa no servidor continua recebendo novas.'],
      why: ['Comparar el mismo buzón en dos clientes permite acotar el fallo y proteger borradores pendientes.', 'Comparar a mesma caixa em dois clientes permite delimitar a falha e proteger rascunhos pendentes.'],
      how: ['El cliente sincroniza cambios con el servidor usando una sesión válida. En Outlook clásico, Trabajar sin conexión pausa el intercambio. Una sesión vencida también puede impedirlo.', 'O cliente sincroniza alterações com o servidor usando uma sessão válida. No Outlook clássico, Trabalhar Offline pausa a troca. Uma sessão expirada também pode impedi-la.'],
      daily: ['La copia impresa de una agenda queda desactualizada cuando se modifica la agenda compartida.', 'A cópia impressa de uma agenda fica desatualizada quando a agenda compartilhada muda.'],
      job: ['Un mensaje aparece en la web a las 10 h y la última actualización del escritorio sigue en las 8 h.', 'Uma mensagem aparece na Web às 10h e a última atualização do aplicativo continua às 8h.'],
      steps: [
        ['Compara cuenta, hora del último mensaje y conexión en la web y el escritorio.', 'Compare conta, horário da última mensagem e conexão na Web e no aplicativo.'],
        ['Si indica modo sin conexión, vuelve al modo en línea. Si pide acceso, deja al usuario autenticarse.', 'Se indicar modo offline, volte ao modo online. Se solicitar login, deixe o usuário se autenticar.'],
        ['Sincroniza y confirma envío y recepción de un mensaje de prueba.', 'Sincronize e confirme envio e recebimento de uma mensagem de teste.']
      ],
      mistake: ['Borrar el perfil antes de proteger los elementos solo locales.', 'Apagar o perfil antes de proteger os itens armazenados apenas localmente.'],
      practice: ['Recupera la sincronización, conserva los mensajes y verifica que ambas vistas converjan.', 'Recupere a sincronização, preserve as mensagens e verifique se as duas visualizações coincidem.'],
      quiz: [
        { q: ['La web está al día y Outlook clásico marca Trabajar sin conexión. ¿Qué probar?', 'A Web está atualizada e o Outlook clássico indica Trabalhar Offline. O que testar?'],
          options: [['Volver al modo en línea', 'Voltar ao modo online'], ['Solicitar otra licencia de correo', 'Solicitar outra licença de e-mail'], ['Recrear el buzón del usuario', 'Recriar a caixa do usuário']], answer: 0,
          feedback: ['El modo sin conexión explica por qué el cliente conserva datos antiguos. Vuelve a probar la sincronización.', 'O modo offline explica por que o cliente mantém dados antigos. Teste a sincronização novamente.'], optionWhy: [["Trabajar sin conexión explica los datos antiguos: vuelve en línea.", "Trabalhar offline explica os dados antigos: volte online.", "Working offline explains the stale data: go back online."], ["La web funciona con la misma licencia: no falta licencia.", "A web funciona com a mesma licença: não falta licença.", "The web works with the same license: no license is missing."], ["Recrear el buzón es desproporcionado si la web está al día.", "Recriar a caixa é desproporcional se a web está atualizada.", "Recreating the mailbox is excessive if web is up to date."]] },
        { q: ['Ya desapareció la alerta de sesión. ¿Qué evidencia permite cerrar?', 'O aviso de sessão já sumiu. Qual evidência permite encerrar?'],
          options: [['Se abrió la ventana de Outlook', 'A janela do Outlook abriu'], ['Confirmación de envío y recepción recientes', 'Confirmação de envio e recebimento recentes'], ['Se ve un correo antiguo en la lista', 'Vê-se um e-mail antigo na lista']], answer: 1,
          feedback: ['Una operación nueva comprueba que el cliente volvió a intercambiar datos.', 'Uma operação nova confirma que o cliente voltou a trocar dados.'], optionWhy: [["Abrir la ventana no prueba que sincronice correo nuevo.", "Abrir a janela não prova que sincroniza e-mail novo.", "Opening the window does not prove new mail syncs."], ["Enviar y recibir ahora confirma que volvió el intercambio.", "Enviar e receber agora confirma que a troca voltou.", "Sending and receiving now confirms exchange is back."], ["Un correo antiguo ya estaba; no prueba sincronización actual.", "Um e-mail antigo já estava lá; não prova sincronização atual.", "An old email was already there; it proves no current sync."]] }
      ]
    },
    {
      id: 'corp-remote', lab: 'tickets',
      title: ['Teams y soporte remoto', 'Teams e suporte remoto'],
      what: ['Teams permite llamadas y colaboración. Una herramienta de soporte remoto autorizada permite ver o controlar una sesión con alcance definido.', 'O Teams permite chamadas e colaboração. Uma ferramenta de suporte remoto autorizada permite ver ou controlar uma sessão com escopo definido.'],
      why: ['La asistencia remota facilita revisar ajustes del usuario sin exponer documentos ni pedir credenciales.', 'O suporte remoto facilita revisar configurações do usuário sem expor documentos nem pedir credenciais.'],
      how: ['El micrófono debe estar activo físicamente, permitido por el sistema y seleccionado en Teams. Compartir pantalla y conceder control son permisos distintos.', 'O microfone precisa estar ativo fisicamente, permitido pelo sistema e selecionado no Teams. Compartilhar a tela e conceder controle são permissões diferentes.'],
      daily: ['Mostrar una pantalla a alguien es distinto de prestarle el teclado.', 'Mostrar a tela a alguém é diferente de emprestar o teclado.'],
      job: ['En una reunión oyen a todos menos a Ana. Ana usa unos auriculares nuevos y todavía está seleccionado el micrófono integrado.', 'Em uma reunião todos são ouvidos menos Ana. Ela usa um fone novo e o microfone integrado ainda está selecionado.'],
      steps: [
        ['Explica el objetivo, pide consentimiento y solicita cerrar datos privados antes de compartir.', 'Explique o objetivo, peça consentimento e solicite o fechamento de dados privados antes de compartilhar.'],
        ['Comprueba silencio físico, permisos del sistema y micrófono elegido en Teams.', 'Confira o botão de mudo físico, as permissões do sistema e o microfone selecionado no Teams.'],
        ['Realiza una llamada de prueba con la persona, termina la sesión y registra el resultado.', 'Faça uma chamada de teste com a pessoa, encerre a sessão e registre o resultado.']
      ],
      mistake: ['Tomar el control por defecto cuando basta con orientar por voz.', 'Assumir o controle por padrão quando basta orientar por voz.'],
      practice: ['En el ticket practica la comunicación previa a una intervención. Ensaya en portugués cómo pedir permiso para ver solo la ventana afectada.', 'No chamado pratique a comunicação antes da intervenção. Ensaie como pedir permissão para ver apenas a janela afetada.'],
      quiz: [
        { q: ['El micrófono funciona en la grabadora y Teams usa otro dispositivo. ¿Qué probar?', 'O microfone funciona no gravador e o Teams usa outro dispositivo. O que testar?'],
          options: [['Reinstalar Windows en el equipo', 'Reinstalar o Windows no computador'], ['Cambiar a otra cuenta de Teams', 'Trocar para outra conta do Teams'], ['Elegir el micrófono correcto y probar', 'Escolher o microfone correto e testar']], answer: 2,
          feedback: ['La prueba local confirmó que el micrófono capta sonido. Verifica la entrada concreta de Teams.', 'O teste local confirmou que o microfone capta som. Verifique a entrada específica do Teams.'], optionWhy: [["Reinstalar Windows es desproporcionado si el micrófono capta.", "Reinstalar o Windows é desproporcional se o microfone capta.", "Reinstalling Windows is excessive if the mic captures sound."], ["Cambiar de cuenta no cambia el dispositivo de entrada elegido.", "Trocar de conta não muda o dispositivo de entrada escolhido.", "Switching accounts does not change the chosen input device."], ["La grabadora prueba el micrófono: elige ese en Teams y prueba.", "O gravador prova o microfone: escolha esse no Teams e teste.", "The recorder proves the mic works: select it in Teams, test."]] },
        { q: ['La persona autorizó ver su ventana. Ahora necesitas control. ¿Qué haces?', 'A pessoa autorizou visualizar a janela. Agora você precisa de controle. Como agir?'],
          options: [['Explicar y recabar permiso específico', 'Explicar e obter permissão específica'], ['Asumir que basta el primer permiso dado', 'Presumir que basta a primeira permissão'], ['Pedir la contraseña por el chat', 'Pedir a senha pelo chat']], answer: 0,
          feedback: ['El consentimiento tiene alcance. Solicita la ampliación solo si la política lo permite.', 'O consentimento tem escopo. Solicite a ampliação apenas se a política permitir.'], optionWhy: [["Ver y controlar son alcances distintos: pide permiso específico.", "Ver e controlar são alcances distintos: peça permissão específica.", "Viewing and controlling differ: ask for specific permission."], ["El primer permiso era solo ver; no cubre el control.", "A primeira permissão era só ver; não cobre o controle.", "The first permission was view-only; it does not cover control."], ["Nunca se pide la contraseña del usuario por chat.", "Nunca se pede a senha do usuário pelo chat.", "The user's password is never requested over chat."]] }
      ]
    }
  ]
});
