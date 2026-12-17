'use strict';

// Ordered pairs are [es, pt-BR]. Keep lesson ids stable across revisions.
// Questions are independent of display order. The runner shuffles options.
globalThis.Course = [{
  id: 'fund', start: 0, end: 10,
  title: ['Fundamentos informáticos', 'Fundamentos de informática'],
  lessons: [
    {
      id: 'fund-hw', lab: 'task',
      title: ['CPU, RAM y almacenamiento', 'CPU, RAM e armazenamento'],
      what: ['El hardware incluye el procesador (CPU), la memoria de trabajo (RAM) y el disco o SSD que conserva los archivos.', 'O hardware inclui o processador (CPU), a memória de trabalho (RAM) e o disco ou SSD que guarda os arquivos.'],
      why: ['Distinguirlos permite localizar qué recurso limita el trabajo antes de recomendar una compra.', 'Saber a diferença ajuda a identificar o recurso que limita o trabalho antes de recomendar uma compra.'],
      how: ['Al abrir un archivo, Windows carga datos en RAM para que la CPU los procese. Si falta RAM, mover páginas al disco puede aumentar la espera.', 'Ao abrir um arquivo, o Windows carrega dados na RAM para a CPU processar. Se faltar RAM, mover páginas para o disco pode aumentar a espera.'],
      daily: ['La CPU es quien cocina, la RAM es la encimera y el SSD es la despensa.', 'A CPU é quem cozinha, a RAM é a bancada e o SSD é a despensa.'],
      job: ['Un equipo de 8 GB se vuelve lento al abrir muchas pestañas. Compara memoria y actividad del disco durante la demora.', 'Um computador de 8 GB fica lento com muitas abas abertas. Compare memória e atividade do disco durante a lentidão.'],
      steps: [
        ['Reproduce una tarea y anota cuánto tarda.', 'Repita uma tarefa e anote o tempo.'],
        ['Abre el Administrador de tareas con Ctrl + Mayús + Esc y ordena por recurso.', 'Abra o Gerenciador de Tarefas com Ctrl + Shift + Esc e ordene por recurso.'],
        ['Guarda el trabajo, cierra una aplicación innecesaria y repite la medición.', 'Salve o trabalho, feche um aplicativo desnecessário e repita a medição.']
      ],
      mistake: ['Confundir el porcentaje de actividad del disco con su espacio ocupado.', 'Confundir o percentual de atividade do disco com o espaço ocupado.'],
      practice: ['Identifica qué aplicación concentra el consumo y compara antes y después de cerrarla.', 'Identifique qual aplicativo concentra o consumo e compare os valores antes e depois de fechá-lo.'],
      quiz: [
        { q: ['CPU al 12 %, RAM al 97 % y pausas al cambiar de ventana. ¿Qué compruebas primero?', 'CPU em 12%, RAM em 97% e travamentos ao trocar de janela. O que verificar primeiro?'],
          options: [['Frecuencia nominal de CPU', 'Frequência nominal da CPU'], ['Consumo de memoria por aplicación', 'Uso de memória por aplicativo'], ['Espacio total del SSD', 'Espaço total do SSD']], answer: 1,
          feedback: ['La presión de memoria puede provocar paginación y pausas. Busca los mayores consumidores.', 'A pressão sobre a memória pode provocar paginação e pausas. Procure os maiores consumidores.'] },
        { q: ['Tras apagar el PC, ¿dónde queda la hoja de cálculo guardada localmente?', 'Depois de desligar o PC, onde fica a planilha salva localmente?'],
          options: [['SSD o disco duro', 'SSD ou disco rígido'], ['RAM', 'RAM'], ['Caché de CPU', 'Cache da CPU']], answer: 0,
          feedback: ['El almacenamiento persistente conserva los datos al cortar la energía. Guarda los cambios antes de cerrar.', 'O armazenamento persistente mantém os dados sem energia. Salve as alterações antes de fechar.'] }
      ]
    },
    {
      id: 'fund-files', lab: 'task',
      title: ['Software, rutas y archivos', 'Software, caminhos e arquivos'],
      what: ['El sistema operativo administra dispositivos y archivos. Una aplicación interpreta el contenido de un archivo según su formato.', 'O sistema operacional gerencia dispositivos e arquivos. Um aplicativo interpreta o conteúdo de um arquivo conforme o formato.'],
      why: ['Permite distinguir entre un documento perdido, una aplicación bloqueada y un error al abrir una copia equivocada.', 'Ajuda a distinguir um documento perdido, um aplicativo travado e um erro ao abrir a cópia errada.'],
      how: ['La ruta identifica una ubicación. Al hacer doble clic, el sistema usa la asociación de la extensión para elegir un programa. El programa puede mantener cambios solo en RAM.', 'O caminho identifica um local. Ao clicar duas vezes, o sistema usa a associação da extensão para escolher um programa. O programa pode manter alterações só na RAM.'],
      daily: ['Dos fotos llamadas feria.jpg pueden vivir en carpetas distintas.', 'Duas fotos chamadas feira.jpg podem ficar em pastas diferentes.'],
      job: ['Finanzas editó una copia en Descargas. La versión de la carpeta compartida conserva los datos de ayer.', 'O financeiro editou uma cópia em Downloads. A versão da pasta compartilhada ainda tem os dados de ontem.'],
      steps: [
        ['Pregunta desde dónde se abrió el documento.', 'Pergunte de onde o documento foi aberto.'],
        ['Compara ruta completa, extensión, fecha y tamaño. Conserva ambas versiones.', 'Compare caminho completo, extensão, data e tamanho. Preserve as duas versões.'],
        ['Guarda los cambios con autorización y vuelve a abrir la copia correcta.', 'Salve as alterações com autorização e reabra a cópia correta.']
      ],
      mistake: ['Cambiar .xlsx por .pdf solo cambia el nombre. Para crear un PDF hay que exportarlo.', 'Trocar .xlsx por .pdf só muda o nome. Para criar um PDF é preciso exportar.'],
      practice: ['En el proceso con trabajo abierto, protege los cambios antes de liberar recursos. Explica qué se perdería.', 'No processo com trabalho aberto, proteja as alterações antes de liberar recursos. Explique o que seria perdido.'],
      quiz: [
        { q: ['Dos informes tienen el mismo nombre y cifras distintas. ¿Qué dato investigas?', 'Dois relatórios têm o mesmo nome e números diferentes. Qual dado investigar?'],
          options: [['Color del icono', 'Cor do ícone'], ['Ruta y fecha de cada copia', 'Caminho e data de cada cópia'], ['Nombre del programa abierto', 'Nome do programa aberto']], answer: 1,
          feedback: ['El nombre puede repetirse en distintas carpetas. Confirma la versión con su responsable antes de sustituir nada.', 'O nome pode se repetir em pastas diferentes. Confirme a versão com o responsável antes de substituir qualquer arquivo.'] },
        { q: ['Un CSV se abre bien desde la hoja de cálculo y en el editor al hacer doble clic. ¿Qué revisar?', 'Um CSV abre bem pela planilha e no editor ao clicar duas vezes. O que revisar?'],
          options: [['Permisos de escritura', 'Permissões de gravação'], ['Capacidad de RAM', 'Capacidade de RAM'], ['Aplicación predeterminada para .csv', 'Aplicativo padrão para .csv']], answer: 2,
          feedback: ['El archivo se puede leer. El doble clic depende de la asociación del tipo de archivo.', 'O arquivo pode ser lido. O clique duplo depende da associação do tipo de arquivo.'] }
      ]
    },
    {
      id: 'fund-diag', lab: 'printer',
      title: ['Diagnóstico por descarte', 'Diagnóstico por eliminação'],
      what: ['Un síntoma describe lo observado. Una hipótesis propone una causa que puedes poner a prueba.', 'Um sintoma descreve o que foi observado. Uma hipótese propõe uma causa que você pode testar.'],
      why: ['Cambiar una variable por vez reduce interrupciones y permite explicar la solución.', 'Mudar uma variável por vez reduz interrupções e permite explicar a solução.'],
      how: ['Usa una referencia que funcione. Si el fallo sigue al equipo al cambiar de recurso, aumenta la probabilidad de una causa local.', 'Use uma referência que funcione. Se a falha acompanha o computador ao trocar de recurso, aumenta a chance de uma causa local.'],
      daily: ['Si una lámpara falla, prueba otra bombilla conocida en la misma lámpara.', 'Se uma luminária falha, teste nela outra lâmpada que esteja funcionando.'],
      job: ['Una persona dice que nadie puede imprimir. Un compañero acaba de imprimir en la misma cola.', 'Uma pessoa diz que ninguém consegue imprimir. Um colega acabou de imprimir na mesma fila.'],
      steps: [
        ['Recoge el error literal, la hora y los cambios recientes.', 'Colete a mensagem exata do erro, o horário e as mudanças recentes.'],
        ['Confirma a quién afecta y elige una prueba de bajo impacto.', 'Confirme quem foi afetado e escolha um teste de baixo impacto.'],
        ['Modifica solo lo autorizado, repite la tarea original y registra el resultado.', 'Altere apenas o que foi autorizado, repita a tarefa original e registre o resultado.']
      ],
      mistake: ['Reiniciar varios componentes a la vez y atribuir la solución al último.', 'Reiniciar vários componentes de uma vez e atribuir a solução ao último.'],
      practice: ['Distingue una cola local detenida de un fallo de conectividad. Elige una prueba que las separe.', 'Diferencie uma fila local parada de uma falha de conectividade. Escolha um teste que separe as hipóteses.'],
      quiz: [
        { q: ['Solo falla la impresión de una aplicación. ¿Qué comparación conserva más variables?', 'Só a impressão de um aplicativo falha. Qual comparação mantém mais variáveis?'],
          options: [['Mismo equipo y cola, otra aplicación', 'Mesmo computador e fila, outro aplicativo'], ['Otro equipo e impresora', 'Outro computador e impressora'], ['Otro usuario en otra sucursal', 'Outro usuário em outra filial']], answer: 0,
          feedback: ['Mantener equipo y destino ayuda a aislar la aplicación.', 'Manter o computador e o destino ajuda a isolar o aplicativo.'] },
        { q: ['¿Qué puedes registrar como hecho comprobado?', 'O que você pode registrar como fato comprovado?'],
          options: [['El cable está roto porque falló ayer', 'O cabo está rompido porque falhou ontem'], ['A las 14 h salió la página de prueba', 'Às 14h saiu a página de teste'], ['El servidor debió reiniciarse', 'O servidor deve ter reiniciado']], answer: 1,
          feedback: ['La página impresa es una observación repetible. La causa necesita evidencia propia.', 'A página impressa é uma observação reproduzível. A causa precisa de evidência própria.'] }
      ]
    }
  ]
}];

