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
          options: [['Incidente', 'Incidente'], ['Solicitud de servicio', 'Solicitação de serviço'], ['Problema recurrente', 'Problema recorrente']], answer: 1,
          feedback: ['El alta es un pedido previsto. Verifica las aprobaciones del catálogo.', 'O cadastro é um pedido previsto. Confira as aprovações do catálogo.'] },
        { q: ['La misma falla volvió cuatro veces y ya se restauró el servicio. ¿Dónde investigar la causa?', 'A mesma falha ocorreu quatro vezes e o serviço já foi restaurado. Onde investigar a causa?'],
          options: [['En una solicitud de equipo', 'Em uma solicitação de equipamento'], ['En un pedido de contraseña', 'Em um pedido de senha'], ['En un registro de problema vinculado', 'Em um registro de problema vinculado']], answer: 2,
          feedback: ['Relacionar los incidentes permite investigar patrones y prevenir nuevas interrupciones.', 'Relacionar os incidentes permite investigar padrões e prevenir novas interrupções.'] }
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
          feedback: ['Faltan 7 minutos para las 15 h. Suma los 8 restantes. El objetivo se refiere a la respuesta.', 'Faltam 7 minutos para as 15h. Some os 8 restantes. A meta se refere à resposta.'] },
        { q: ['Según la matriz del ejemplo, ¿qué caso requiere P1?', 'Pela matriz do exemplo, qual caso exige P1?'],
          options: [['Gerente con ratón de repuesto', 'Gerente com mouse reserva'], ['Sucursal sin facturación ni alternativa', 'Filial sem faturamento e sem alternativa'], ['Cambio de equipo planificado', 'Troca de equipamento programada']], answer: 1,
          feedback: ['La parada afecta a un proceso colectivo y no hay alternativa. El cargo por sí solo no fija la prioridad.', 'A parada afeta um processo coletivo sem alternativa. O cargo por si só não define a prioridade.'] }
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
          options: [['“Está resolvido, pode confiar.”', '“Está resolvido, pode confiar.”'], ['“Foi erro seu.”', '“Foi erro seu.”'], ['“A equipe está verificando. Retorno às 16h.”', '“A equipe está verificando. Retorno às 16h.”']], answer: 2,
          feedback: ['“Retorno” compromete una actualización. Informa a la hora acordada aunque el problema continúe.', '“Retorno” estabelece uma atualização. Informe no horário combinado mesmo se o problema continuar.'] },
        { q: ['¿Cómo pedir al usuario que valide la recuperación?', 'Como pedir ao usuário que confirme a recuperação?'],
          options: [['“Pode testar novamente e confirmar se voltou a funcionar?”', '“Pode testar novamente e confirmar se voltou a funcionar?”'], ['“Vou fechar porque não vejo erro.”', '“Vou fechar porque não vejo erro.”'], ['“Deve ter voltado.”', '“Deve ter voltado.”']], answer: 0,
          feedback: ['Pedir una prueba de la tarea original permite registrar el resultado real.', 'Pedir um teste da tarefa original permite registrar o resultado real.'] }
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
          options: [['“Urgente, error general”', '“Urgente, erro geral”'], ['“09:10, ERP devuelve 503 al emitir en dos equipos”', '“09:10, ERP retorna 503 ao emitir em duas máquinas”'], ['“Fallo del servidor seguro”', '“Falha do servidor com certeza”']], answer: 1,
          feedback: ['Hora, tarea, resultado y alcance son hechos verificables. La causa aún se investiga.', 'Hora, tarefa, resultado e abrangência são fatos verificáveis. A causa ainda está em investigação.'] },
        { q: ['N2 aceptó la escalación y el sistema sigue caído. ¿Qué corresponde?', 'O N2 aceitou o escalonamento e o sistema continua fora do ar. Como proceder?'],
          options: [['Marcar resuelto', 'Marcar como resolvido'], ['Borrar las pruebas locales', 'Apagar os testes locais'], ['Mantener seguimiento e informar el próximo contacto', 'Manter o acompanhamento e informar o próximo contato']], answer: 2,
          feedback: ['El cambio de responsable debe quedar registrado. La restauración aún requiere validación.', 'A mudança de responsável deve ser registrada. A restauração ainda exige validação.'] }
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
          options: [['Una impresora local', 'Uma impressora local'], ['El perfil de un usuario', 'O perfil de um usuário'], ['Eventos del proxy y de los dos portales', 'Eventos do proxy e dos dois portais']], answer: 2,
          feedback: ['Las dependencias comunes explican un alcance amplio. Correlaciona registros antes de decidir.', 'Dependências comuns explicam um impacto amplo. Correlacione registros antes de decidir.'] },
        { q: ['El navegador recibió HTTP 503. ¿Qué hecho puedes afirmar?', 'O navegador recebeu HTTP 503. Que fato você pode afirmar?'],
          options: [['Un componente HTTP indicó indisponibilidad', 'Um componente HTTP indicou indisponibilidade'], ['Ningún servidor respondió', 'Nenhum servidor respondeu'], ['La base de datos se apagó', 'O banco de dados desligou']], answer: 0,
          feedback: ['Hubo una respuesta HTTP. El mensaje no localiza por sí solo la causa.', 'Houve resposta HTTP. A mensagem sozinha não identifica a causa.'] }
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
          feedback: ['Sin la barra inicial, la ruta se resuelve desde la carpeta actual.', 'Sem a barra inicial, o caminho é resolvido a partir da pasta atual.'] },
        { q: ['¿Qué consulta muestra el usuario efectivo?', 'Qual comando mostra o usuário efetivo?'],
          options: [['ls -l', 'ls -l'], ['pwd', 'pwd'], ['whoami', 'whoami']], answer: 2,
          feedback: ['whoami identifica al usuario efectivo. pwd señala el directorio y ls lista su contenido.', 'whoami identifica o usuário efetivo. pwd indica o diretório e ls lista o conteúdo.'] }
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
          options: [['Solo lectura', 'Apenas leitura'], ['Lectura y escritura', 'Leitura e gravação'], ['Ejecución', 'Execução']], answer: 0,
          feedback: ['El bloque central r-- concede lectura. Los guiones indican permisos ausentes.', 'O bloco central r-- concede leitura. Os traços indicam permissões ausentes.'] },
        { q: ['La nota autoriza iniciar una unidad concreta. ¿Qué alcance aplicar?', 'A nota autoriza iniciar uma unidade específica. Que escopo aplicar?'],
          options: [['Todas las unidades detenidas', 'Todas as unidades paradas'], ['Solo la orden y unidad delegadas', 'Apenas o comando e a unidade delegados'], ['Toda la sesión como administrador', 'Toda a sessão como administrador']], answer: 1,
          feedback: ['Limitar el privilegio a la operación necesaria reduce el impacto de un error.', 'Limitar o privilégio à operação necessária reduz o impacto de um erro.'] }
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
          options: [['whoami', 'whoami'], ['lpstat -r', 'lpstat -r'], ['journalctl -u nginx', 'journalctl -u nginx']], answer: 2,
          feedback: ['El diario de esa unidad muestra sus eventos con fecha y hora cuando están disponibles.', 'O diário dessa unidade mostra os eventos com data e hora quando disponíveis.'] },
        { q: ['lpstat -r confirma el planificador activo. ¿Qué falta para validar la impresión física?', 'lpstat -r confirma o agendador ativo. O que falta para validar a impressão física?'],
          options: [['Imprimir y recoger una prueba', 'Imprimir e conferir uma página de teste'], ['Consultar el usuario efectivo', 'Consultar o usuário efetivo'], ['Consultar el proxy web', 'Consultar o proxy da Web']], answer: 0,
          feedback: ['El planificador es una dependencia. La página confirma la entrega al dispositivo.', 'O agendador é uma dependência. A página confirma a entrega ao dispositivo.'] }
      ]
    }
  ]
});
