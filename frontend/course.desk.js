'use strict';

Course.push({
  id: 'desk', start: 40, end: 50,
  title: ['Service Desk profesional', 'Service Desk profissional'],
  lessons: [
    {
      id: 'desk-itil', lab: 'tickets',
      title: ['ITIL y clasificación de tickets', 'ITIL e classificação de chamados'],
      what: ['ITIL reúne prácticas de gestión de servicios. El Service Desk es un punto de contacto para recibir incidentes y solicitudes y mantener informadas a las personas.', 'ITIL reúne práticas de gestão de serviços. O Service Desk é um ponto de contato para receber incidentes e solicitações e manter as pessoas informadas.'],
      why: ['Clasificar bien permite restaurar el trabajo o tramitar un pedido por el flujo adecuado.', 'Classificar corretamente permite restaurar o trabalho ou atender a um pedido pelo fluxo adequado.'],
      how: ['Un incidente interrumpe o degrada un servicio. Una solicitud pide algo previsto en el catálogo. La gestión de problemas investiga causas de uno o varios incidentes.', 'Um incidente interrompe ou degrada um serviço. Uma solicitação pede algo previsto no catálogo. A gestão de problemas investiga causas de um ou mais incidentes.'],
      daily: ['Una tarjeta de transporte deja de funcionar y otra persona quiere comprar la primera. Cada caso sigue un trámite propio.', 'Um cartão de transporte deixa de funcionar e outra pessoa quer comprar o primeiro. Cada caso segue um processo próprio.'],
      job: ['Los cajeros perdieron acceso al sistema de ventas. Otra persona pide un ratón adicional. El primer caso requiere recuperar el servicio.', 'Os caixas perderam acesso ao sistema de vendas. Outra pessoa pede um mouse adicional. O primeiro caso exige restaurar o serviço.'],
      steps: [
        ['Pregunta qué función se esperaba y cuándo funcionó por última vez.', 'Pergunte qual função era esperada e quando funcionou pela última vez.'],
        ['Consulta el catálogo, identifica el servicio afectado y clasifica el ticket.', 'Consulte o catálogo, identifique o serviço afetado e classifique o chamado.'],
        ['Vincula incidencias relacionadas y confirma el número de seguimiento al usuario.', 'Vincule incidentes relacionados e confirme o número do chamado ao usuário.']
      ],
      mistake: ['Esperar la causa raíz antes de registrar una interrupción en curso.', 'Esperar a causa raiz antes de registrar uma interrupção em andamento.'],
      practice: ['Clasifica los dos llamados en pantalla. Conserva la solicitud en cola mientras atiendes la interrupción.', 'Classifique os dois chamados na tela. Mantenha a solicitação na fila enquanto atende à interrupção.'],
      quiz: [
        { q: ['RR. HH. pide por primera vez acceso al sistema para una nueva contratación. ¿Qué tipo corresponde?', 'O RH pede o primeiro acesso de uma pessoa recém-contratada ao sistema. Qual é o tipo?'],
          options: [['Incidente de servicio', 'Incidente de serviço'], ['Solicitud de servicio', 'Solicitação de serviço'], ['Problema recurrente conocido', 'Problema recorrente conhecido']], answer: 1,
          feedback: ['El alta es un pedido previsto. Verifica las aprobaciones del catálogo.', 'O cadastro é um pedido previsto. Confira as aprovações do catálogo.'], optionWhy: [["No hay interrupción: es un alta prevista en catálogo.", "Não há interrupção: é um cadastro previsto em catálogo.", "There is no interruption: it is a catalogued onboarding request."], ["Acceso para una contratación nueva es solicitud de servicio.", "Acesso para uma nova contratação é solicitação de serviço.", "Access for a new hire is a service request."], ["Un problema investiga causas de incidentes repetidos.", "Um problema investiga causas de incidentes repetidos.", "A problem investigates causes of repeated incidents."]] },
        { q: ['La misma falla volvió cuatro veces y ya se restauró el servicio. ¿Dónde investigar la causa?', 'A mesma falha ocorreu quatro vezes e o serviço já foi restaurado. Onde investigar a causa?'],
          options: [['En una solicitud de equipo nuevo', 'Em uma solicitação de equipamento novo'], ['En un pedido de nueva contraseña', 'Em um pedido de nova senha'], ['En un registro de problema vinculado', 'Em um registro de problema vinculado']], answer: 2,
          feedback: ['Relacionar los incidentes permite investigar patrones y prevenir nuevas interrupciones.', 'Relacionar os incidentes permite investigar padrões e prevenir novas interrupções.'], optionWhy: [["Una solicitud de equipo no investiga la causa raíz.", "Uma solicitação de equipamento não investiga a causa raiz.", "An equipment request does not investigate the root cause."], ["Un pedido de contraseña tampoco analiza la recurrencia.", "Um pedido de senha também não analisa a recorrência.", "A password request does not analyze recurrence either."], ["El problema vinculado reúne los incidentes y busca la causa.", "O problema vinculado reúne os incidentes e busca a causa.", "The linked problem groups incidents and seeks the cause."]] }
      ]
    },
    {
      id: 'desk-sla', lab: 'tickets',
      title: ['Impacto, urgencia y SLA', 'Impacto, urgência e SLA'],
      what: ['Impacto mide el efecto sobre el negocio. Urgencia indica cuánto puede esperar la atención. El SLA acuerda objetivos de servicio medibles.', 'Impacto mede o efeito no negócio. Urgência indica quanto o atendimento pode esperar. O SLA estabelece metas mensuráveis de serviço.'],
      why: ['Una matriz común ayuda a priorizar con criterios transparentes y responder dentro del plazo pactado.', 'Uma matriz comum ajuda a priorizar com critérios transparentes e responder dentro do prazo acordado.'],
      how: ['La matriz local combina impacto y urgencia para asignar prioridad. El reloj de primera respuesta y el de resolución pueden tener metas y calendarios diferentes.', 'A matriz local combina impacto e urgência para definir a prioridade. Os prazos de primeira resposta e de resolução podem ter metas e calendários diferentes.'],
      daily: ['Un ascensor roto tiene mayor urgencia si es el único acceso disponible para una persona.', 'Um elevador quebrado tem maior urgência se for o único acesso disponível para uma pessoa.'],
      job: ['En el ejemplo, una parada colectiva sin alternativa es P1. Con atención continua y respuesta en 15 minutos, un ticket abierto a las 9:05 vence para respuesta a las 9:20.', 'No exemplo, uma parada coletiva sem alternativa é P1. Com atendimento contínuo e resposta em 15 minutos, um chamado aberto às 9h05 precisa de resposta até as 9h20.'],
      steps: [
        ['Registra la hora, el proceso afectado y cuántas personas no pueden trabajar.', 'Registre o horário, o processo afetado e quantas pessoas não conseguem trabalhar.'],
        ['Confirma alternativas y fecha límite. Aplica la matriz de la empresa.', 'Confirme alternativas e prazo. Aplique a matriz da empresa.'],
        ['Calcula el vencimiento, comunica el seguimiento y activa la escalación si hay riesgo de demora.', 'Calcule o vencimento, comunique o acompanhamento e inicie o escalonamento se houver risco de atraso.']
      ],
      mistake: ['Prometer la solución dentro del plazo reservado a la primera respuesta.', 'Prometer a solução dentro do prazo reservado à primeira resposta.'],
      practice: ['Justifica la prioridad de los dos casos y calcula la hora máxima de primera respuesta del más urgente.', 'Justifique a prioridade dos dois casos e calcule o horário limite da primeira resposta do mais urgente.'],
      quiz: [
        { q: ['El SLA continuo fija 15 minutos para responder. El caso abre a las 14:53. ¿Cuál es el límite?', 'O SLA contínuo prevê 15 minutos para responder. O caso abre às 14h53. Qual é o limite?'],
          options: [['15:08', '15h08'], ['15:15', '15h15'], ['14:58', '14h58']], answer: 0,
          feedback: ['Faltan 7 minutos para las 15 h. Suma los 8 restantes. El objetivo se refiere a la respuesta.', 'Faltam 7 minutos para as 15h. Some os 8 restantes. A meta se refere à resposta.'], optionWhy: [["15:08 suma los 15 minutos a las 14:53 de apertura.", "15:08 soma os 15 minutos às 14:53 da abertura.", "15:08 adds the 15 minutes to the 14:53 opening."], ["15:15 redondea a la hora; el SLA no redondea así.", "15:15 arredonda para a hora; o SLA não arredonda assim.", "15:15 rounds to the hour; the SLA does not round that way."], ["14:58 solo suma 5 minutos, no los 15 del SLA.", "14:58 soma só 5 minutos, não os 15 do SLA.", "14:58 adds only 5 minutes, not the SLA's 15."]] },
        { q: ['Según la matriz del ejemplo, ¿qué caso requiere P1?', 'Pela matriz do exemplo, qual caso exige P1?'],
          options: [['Gerente con ratón de repuesto listo', 'Gerente com mouse reserva pronto'], ['Sucursal sin facturación ni alternativa', 'Filial sem faturamento e sem alternativa'], ['Cambio de equipo planificado hoy', 'Troca de equipamento planejada hoje']], answer: 1,
          feedback: ['La parada afecta a un proceso colectivo y no hay alternativa. El cargo por sí solo no fija la prioridad.', 'A parada afeta um processo coletivo sem alternativa. O cargo por si só não define a prioridade.'], optionWhy: [["El gerente tiene alternativa; su cargo no fija la prioridad.", "O gerente tem alternativa; o cargo não define a prioridade.", "The manager has a workaround; rank does not set priority."], ["Sucursal parada y sin alternativa: impacto máximo, P1.", "Filial parada e sem alternativa: impacto máximo, P1.", "Branch stopped with no workaround: maximum impact, P1."], ["Un cambio planificado se agenda; no compite como P1.", "Uma mudança planejada é agendada; não compete como P1.", "A planned change is scheduled; it does not compete as P1."]] }
      ]
    },
    {
      id: 'desk-talk', lab: 'tickets',
      title: ['Atención al usuario en portugués', 'Atendimento ao usuário em português'],
      what: ['Una actualización profesional reconoce el impacto, explica lo verificado y acuerda el próximo contacto. En Brasil, un ticket es un chamado y el plazo es el prazo.', 'Uma atualização profissional reconhece o impacto, explica o que foi verificado e combina o próximo contato. Use termos claros como chamado, prazo e retorno.'],
      why: ['Una persona que entiende el siguiente paso puede colaborar sin repetir datos ni quedar esperando una promesa incierta.', 'Quem entende o próximo passo consegue colaborar sem repetir dados nem aguardar uma promessa incerta.'],
      how: ['Abre con una pregunta amplia, confirma con una pregunta concreta y resume lo entendido. Usa un plazo de seguimiento que puedas cumplir.', 'Comece com uma pergunta aberta, confirme com uma pergunta específica e resuma o que entendeu. Combine um prazo de retorno que possa cumprir.'],
      daily: ['Si el autobús se retrasa, saber cuándo habrá otra actualización ayuda a decidir si buscar una alternativa.', 'Se o ônibus atrasa, saber quando haverá outra atualização ajuda a decidir se vale buscar uma alternativa.'],
      job: ['Para preguntar desde cuándo sucede, di “Desde quando isso acontece? Mais alguém da equipe foi afetado?”', 'Na triagem, pergunte “Desde quando isso acontece? Mais alguém da equipe foi afetado?”'],
      steps: [
        ['Saluda y escucha. “Bom dia! Como posso ajudar?”', 'Cumprimente e escute. “Bom dia! Como posso ajudar?”'],
        ['Confirma el efecto. “Entendi que a equipe não consegue emitir notas. É isso?”', 'Confirme o impacto. “Entendi que a equipe não consegue emitir notas. É isso?”'],
        ['Indica la próxima acción. “Registrei o chamado e volto com uma atualização até as 15h.”', 'Indique a próxima ação. “Registrei o chamado e volto com uma atualização até as 15h.”']
      ],
      mistake: ['Atribuir culpa o afirmar una causa sin pruebas. Evita tecnicismos que el cliente no necesita.', 'Atribuir culpa ou afirmar uma causa sem evidências. Evite termos técnicos desnecessários para o cliente.'],
      practice: ['Elige el mensaje de seguimiento en portugués y ensaya cómo responderías si aún no hay solución al vencer el plazo.', 'Escolha a mensagem de acompanhamento em português e ensaie como responder se ainda não houver solução no prazo.'],
      quiz: [
        { q: ['Todavía investigas. Elige la respuesta en portugués que puedes cumplir.', 'A investigação continua. Escolha a resposta em português que você pode cumprir.'],
          options: [['“Está resolvido, pode confiar.”', '“Está resolvido, pode confiar.”'], ['“Foi erro seu, tente de novo.”', '“Foi erro seu, tente de novo.”'], ['“A equipe verifica. Retorno às 16h.”', '“A equipe verifica. Retorno às 16h.”']], answer: 2,
          feedback: ['“Retorno” compromete una actualización. Informa a la hora acordada aunque el problema continúe.', '“Retorno” estabelece uma atualização. Informe no horário combinado mesmo se o problema continuar.'], optionWhy: [["Promete resolución sin haberla comprobado todavía.", "Promete resolução sem tê-la comprovado ainda.", "It promises a fix that has not been verified yet."], ["Culpar al usuario no informa ni compromete un retorno.", "Culpar o usuário não informa nem combina um retorno.", "Blaming the user neither informs nor commits to an update."], ["Informa que se verifica y compromete hora de retorno.", "Informa que está verificando e combina horário de retorno.", "It says checking is under way and commits to an update time."]] },
        { q: ['¿Cómo pedir al usuario que valide la recuperación?', 'Como pedir ao usuário que confirme a recuperação?'],
          options: [['“Pode testar novamente e confirmar?”', '“Pode testar novamente e confirmar?”'], ['“Vou fechar porque não vejo erro.”', '“Vou fechar porque não vejo erro.”'], ['“Deve ter voltado, pode fechar.”', '“Deve ter voltado, pode fechar.”']], answer: 0,
          feedback: ['Pedir una prueba de la tarea original permite registrar el resultado real.', 'Pedir um teste da tarefa original permite registrar o resultado real.'], optionWhy: [["Pide probar la tarea original y confirmar el resultado.", "Pede para testar a tarefa original e confirmar o resultado.", "It asks to test the original task and confirm the result."], ["Cerrar porque no ves error salta la validación del usuario.", "Fechar porque não vê erro pula a validação do usuário.", "Closing because you see no error skips user validation."], ["Suponer que volvió no es evidencia de recuperación.", "Presumir que voltou não é evidência de recuperação.", "Assuming it came back is not evidence of recovery."]] }
      ]
    },
    {
      id: 'desk-record', lab: 'tickets',
      title: ['Evidencia, escalación y cierre', 'Evidências, escalonamento e encerramento'],
      what: ['Un ticket conserva una cronología del caso. Escalar es pedir intervención a quien tiene competencia, autoridad o recursos para continuar.', 'Um chamado guarda uma cronologia do caso. Escalonar é solicitar a intervenção de quem tem competência, autoridade ou recursos para continuar.'],
      why: ['Un registro reproducible ahorra pruebas duplicadas y mantiene la continuidad entre turnos.', 'Um registro reproduzível evita testes duplicados e mantém a continuidade entre turnos.'],
      how: ['La escalación funcional lleva el caso al especialista. La jerárquica moviliza responsables ante impacto o riesgo de plazo. El ticket permanece abierto hasta cumplir el criterio de cierre.', 'O escalonamento funcional leva o caso ao especialista. O hierárquico mobiliza responsáveis diante de impacto ou risco de prazo. O chamado fica aberto até cumprir o critério de encerramento.'],
      daily: ['Al cambiar de turno, la persona siguiente necesita saber qué se intentó y qué sigue pendiente.', 'Na troca de turno, a próxima pessoa precisa saber o que foi tentado e o que ainda está pendente.'],
      job: ['“10:20, Recife, ERP, 16, HTTP 503, P1”. Añade en la nota que dos estaciones reprodujeron el error y que el equipo ERP asumió el análisis.', '“10:20, Recife, ERP, 16, HTTP 503, P1”. Acrescente na nota que duas estações reproduziram o erro e a equipe de ERP assumiu a análise.'],
      steps: [
        ['Registra hora, sede, servicio, afectados, prueba y prioridad. Protege los datos personales.', 'Registre hora, filial, serviço, afetados, teste e prioridade. Proteja dados pessoais.'],
        ['Resume acciones y resultados. Indica responsable, motivo para escalar y próximo contacto.', 'Resuma ações e resultados. Indique responsável, motivo para escalonar e próximo contato.'],
        ['Tras la solución, repite la tarea, confirma con el usuario y documenta cómo se validó.', 'Após a solução, repita a tarefa, confirme com o usuário e documente como validou.']
      ],
      mistake: ['Cerrar al transferir o enviar al siguiente turno solo “no funciona”.', 'Encerrar ao transferir ou enviar ao próximo turno apenas “não funciona”.'],
      practice: ['Redacta el registro de seis campos del caso actual. Informa al usuario y transfiere al equipo del catálogo sin cerrar el incidente.', 'Escreva o registro de seis campos do caso atual. Informe o usuário e encaminhe à equipe do catálogo sem encerrar o incidente.'],
      quiz: [
        { q: ['¿Qué nota facilita la reproducción por N2?', 'Qual nota facilita a reprodução pelo N2?'],
          options: [['“Urgente: error general en el ERP”', '“Urgente: erro geral no ERP”'], ['“09:10, ERP 503 al emitir en dos equipos”', '“09:10, ERP 503 ao emitir em dois computadores”'], ['“Fallo seguro del servidor central”', '“Falha segura do servidor central”']], answer: 1,
          feedback: ['Hora, tarea, resultado y alcance son hechos verificables. La causa aún se investiga.', 'Hora, tarefa, resultado e abrangência são fatos verificáveis. A causa ainda está em investigação.'], optionWhy: [["«Urgente» sin hora, tarea ni alcance no se puede reproducir.", "«Urgente» sem horário, tarefa nem alcance não se reproduz.", "“Urgent” with no time, task or scope cannot be reproduced."], ["Hora, error 503, tarea y alcance: hechos verificables.", "Horário, erro 503, tarefa e alcance: fatos verificáveis.", "Time, 503 error, task and scope: verifiable facts."], ["Afirma una causa («servidor») que aún no está probada.", "Afirma uma causa («servidor») que ainda não foi provada.", "It asserts a cause (“server”) that is not yet proven."]] },
        { q: ['N2 aceptó la escalación y el sistema sigue caído. ¿Qué corresponde?', 'O N2 aceitou o escalonamento e o sistema continua fora do ar. Como proceder?'],
          options: [['Marcar el caso como resuelto', 'Marcar o caso como resolvido'], ['Borrar las pruebas locales del caso', 'Apagar os testes locais do caso'], ['Seguir el caso e informar próximo contacto', 'Acompanhar o caso e informar o próximo contato']], answer: 2,
          feedback: ['El cambio de responsable debe quedar registrado. La restauración aún requiere validación.', 'A mudança de responsável deve ser registrada. A restauração ainda exige validação.'], optionWhy: [["El sistema sigue caído: marcar resuelto sería falso.", "O sistema continua fora: marcar resolvido seria falso.", "The system is still down: marking resolved would be false."], ["Borrar las pruebas destruye la evidencia que N2 necesita.", "Apagar os testes destrói a evidência que o N2 precisa.", "Deleting tests destroys evidence N2 needs."], ["Escalar no cierra: se sigue el caso y se informa el contacto.", "Escalonar não fecha: acompanha-se o caso e informa-se o contato.", "Escalating does not close: follow up and state next contact."]] }
      ]
    }
  ]
});