Course.push({
  id: 'win', start: 10, end: 20,
  title: ['Windows profesional', 'Windows profissional'],
  lessons: [
    {
      id: 'win-user', lab: 'ad',
      title: ['Usuarios, grupos y permisos', 'Usuários, grupos e permissões'],
      what: ['Una cuenta identifica a una persona. Un grupo reúne cuentas para asignarles permisos sobre recursos.', 'Uma conta identifica uma pessoa. Um grupo reúne contas para atribuir permissões sobre recursos.'],
      why: ['Separar autenticación y autorización evita restablecer una contraseña cuando falta acceso a una carpeta.', 'Separar autenticação e autorização evita redefinir uma senha quando falta acesso a uma pasta.'],
      how: ['Al iniciar sesión, Windows genera un token con identificadores del usuario y sus grupos. Al abrir un archivo, compara ese token con la lista de permisos del recurso.', 'Ao entrar, o Windows gera um token com identificadores do usuário e dos grupos. Ao abrir um arquivo, compara o token com a lista de permissões do recurso.'],
      daily: ['La recepción valida tu credencial. Cada puerta comprueba a qué salas puedes entrar.', 'A recepção valida seu crachá. Cada porta verifica em quais salas você pode entrar.'],
      job: ['Una analista inicia sesión pero solo puede leer los informes. Para editarlos necesita una autorización específica.', 'Uma analista entra no sistema, mas só consegue ler os relatórios. Para editá-los, precisa de autorização específica.'],
      steps: [
        ['Confirma la identidad y si la cuenta es local o del dominio de la empresa.', 'Confirme a identidade e se a conta é local ou do domínio da empresa.'],
        ['Anota la ruta, la operación denegada y los grupos autorizados.', 'Anote o caminho, a operação negada e os grupos autorizados.'],
        ['Pide aprobación al responsable y prueba solo el acceso necesario tras el cambio.', 'Peça aprovação ao responsável e teste só o acesso necessário após a mudança.']
      ],
      mistake: ['Dar privilegios de administrador para resolver una solicitud de lectura.', 'Conceder privilégios de administrador para atender a um pedido de leitura.'],
      practice: ['Comprueba la cuenta del caso y limita la intervención a la acción delegada a N1.', 'Confira a conta do caso e limite a intervenção à ação delegada ao N1.'],
      quiz: [
        { q: ['Puede leer pero no guardar en una carpeta. ¿Qué investigar?', 'Consegue ler, mas não salvar em uma pasta. O que investigar?'],
          options: [['Caducidad de contraseña', 'Validade da senha'], ['Permiso efectivo de escritura', 'Permissão efetiva de gravação'], ['Estado de la impresora', 'Estado da impressora']], answer: 1,
          feedback: ['Leer y escribir son permisos distintos. Verifica también los permisos del recurso compartido si es de red.', 'Ler e gravar são permissões distintas. Verifique também as permissões do compartilhamento se estiver na rede.'] },
        { q: ['Se aprobó consultar un informe. ¿Qué acceso pedir?', 'A consulta a um relatório foi aprovada. Qual acesso solicitar?'],
          options: [['Grupo lector del informe', 'Grupo de leitura do relatório'], ['Grupo editor del área', 'Grupo de edição do setor'], ['Administrador local', 'Administrador local']], answer: 0,
          feedback: ['El mínimo privilegio cubre la tarea aprobada y reduce cambios accidentales.', 'O privilégio mínimo atende à tarefa aprovada e reduz alterações acidentais.'] }
      ]
    },
    {
      id: 'win-process', lab: 'task',
      title: ['Procesos y tareas bloqueadas', 'Processos e tarefas travadas'],
      what: ['Un proceso es una instancia en ejecución de un programa. Windows le asigna un identificador (PID) y recursos.', 'Um processo é uma instância de um programa em execução. O Windows atribui a ele um identificador (PID) e recursos.'],
      why: ['Localizar la instancia afectada ayuda a recuperar el equipo sin interrumpir otras aplicaciones.', 'Localizar a instância afetada ajuda a recuperar o computador sem interromper outros aplicativos.'],
      how: ['El sistema reparte tiempo de CPU entre hilos de ejecución. Una ventana puede dejar de responder mientras espera al disco, aun con poco uso de CPU.', 'O sistema divide o tempo da CPU entre threads de execução. Uma janela pode parar de responder enquanto aguarda o disco, mesmo com pouco uso de CPU.'],
      daily: ['Una caja queda esperando una autorización aunque el cajero esté libre.', 'Um caixa fica esperando uma autorização mesmo com o atendente livre.'],
      job: ['Un editor se congela durante una exportación. La barra avanza lentamente y hay cambios sin guardar.', 'Um editor trava durante uma exportação. A barra avança devagar e há alterações não salvas.'],
      steps: [
        ['Revisa el nombre, el PID, la respuesta y varias muestras de consumo.', 'Confira o nome, o PID, a resposta e várias amostras de consumo.'],
        ['Pregunta si hay una operación en curso. Conserva los cambios antes de intervenir.', 'Pergunte se há uma operação em andamento. Salve as alterações antes de intervir.'],
        ['Prefiere el cierre normal de la aplicación y confirma que el equipo responde.', 'Dê preferência ao fechamento normal do aplicativo e confirme se o computador responde.']
      ],
      mistake: ['Finalizar un proceso del sistema solo porque encabeza la lista.', 'Finalizar um processo do sistema só porque aparece no topo da lista.'],
      practice: ['Separa un pico de consumo de un bloqueo. Resuelve la lentitud sin perder el documento.', 'Diferencie um pico de consumo de um travamento. Resolva a lentidão sem perder o documento.'],
      quiz: [
        { q: ['La exportación avanza y usa CPU. ¿Qué haces?', 'A exportação avança e usa CPU. Como agir?'],
          options: [['Finalizar el PID más alto', 'Finalizar o maior PID'], ['Reiniciar el equipo', 'Reiniciar o computador'], ['Confirmar el avance y observar', 'Confirmar o avanço e acompanhar']], answer: 2,
          feedback: ['Una carga alta puede ser normal durante un trabajo útil. Comprueba la tendencia y el impacto.', 'Carga alta pode ser normal durante um trabalho útil. Verifique a tendência e o impacto.'] },
        { q: ['Dos instancias tienen el mismo nombre. ¿Qué las distingue mientras se ejecutan?', 'Duas instâncias têm o mesmo nome. O que as diferencia durante a execução?'],
          options: [['PID', 'PID'], ['Extensión .exe', 'Extensão .exe'], ['Versión del programa', 'Versão do programa']], answer: 0,
          feedback: ['El PID identifica al proceso activo. Si vuelve a abrirse, comprueba el PID de nuevo.', 'O PID identifica o processo ativo. Se ele for reaberto, confira o PID novamente.'] }
      ]
    },
    {
      id: 'win-service', lab: 'powershell',
      title: ['Servicios con PowerShell', 'Serviços com PowerShell'],
      what: ['Un servicio trabaja en segundo plano. PowerShell permite consultar su estado y ejecutar acciones con comandos de tipo verbo-sustantivo.', 'Um serviço trabalha em segundo plano. O PowerShell permite consultar seu estado e executar ações com comandos do tipo verbo-substantivo.'],
      why: ['Un servicio detenido puede afectar a varias aplicaciones. Saber consultarlo evita reiniciar todo el equipo.', 'Um serviço parado pode afetar vários aplicativos. Saber consultá-lo evita reiniciar o computador inteiro.'],
      how: ['El administrador de servicios controla inicio, detención y dependencias. Get-Service devuelve objetos con nombre y estado actual. El tipo de inicio define cuándo debe arrancar.', 'O gerenciador de serviços controla início, parada e dependências. Get-Service retorna objetos com nome e estado atual. O tipo de inicialização define quando o serviço deve iniciar.'],
      daily: ['La recepción sigue recibiendo paquetes aunque cierres tu oficina.', 'A recepção continua recebendo pacotes mesmo quando você fecha a sala.'],
      job: ['La cola de impresión depende de Spooler. La búsqueda de Windows usa WSearch. Verifica cuál corresponde al síntoma.', 'A fila de impressão depende do Spooler. A pesquisa do Windows usa o WSearch. Confira qual deles corresponde ao sintoma.'],
      steps: [
        ['Consulta Get-Service Spooler o Get-Service WSearch según el caso.', 'Consulte Get-Service Spooler ou Get-Service WSearch conforme o caso.'],
        ['Si indica Stopped y el procedimiento lo autoriza, usa Start-Service con el nombre correcto en la simulación.', 'Se indicar Stopped e o procedimento autorizar, use Start-Service com o nome correto na simulação.'],
        ['Confirma Running con otra consulta y prueba la función afectada.', 'Confirme Running com outra consulta e teste a função afetada.']
      ],
      mistake: ['Suponer que todo servicio detenido está averiado. Algunos se inician bajo demanda.', 'Presumir que todo serviço parado está com defeito. Alguns iniciam sob demanda.'],
      practice: ['Consulta el servicio indicado, recupera solo ese componente y vuelve a leer su estado.', 'Consulte o serviço indicado, recupere apenas esse componente e verifique o estado novamente.'],
      quiz: [
        { q: ['Necesitas evidencia previa de la cola de impresión. ¿Qué usas?', 'Precisa de evidência prévia da fila de impressão. O que usar?'],
          options: [['Start-Service Spooler', 'Start-Service Spooler'], ['Get-Service Spooler', 'Get-Service Spooler'], ['Get-Service WSearch', 'Get-Service WSearch']], answer: 1,
          feedback: ['Get-Service consulta el estado sin alterarlo. Spooler corresponde a impresión.', 'Get-Service consulta o estado sem alterá-lo. Spooler corresponde à impressão.'] },
        { q: ['Spooler indica Running, pero el informe sigue en cola. ¿Qué falta?', 'Spooler indica Running, mas o relatório continua na fila. O que falta?'],
          options: [['Activar WSearch', 'Ativar WSearch'], ['Cerrar el ticket', 'Encerrar o chamado'], ['Comprobar cola y dispositivo', 'Verificar fila e dispositivo']], answer: 2,
          feedback: ['Un servicio activo cubre una parte del recorrido. Hay que validar la salida impresa.', 'Um serviço ativo cobre parte do caminho. É preciso validar a saída impressa.'] }
      ]
    },
    {
      id: 'win-print', lab: 'printer',
      title: ['Controladores y colas de impresión', 'Drivers e filas de impressão'],
      what: ['Un controlador adapta las instrucciones del sistema al dispositivo. La cola conserva trabajos pendientes y su estado.', 'Um driver adapta as instruções do sistema ao dispositivo. A fila mantém trabalhos pendentes e seu estado.'],
      why: ['Distinguir controlador, cola y conexión ayuda a elegir una corrección con el menor impacto.', 'Distinguir driver, fila e conexão ajuda a escolher uma correção com o menor impacto.'],
      how: ['El programa envía un trabajo al sistema de impresión. El controlador prepara los datos y la cola los entrega al destino configurado cuando está disponible.', 'O programa envia um trabalho ao sistema de impressão. O driver prepara os dados e a fila os entrega ao destino configurado quando disponível.'],
      daily: ['Una cocina prepara pedidos en orden. Si falla la entrega se acumulan pedidos aunque el menú sea correcto.', 'Uma cozinha prepara pedidos em ordem. Se a entrega falhar, os pedidos se acumulam mesmo com o cardápio correto.'],
      job: ['Tras cambiar de modelo, una impresora genera símbolos extraños aunque recibe el trabajo. Contrasta modelo y versión del controlador.', 'Após a troca de modelo, uma impressora gera símbolos estranhos embora receba o trabalho. Compare modelo e versão do driver.'],
      steps: [
        ['Confirma destino, estado físico, conexión y si otros imprimen.', 'Confirme o destino, o estado físico, a conexão e se outras pessoas imprimem.'],
        ['Revisa pausas y errores en la cola. Si procede, compara el controlador con el homologado para ese modelo.', 'Verifique pausas e erros na fila. Se necessário, compare o driver com o homologado para esse modelo.'],
        ['Corrige el punto identificado y valida una página de prueba sin datos personales.', 'Corrija o ponto identificado e valide uma página de teste sem dados pessoais.']
      ],
      mistake: ['Vaciar una cola compartida puede borrar trabajos ajenos.', 'Esvaziar uma fila compartilhada pode apagar trabalhos de outras pessoas.'],
      practice: ['Localiza la interrupción y comprueba la entrega de una página después de la corrección.', 'Localize a interrupção e confira a entrega de uma página após a correção.'],
      quiz: [
        { q: ['La cola local indica pausa y los colegas imprimen. ¿Qué probar con autorización?', 'A fila local indica pausa e os colegas imprimem. O que testar com autorização?'],
          options: [['Reanudar la cola local', 'Retomar a fila local'], ['Cambiar la IP del equipo', 'Trocar o IP do computador'], ['Reiniciar el servidor', 'Reiniciar o servidor']], answer: 0,
          feedback: ['El síntoma local y la pausa justifican probar primero esa cola.', 'O sintoma local e a pausa justificam testar essa fila primeiro.'] },
        { q: ['Solo el equipo con el controlador antiguo imprime caracteres ilegibles. ¿Qué comparar?', 'Só o computador com driver antigo imprime caracteres ilegíveis. O que comparar?'],
          options: [['Contraseña de dominio', 'Senha de domínio'], ['Modelo y controlador homologado', 'Modelo e driver homologado'], ['Tiempo de concesión DHCP', 'Tempo de concessão DHCP']], answer: 1,
          feedback: ['El trabajo llega al destino. Un controlador incompatible puede preparar datos que el nuevo modelo interpreta mal.', 'O trabalho chega ao destino. Um driver incompatível pode preparar dados que o novo modelo interpreta mal.'] }
      ]
    },
    {
      id: 'win-cmd', lab: 'windows',
      title: ['CMD y evidencias de conectividad', 'CMD e evidências de conectividade'],
      what: ['CMD es el intérprete de comandos de Windows. Cada herramienta admite sus propios argumentos y devuelve un resultado que puedes registrar.', 'CMD é o interpretador de comandos do Windows. Cada ferramenta aceita seus próprios argumentos e retorna um resultado que você pode registrar.'],
      why: ['Una secuencia corta de consultas permite reproducir el diagnóstico y compartir datos útiles con N2.', 'Uma sequência curta de consultas permite reproduzir o diagnóstico e compartilhar dados úteis com o N2.'],
      how: ['ipconfig /all muestra la configuración de cada adaptador. ping envía solicitudes de eco ICMP. nslookup pregunta al servidor DNS qué dirección corresponde a un nombre.', 'ipconfig /all mostra a configuração de cada adaptador. ping envia solicitações de eco ICMP. nslookup pergunta ao servidor DNS qual endereço corresponde a um nome.'],
      daily: ['Revisa tu dirección, comprueba si contestan al teléfono y consulta la guía por separado.', 'Confira seu endereço, veja se atendem ao telefone e consulte a lista telefônica separadamente.'],
      job: ['Una oficina informa que el portal falla. Necesitas separar configuración local, alcance de la red y consulta del nombre.', 'Um escritório informa que o portal falha. Você precisa separar configuração local, alcance da rede e consulta do nome.'],
      steps: [
        ['Usa ipconfig /all y elige el adaptador activo. Anota IP, puerta de enlace y DNS.', 'Use ipconfig /all e escolha o adaptador ativo. Anote IP, gateway e DNS.'],
        ['Prueba ping con la dirección de la puerta de enlace indicada.', 'Teste ping com o endereço do gateway indicado.'],
        ['Ejecuta nslookup ejemplo.com y luego ping ejemplo.com. Contrasta ambos resultados.', 'Execute nslookup ejemplo.com e depois ping ejemplo.com. Compare os dois resultados.']
      ],
      mistake: ['Un parámetro inválido es un error de sintaxis. Un eco sin respuesta también puede deberse a filtrado.', 'Um parâmetro inválido é um erro de sintaxe. Um eco sem resposta também pode ocorrer por filtragem.'],
      practice: ['Ejecuta help en la terminal simulada. Recoge una salida válida por capa y confirma el resultado tras la intervención.', 'Execute help no terminal simulado. Obtenha uma saída válida por camada e confirme o resultado após a intervenção.'],
      quiz: [
        { q: ['ipconfig /foo devuelve ayuda. ¿Qué has probado?', 'ipconfig /foo retorna ajuda. O que você comprovou?'],
          options: [['Falta una IP', 'Falta um IP'], ['Falló el DNS', 'O DNS falhou'], ['El argumento es inválido', 'O argumento é inválido']], answer: 2,
          feedback: ['Repite con ipconfig /all. La ayuda por sí sola no aporta datos sobre el adaptador.', 'Repita com ipconfig /all. A ajuda por si só não fornece dados sobre o adaptador.'] },
        { q: ['Un sitio abre, pero ping por IP agota el tiempo. ¿Qué concluyes?', 'Um site abre, mas o ping por IP expira. O que concluir?'],
          options: [['El eco puede estar filtrado', 'O eco pode estar sendo filtrado'], ['El sitio está caído', 'O site está fora do ar'], ['El DNS devolvió un error', 'O DNS retornou erro']], answer: 0,
          feedback: ['El navegador y el eco prueban protocolos distintos. Conserva ambos resultados.', 'O navegador e o eco testam protocolos distintos. Guarde os dois resultados.'] }
      ]
    }
  ]
});