Course.push({
  id: 'linux', start: 50, end: 65,
  title: ['Infraestructura y Linux', 'Infraestrutura e Linux'],
  lessons: [
    {
      id: 'linux-infra', lab: 'monitor',
      title: ['Clientes, servidores y dependencias', 'Clientes, servidores e dependências'],
      what: ['Un cliente solicita una operación y un servidor responde. Un proxy intermedio puede recibir solicitudes en nombre de varias aplicaciones.', 'Um cliente solicita uma operação e um servidor responde. Um proxy intermediário pode receber solicitações em nome de vários aplicativos.'],
      why: ['Un mapa de dependencias permite investigar varias alertas a partir de un componente común.', 'Um mapa de dependências permite investigar vários alertas a partir de um componente comum.'],
      how: ['El navegador resuelve el nombre y conecta al servicio. El proxy deriva la solicitud a la aplicación, que puede necesitar una base de datos. Un fallo intermedio afecta la respuesta final.', 'O navegador resolve o nome e se conecta ao serviço. O proxy encaminha a solicitação ao aplicativo, que pode precisar de um banco de dados. Uma falha intermediária afeta a resposta final.'],
      daily: ['Dos tiendas abiertas dejan de recibir pedidos si la misma central telefónica falla.', 'Duas lojas abertas deixam de receber pedidos se a mesma central telefônica falha.'],
      job: ['Dos aplicaciones tras un mismo proxy devuelven HTTP 503, servicio no disponible. La coincidencia orienta la investigación sin demostrar la causa.', 'Dois aplicativos atrás do mesmo proxy retornam HTTP 503, serviço indisponível. A coincidência orienta a investigação sem provar a causa.'],
      steps: [
        ['Dibuja el recorrido desde el cliente hasta los componentes compartidos.', 'Desenhe o caminho do cliente até os componentes compartilhados.'],
        ['Compara el momento del fallo en distintos clientes y servicios.', 'Compare o horário da falha em clientes e serviços distintos.'],
        ['Identifica una dependencia común y pide al equipo responsable verificar su estado.', 'Identifique uma dependência comum e peça à equipe responsável que verifique seu estado.']
      ],
      mistake: ['Afirmar que toda respuesta 503 demuestra una caída de la base de datos.', 'Afirmar que toda resposta 503 comprova uma queda do banco de dados.'],
      practice: ['Relaciona los eventos y el impacto de la guardia. Separa el componente observado de la causa aún desconocida.', 'Relacione os eventos e o impacto do plantão. Separe o componente observado da causa ainda desconhecida.'],
      quiz: [
        { q: ['Dos portales comparten proxy y fallan a la vez en dos sedes. ¿Qué comparar primero?', 'Dois portais compartilham proxy e falham juntos em duas filiais. O que comparar primeiro?'],
          options: [['Una impresora local de una sede', 'Uma impressora local de uma sede'], ['El perfil de un usuario afectado', 'O perfil de um usuário afetado'], ['Eventos del proxy y de los dos portales', 'Eventos do proxy e dos dois portais']], answer: 2,
          feedback: ['Las dependencias comunes explican un alcance amplio. Correlaciona registros antes de decidir.', 'Dependências comuns explicam um impacto amplo. Correlacione registros antes de decidir.'], optionWhy: [["Una impresora local no explica dos portales en dos sedes.", "Uma impressora local não explica dois portais em duas sedes.", "A local printer does not explain two portals at two sites."], ["Un perfil de usuario no afecta a dos sedes a la vez.", "Um perfil de usuário não afeta duas sedes ao mesmo tempo.", "One user profile does not affect two sites at once."], ["Comparten proxy: sus eventos y los de ambos portales correlacionan.", "Compartilham o proxy: os eventos dele e dos portais se correlacionam.", "They share a proxy: its events and both portals' correlate."]] },
        { q: ['El navegador recibió HTTP 503. ¿Qué hecho puedes afirmar?', 'O navegador recebeu HTTP 503. Que fato você pode afirmar?'],
          options: [['Hubo respuesta HTTP de indisponibilidad', 'Houve resposta HTTP de indisponibilidade'], ['Ningún servidor llegó a responder', 'Nenhum servidor chegou a responder'], ['La base de datos se apagó sola', 'O banco de dados desligou sozinho']], answer: 0,
          feedback: ['Hubo una respuesta HTTP. El mensaje no localiza por sí solo la causa.', 'Houve resposta HTTP. A mensagem sozinha não identifica a causa.'], optionWhy: [["Hubo respuesta HTTP: un componente indicó indisponibilidad.", "Houve resposta HTTP: um componente indicou indisponibilidade.", "There was an HTTP reply: a component reported unavailability."], ["Un 503 es una respuesta; algún componente sí contestó.", "Um 503 é uma resposta; algum componente respondeu sim.", "A 503 is a reply; some component did answer."], ["El 503 no dice que la base de datos se haya apagado.", "O 503 não diz que o banco de dados tenha desligado.", "The 503 does not say the database shut down."]] }
      ]
    },
    {
      id: 'linux-shell', lab: 'linux',
      title: ['Terminal y sistema de archivos', 'Terminal e sistema de arquivos'],
      what: ['La shell interpreta órdenes. Linux organiza sus archivos en un árbol cuya raíz es /. Una ruta absoluta comienza en esa raíz.', 'O shell interpreta comandos. O Linux organiza seus arquivos em uma árvore cuja raiz é /. Um caminho absoluto começa nessa raiz.'],
      why: ['Confirmar quién eres y dónde estás evita consultar el archivo incorrecto durante una guardia.', 'Confirmar quem você é e onde está evita consultar o arquivo errado durante um plantão.'],
      how: ['Una ruta relativa se interpreta desde el directorio de trabajo. En /home/suporte, plantao.txt apunta a /home/suporte/plantao.txt. Las mayúsculas suelen distinguir nombres.', 'Um caminho relativo é interpretado a partir do diretório de trabalho. Em /home/suporte, plantao.txt aponta para /home/suporte/plantao.txt. Em geral maiúsculas diferenciam nomes.'],
      daily: ['“Tercera puerta” depende del pasillo actual. Una dirección completa empieza por el edificio.', '“Terceira porta” depende do corredor atual. Um endereço completo começa pelo prédio.'],
      job: ['Al iniciar el turno debes leer la nota de mantenimiento antes de intervenir en el servidor.', 'Ao iniciar o turno você precisa ler a nota de manutenção antes de intervir no servidor.'],
      steps: [
        ['Consulta whoami para confirmar el usuario efectivo y pwd para la carpeta actual.', 'Consulte whoami para confirmar o usuário efetivo e pwd para a pasta atual.'],
        ['Usa ls -l para ver los nombres y metadatos del directorio.', 'Use ls -l para ver nomes e metadados do diretório.'],
        ['Lee cat plantao.txt y anota qué intervención está autorizada y desde qué hora.', 'Leia cat plantao.txt e anote qual intervenção está autorizada e a partir de que horário.']
      ],
      mistake: ['Asumir que un archivo con el mismo nombre pertenece al mismo directorio.', 'Presumir que um arquivo com o mesmo nome pertence ao mesmo diretório.'],
      practice: ['Reconstruye la ruta absoluta de la nota de turno a partir de pwd y ls -l. Léela antes de actuar.', 'Reconstrua o caminho absoluto da nota de plantão com pwd e ls -l. Leia a nota antes de agir.'],
      quiz: [
        { q: ['Estás en /home/suporte. ¿Qué representa plantao.txt?', 'Você está em /home/suporte. O que plantao.txt representa?'],
          options: [['/plantao.txt', '/plantao.txt'], ['/home/suporte/plantao.txt', '/home/suporte/plantao.txt'], ['/home/plantao.txt', '/home/plantao.txt']], answer: 1,
          feedback: ['Sin la barra inicial, la ruta se resuelve desde la carpeta actual.', 'Sem a barra inicial, o caminho é resolvido a partir da pasta atual.'], optionWhy: [["/plantao.txt sería la raíz del sistema, no tu carpeta.", "/plantao.txt seria a raiz do sistema, não sua pasta.", "/plantao.txt would be the system root, not your folder."], ["Sin barra inicial, la ruta parte de la carpeta actual.", "Sem barra inicial, o caminho parte da pasta atual.", "Without a leading slash, the path starts at the current folder."], ["/home/plantao.txt omite tu carpeta suporte.", "/home/plantao.txt omite sua pasta suporte.", "/home/plantao.txt omits your suporte folder."]] },
        { q: ['Entraste con sudo y no recuerdas con qué usuario efectivo ejecutas. ¿Qué consulta lo muestra?', 'Você entrou com sudo e não lembra com qual usuário efetivo executa. Qual consulta mostra isso?'],
          options: [['ls -l', 'ls -l'], ['pwd', 'pwd'], ['whoami', 'whoami']], answer: 2,
          feedback: ['whoami identifica al usuario efectivo. pwd señala el directorio y ls lista su contenido.', 'whoami identifica o usuário efetivo. pwd indica o diretório e ls lista o conteúdo.'], optionWhy: [["ls -l lista contenido y permisos; no muestra el usuario.", "ls -l lista conteúdo e permissões; não mostra o usuário.", "ls -l lists contents and permissions; not the user."], ["pwd muestra la carpeta actual, no quién ejecuta.", "pwd mostra a pasta atual, não quem executa.", "pwd shows the current folder, not who is running."], ["whoami imprime el usuario efectivo de la sesión.", "whoami imprime o usuário efetivo da sessão.", "whoami prints the session's effective user."]] }
      ]
    },
    {
      id: 'linux-perms', lab: 'linux',
      title: ['Propietario, permisos y sudo', 'Proprietário, permissões e sudo'],
      what: ['Los permisos básicos de Linux se leen en tres grupos para propietario, grupo y demás usuarios. r permite leer, w escribir y x ejecutar un archivo.', 'As permissões básicas do Linux são lidas em três grupos para proprietário, grupo e demais usuários. r permite ler, w gravar e x executar um arquivo.'],
      why: ['Permiten verificar qué puede hacer una cuenta y cuándo se necesita una operación delegada.', 'Permitem verificar o que uma conta pode fazer e quando é necessária uma operação delegada.'],
      how: ['En -rw-r----- el primer signo indica archivo regular. El dueño tiene rw-, el grupo r-- y los demás ---. sudo permite ejecutar una orden con los privilegios definidos en una política.', 'Em -rw-r----- o primeiro sinal indica arquivo comum. O dono tem rw-, o grupo r-- e os demais ---. sudo permite executar um comando com os privilégios definidos em uma política.'],
      daily: ['El autor puede editar una circular, el equipo puede leerla y las visitas no la reciben.', 'O autor pode editar um comunicado, a equipe pode ler e os visitantes não têm acesso.'],
      job: ['La cuenta suporte puede leer la nota de guardia. Iniciar la unidad del sistema requiere una delegación específica.', 'A conta suporte pode ler a nota de plantão. Iniciar a unidade do sistema exige delegação específica.'],
      steps: [
        ['Compara whoami con propietario y grupo de ls -l.', 'Compare whoami com o proprietário e o grupo de ls -l.'],
        ['Divide la cadena de permisos en tres bloques tras el indicador de tipo.', 'Divida a sequência de permissões em três blocos após o indicador de tipo.'],
        ['Consulta el procedimiento de guardia y limita la elevación a la acción delegada.', 'Consulte o procedimento de plantão e limite a elevação à ação delegada.']
      ],
      mistake: ['Dar acceso de escritura a todos para evitar revisar qué permiso falta.', 'Dar acesso de gravação a todos para evitar verificar qual permissão falta.'],
      practice: ['Interpreta los permisos de plantao.txt. Compara la lectura de la nota con el permiso necesario para iniciar la unidad.', 'Interprete as permissões de plantao.txt. Compare a leitura da nota com a permissão necessária para iniciar a unidade.'],
      quiz: [
        { q: ['En -rw-r-----, ¿qué permite el bloque de grupo?', 'Em -rw-r----- o que o bloco de grupo permite?'],
          options: [['Solo lectura', 'Apenas leitura'], ['Lectura y escritura del grupo', 'Leitura e gravação do grupo'], ['Ejecución para el grupo', 'Execução para o grupo']], answer: 0,
          feedback: ['El bloque central r-- concede lectura. Los guiones indican permisos ausentes.', 'O bloco central r-- concede leitura. Os traços indicam permissões ausentes.'], optionWhy: [["El bloque de grupo es r--: solo lectura.", "O bloco do grupo é r--: só leitura.", "The group block is r--: read only."], ["Escritura sería w en el bloque; hay un guion.", "Gravação seria w no bloco; há um hífen.", "Write would be w in the block; there is a dash."], ["Ejecución sería x en el bloque; hay un guion.", "Execução seria x no bloco; há um hífen.", "Execute would be x in the block; there is a dash."]] },
        { q: ['La nota autoriza iniciar una unidad concreta. ¿Qué alcance aplicar?', 'A nota autoriza iniciar uma unidade específica. Que escopo aplicar?'],
          options: [['Todas las unidades detenidas', 'Todas as unidades paradas'], ['Solo la orden y unidad delegadas', 'Apenas o comando e a unidade delegados'], ['Toda la sesión como administrador', 'Toda a sessão como administrador']], answer: 1,
          feedback: ['Limitar el privilegio a la operación necesaria reduce el impacto de un error.', 'Limitar o privilégio à operação necessária reduz o impacto de um erro.'], optionWhy: [["La nota autoriza una unidad, no todas las detenidas.", "A nota autoriza uma unidade, não todas as paradas.", "The note authorizes one unit, not all stopped ones."], ["Solo la orden y la unidad delegadas: mínimo privilegio.", "Só o comando e a unidade delegados: privilégio mínimo.", "Only the delegated command and unit: least privilege."], ["Toda la sesión como administrador excede lo autorizado.", "Toda a sessão como administrador excede o autorizado.", "The whole session as admin exceeds what was authorized."]] }
      ]
    },
    {
      id: 'linux-systemd', lab: 'linux',
      title: ['systemd, eventos y recuperación', 'systemd, eventos e recuperação'],
      what: ['En sistemas con systemd, una unidad describe un recurso gestionado. Un servicio es un tipo de unidad y el diario registra eventos.', 'Em sistemas com systemd, uma unidade descreve um recurso gerenciado. Um serviço é um tipo de unidade e o diário registra eventos.'],
      why: ['Combinar estado actual e historial ayuda a distinguir una parada planificada de un fallo inesperado.', 'Combinar estado atual e histórico ajuda a distinguir uma parada planejada de uma falha inesperada.'],
      how: ['systemctl consulta o cambia el estado de una unidad. journalctl -u filtra eventos por unidad. Una consulta funcional comprueba cómo responde el servicio a un cliente.', 'systemctl consulta ou muda o estado de uma unidade. journalctl -u filtra eventos por unidade. Um teste funcional verifica como o serviço responde a um cliente.'],
      daily: ['Ver la tienda abierta y comprobar que acepta pedidos son dos observaciones distintas.', 'Ver a loja aberta e conferir se aceita pedidos são duas observações distintas.'],
      job: ['Después del mantenimiento, la impresión con cups o la web con nginx sigue detenida. La nota autoriza el arranque.', 'Após a manutenção, a impressão com cups ou a Web com nginx continua parada. A nota autoriza o início.'],
      steps: [
        ['Para cups, consulta systemctl status cups y journalctl -u cups. Para la web sustituye cups por nginx.', 'Para cups, consulte systemctl status cups e journalctl -u cups. Para a Web substitua cups por nginx.'],
        ['Si corresponde al caso autorizado, usa sudo systemctl start con el nombre de la unidad simulada.', 'Se for o caso autorizado, use sudo systemctl start com o nome da unidade simulada.'],
        ['Verifica con lpstat -r para el planificador de impresión o curl -I http://localhost para la respuesta HTTP local.', 'Verifique com lpstat -r para o agendador de impressão ou curl -I http://localhost para a resposta HTTP local.']
      ],
      mistake: ['Confundir active con una prueba completa desde el puesto del usuario.', 'Confundir active com um teste completo a partir da estação do usuário.'],
      practice: ['Reconstruye el evento anterior al inicio del turno. Restaura la unidad indicada y comprueba su respuesta local.', 'Reconstrua o evento anterior ao início do turno. Restaure a unidade indicada e confira sua resposta local.'],
      quiz: [
        { q: ['¿Qué consulta permite fechar una parada de nginx?', 'Qual consulta permite identificar o horário de uma parada do nginx?'],
          options: [['journalctl --list-boots', 'journalctl --list-boots'], ['systemctl cat nginx', 'systemctl cat nginx'], ['journalctl -u nginx', 'journalctl -u nginx']], answer: 2,
          feedback: ['El diario de esa unidad muestra sus eventos con fecha y hora cuando están disponibles.', 'O diário dessa unidade mostra os eventos com data e hora quando disponíveis.'], optionWhy: [["--list-boots fecha arranques del sistema, no la parada de nginx.", "--list-boots data as inicializações, não a parada do nginx.", "--list-boots dates system boots, not the nginx stop."], ["systemctl cat muestra la definición de la unidad, no eventos.", "systemctl cat mostra a definição da unidade, não eventos.", "systemctl cat shows the unit definition, not events."], ["journalctl -u nginx muestra los eventos fechados de esa unidad.", "journalctl -u nginx mostra os eventos datados dessa unidade.", "journalctl -u nginx shows that unit's timestamped events."]] },
        { q: ['lpstat -r confirma el planificador activo. ¿Qué falta para validar la impresión física?', 'lpstat -r confirma o agendador ativo. O que falta para validar a impressão física?'],
          options: [['Imprimir y recoger una prueba', 'Imprimir e conferir uma página de teste'], ['Consultar el usuario efectivo', 'Consultar o usuário efetivo'], ['Consultar el estado del proxy', 'Consultar o estado do proxy']], answer: 0,
          feedback: ['El planificador es una dependencia. La página confirma la entrega al dispositivo.', 'O agendador é uma dependência. A página confirma a entrega ao dispositivo.'], optionWhy: [["Solo la página física confirma la entrega al dispositivo.", "Só a página física confirma a entrega ao dispositivo.", "Only the physical page confirms delivery to the device."], ["El usuario efectivo no prueba que la impresora imprima.", "O usuário efetivo não prova que a impressora imprime.", "The effective user does not prove the printer prints."], ["El proxy web no interviene en la impresión local.", "O proxy web não intervém na impressão local.", "The web proxy plays no part in local printing."]] }
      ]
    }
  ]
});
