'use strict';

Course.push({
  id: 'auto', start: 65, end: 75,
  title: ['Automatización y scripting', 'Automação e scripts'],
  lessons: [
    {
      id: 'auto-pipe', lab: 'powershell',
      title: ['Objetos y filtros en PowerShell', 'Objetos e filtros no PowerShell'],
      what: ['Un objeto reúne propiedades de un elemento. La tubería | pasa objetos entre comandos para consultarlos, filtrarlos o usarlos en una acción.', 'Um objeto reúne propriedades de um item. O pipeline | passa objetos entre comandos para consultar, filtrar ou usar em uma ação.'],
      why: ['Filtrar por propiedades reduce errores de lectura y permite repetir un diagnóstico en varios equipos.', 'Filtrar por propriedades reduz erros de leitura e permite repetir um diagnóstico em vários computadores.'],
      how: ['Get-Service produce un objeto por servicio. Where-Object Status -eq Stopped deja pasar los objetos cuyo estado coincide. -eq representa igualdad.', 'Get-Service gera um objeto por serviço. Where-Object Status -eq Stopped deixa passar os objetos cujo estado corresponde. -eq representa igualdade.'],
      daily: ['Es como filtrar una planilla por la columna Estado y conservar las demás columnas de cada fila.', 'É como filtrar uma planilha pela coluna Estado e manter as demais colunas de cada linha.'],
      job: ['En una guardia, quieres saber qué servicios están detenidos y cuál de ellos afecta al trabajo reportado.', 'Em um plantão, você quer saber quais serviços estão parados e qual deles afeta a tarefa relatada.'],
      steps: [
        ['Consulta Get-Service y ubica Name y Status.', 'Consulte Get-Service e localize Name e Status.'],
        ['Ejecuta Get-Service | Where-Object Status -eq Stopped y contrasta con la lista completa.', 'Execute Get-Service | Where-Object Status -eq Stopped e compare com a lista completa.'],
        ['Repite con Running y explica qué elementos quedaron fuera de cada consulta.', 'Repita com Running e explique quais itens ficaram fora de cada consulta.']
      ],
      mistake: ['Enviar toda la lista filtrada a una acción cuando solo se autorizó un servicio.', 'Enviar toda a lista filtrada para uma ação quando apenas um serviço foi autorizado.'],
      practice: ['Compara los filtros Stopped y Running antes y después de restaurar el servicio indicado.', 'Compare os filtros Stopped e Running antes e depois de restaurar o serviço indicado.'],
      quiz: [
        { q: ['¿Qué devuelve Get-Service | Where-Object Status -eq Running?', 'O que retorna Get-Service | Where-Object Status -eq Running?'],
          options: [['Servicios detenidos', 'Serviços parados'], ['Servicios en ejecución', 'Serviços em execução'], ['Todos los procesos', 'Todos os processos']], answer: 1,
          feedback: ['El primer comando obtiene servicios y el filtro conserva los que tienen estado Running.', 'O primeiro comando obtém serviços e o filtro mantém os que têm estado Running.'] },
        { q: ['Tras la reparación el filtro Stopped queda vacío sin error. ¿Cómo comprobar el objetivo?', 'Após o reparo o filtro Stopped fica vazio sem erro. Como conferir o alvo?'],
          options: [['Consultar el nombre del servicio y su estado', 'Consultar o nome do serviço e seu estado'], ['Iniciar todos los servicios', 'Iniciar todos os serviços'], ['Asumir que se borró el servicio', 'Presumir que o serviço foi apagado']], answer: 0,
          feedback: ['Una lista vacía indica que ningún objeto devuelto coincidió. Confirma el elemento concreto por nombre.', 'Uma lista vazia indica que nenhum objeto retornado correspondeu. Confirme o item específico pelo nome.'] }
      ]
    },
    {
      id: 'auto-if', lab: 'powershell',
      title: ['Variables, condiciones y repetición', 'Variáveis, condições e repetição'],
      what: ['Una variable guarda un valor. if ejecuta un bloque cuando se cumple una condición. foreach recorre elementos de una colección.', 'Uma variável guarda um valor. if executa um bloco quando uma condição é satisfeita. foreach percorre itens de uma coleção.'],
      why: ['Un mismo procedimiento puede consultar varios servicios y actuar solo si el estado actual lo requiere.', 'Um mesmo procedimento pode consultar vários serviços e agir só quando o estado atual exigir.'],
      how: ['En PowerShell, $name guarda un nombre y (Get-Service $name).Status obtiene su estado. Cada vuelta de foreach asigna a la variable el siguiente elemento de la lista.', 'No PowerShell, $name guarda um nome e (Get-Service $name).Status obtém seu estado. Cada volta de foreach atribui à variável o próximo item da lista.'],
      daily: ['Al recorrer las salas en el cierre, apagas una luz únicamente cuando sigue encendida.', 'Ao percorrer as salas no fim do dia, você apaga uma luz apenas se ainda estiver acesa.'],
      job: ['Lee este inventario de dos servicios e identifica cuántas consultas hará. foreach ($name in "Spooler","WSearch") { Get-Service $name }', 'Leia este inventário de dois serviços e identifique quantas consultas serão feitas. foreach ($name in "Spooler","WSearch") { Get-Service $name }'],
      steps: [
        ['Asigna el nombre indicado en el caso, por ejemplo $name = "WSearch".', 'Atribua o nome indicado no caso, por exemplo $name = "WSearch".'],
        ['Traza qué ocurre con if ((Get-Service $name).Status -eq "Stopped") { Start-Service $name } en cada estado.', 'Analise o que ocorre com if ((Get-Service $name).Status -eq "Stopped") { Start-Service $name } em cada estado.'],
        ['Consulta de nuevo el servicio. Con Running, identifica por qué se omitiría el bloque.', 'Consulte o serviço novamente. Com Running, identifique por que o bloco seria ignorado.']
      ],
      mistake: ['Confundir asignación (=) con comparación (-eq) o probar el cambio sobre una lista sin autorización.', 'Confundir atribuição (=) com comparação (-eq) ou testar a mudança em uma lista sem autorização.'],
      practice: ['Predice la rama de la condición para el servicio del laboratorio. Contrasta tu predicción con las consultas antes y después de la acción.', 'Preveja o ramo da condição para o serviço do laboratório. Compare sua previsão com as consultas antes e depois da ação.'],
      quiz: [
        { q: ['El servicio ya está Running y la condición exige Stopped. ¿Qué ocurre?', 'O serviço já está Running e a condição exige Stopped. O que ocorre?'],
          options: [['Se reinicia', 'É reiniciado'], ['Se detiene', 'É parado'], ['Se omite el arranque', 'O início é ignorado']], answer: 2,
          feedback: ['La comparación devuelve falso y se omite el cuerpo del if.', 'A comparação retorna falso e o corpo do if é ignorado.'] },
        { q: ['Un foreach recorre cuatro servicios y dos están Stopped. Si solo informa los detenidos, ¿cuántas consultas y avisos hace?', 'Um foreach percorre quatro serviços e dois estão Stopped. Se só informa os parados, quantas consultas e avisos faz?'],
          options: [['4 y 2', '4 e 2'], ['2 y 2', '2 e 2'], ['4 y 4', '4 e 4']], answer: 0,
          feedback: ['El bucle consulta cada elemento. La condición restringe los avisos a dos coincidencias.', 'O laço consulta cada item. A condição restringe os avisos a duas correspondências.'] }
      ]
    },
    {
      id: 'auto-check', lab: 'powershell',
      title: ['Vista previa y control de errores', 'Simulação e tratamento de erros'],
      what: ['Una operación idempotente deja el mismo estado deseado al repetirse. Los controles de error permiten detener un cambio cuando falta información.', 'Uma operação idempotente mantém o mesmo estado desejado ao ser repetida. O tratamento de erros permite interromper uma mudança quando faltam informações.'],
      why: ['Un script de guardia debe poder repetirse tras una interrupción sin duplicar efectos ni registrar éxitos falsos.', 'Um script de plantão precisa poder ser repetido após uma interrupção sem duplicar efeitos nem registrar falsos sucessos.'],
      how: ['En comandos compatibles, -WhatIf describe el cambio previsto. En un script, try ejecuta la operación y catch atiende un error terminante. -ErrorAction Stop permite capturar también errores no terminantes de esa orden.', 'Em comandos compatíveis, -WhatIf descreve a mudança prevista. Em um script, try executa a operação e catch trata um erro de terminação. -ErrorAction Stop permite capturar também erros não terminantes daquele comando.'],
      daily: ['Ver la vista previa de una impresión permite revisar la salida antes de gastar papel.', 'Ver a prévia de uma impressão permite revisar a saída antes de gastar papel.'],
      job: ['Lee el flujo de consulta. try { Get-Service WSearch -ErrorAction Stop } catch { "Revisar" }. Si no se encuentra el servicio, se señala la revisión.', 'Leia o fluxo de consulta. try { Get-Service WSearch -ErrorAction Stop } catch { "Revisar" }. Se o serviço não for encontrado, a revisão é indicada.'],
      steps: [
        ['Registra el estado inicial y confirma el nombre aprobado.', 'Registre o estado inicial e confirme o nome aprovado.'],
        ['Prueba Start-Service -Name WSearch -WhatIf adaptando el nombre al caso. Vuelve a consultar el estado.', 'Teste Start-Service -Name WSearch -WhatIf ajustando o nome ao caso. Consulte o estado novamente.'],
        ['Ejecuta el cambio delegado solo si procede. Verifica y documenta estado final o error.', 'Execute a mudança delegada só se necessário. Verifique e documente o estado final ou erro.']
      ],
      mistake: ['Contar una vista previa como ejecución exitosa o reintentar indefinidamente ante una denegación.', 'Contar uma simulação como execução bem-sucedida ou tentar indefinidamente diante de uma negativa.'],
      practice: ['Usa -WhatIf, verifica que nada cambió y compara con la ejecución autorizada en el simulador.', 'Use -WhatIf, verifique que nada mudou e compare com a execução autorizada no simulador.'],
      quiz: [
        { q: ['¿Qué esperas al consultar un servicio detenido justo después de Start-Service con -WhatIf?', 'O que esperar ao consultar um serviço parado logo após Start-Service com -WhatIf?'],
          options: [['Running', 'Running'], ['Stopped', 'Stopped'], ['Servicio eliminado', 'Serviço removido']], answer: 1,
          feedback: ['La vista previa describe la acción y mantiene el estado inicial.', 'A prévia descreve a ação e mantém o estado inicial.'] },
        { q: ['La consulta de estado falla por permisos. ¿Qué debería hacer el script?', 'A consulta de estado falha por permissão. O que o script deve fazer?'],
          options: [['Suponer que está detenido', 'Presumir que está parado'], ['Informar éxito', 'Informar sucesso'], ['Registrar el error y omitir el cambio', 'Registrar o erro e ignorar a mudança']], answer: 2,
          feedback: ['Estado desconocido y servicio detenido son situaciones diferentes. Informa el fallo para revisión.', 'Estado desconhecido e serviço parado são situações diferentes. Informe a falha para revisão.'] }
      ]
    }
  ]
});

Course.push({
  id: 'ops', start: 75, end: 85,
  title: ['Monitorización y administración', 'Monitoramento e administração'],
  lessons: [
    {
      id: 'ops-baseline', lab: 'monitor',
      title: ['Métricas, línea base y p95', 'Métricas, linha de base e p95'],
      what: ['Una métrica mide un aspecto del sistema. La línea base resume su comportamiento habitual en condiciones comparables.', 'Uma métrica mede um aspecto do sistema. A linha de base resume o comportamento habitual em condições comparáveis.'],
      why: ['Comparar una alerta con el tráfico y el horario habituales ayuda a distinguir un pico esperado de una degradación.', 'Comparar um alerta com o tráfego e o horário habituais ajuda a distinguir um pico esperado de uma degradação.'],
      how: ['La tasa de errores divide solicitudes fallidas entre solicitudes totales. El percentil 95 de latencia es el tiempo que cubre aproximadamente al 95 % de las respuestas más rápidas.', 'A taxa de erros divide solicitações com falha pelo total de solicitações. O percentil 95 de latência é o tempo que abrange aproximadamente os 95% de respostas mais rápidas.'],
      daily: ['Una fila que suele tardar 3 minutos a las 9 h merece atención si hoy tarda 20 minutos a esa hora.', 'Uma fila que costuma levar 3 minutos às 9h merece atenção se hoje leva 20 minutos nesse horário.'],
      job: ['El p95 sube de 180 ms a 2,8 s y aparecen errores HTTP 503. Comprueba si los usuarios pueden facturar.', 'O p95 sobe de 180 ms para 2,8 s e aparecem erros HTTP 503. Verifique se os usuários conseguem faturar.'],
      steps: [
        ['Anota unidad, ventana de tiempo, número de muestras y servicio.', 'Registre unidade, janela de tempo, número de amostras e serviço.'],
        ['Compara valores en la misma unidad. 2,8 segundos equivalen a 2800 milisegundos.', 'Compare valores na mesma unidade. 2,8 segundos equivalem a 2800 milissegundos.'],
        ['Correlaciona con eventos y efecto en el usuario. Repite la medición tras la intervención.', 'Correlacione com eventos e efeito no usuário. Repita a medição após a intervenção.']
      ],
      mistake: ['Comparar porcentajes sin conocer el total de solicitudes o interpretar el p95 como promedio.', 'Comparar percentuais sem conhecer o total de solicitações ou interpretar o p95 como média.'],
      practice: ['Lee la referencia y la muestra de guardia. Expresa la diferencia en la misma unidad y confirma si coincide con impacto real.', 'Leia a referência e a amostra do plantão. Expresse a diferença na mesma unidade e confirme se coincide com impacto real.'],
      quiz: [
        { q: ['De 200 solicitudes, 14 fallan. ¿Cuál es la tasa de error?', 'De 200 solicitações, 14 falham. Qual a taxa de erro?'],
          options: [['7 %', '7%'], ['14 %', '14%'], ['93 %', '93%']], answer: 0,
          feedback: ['Divide 14 entre 200 y multiplica por 100. El 93 % corresponde a las que no fallaron.', 'Divida 14 por 200 e multiplique por 100. Os 93% correspondem às que não falharam.'] },
        { q: ['Un p95 de 500 ms indica que aproximadamente…', 'Um p95 de 500 ms indica que aproximadamente…'],
          options: [['Cada respuesta tarda 500 ms', 'Cada resposta leva 500 ms'], ['El 95 % tarda hasta 500 ms', '95% levam até 500 ms'], ['El 95 % falla', '95% falham']], answer: 1,
          feedback: ['El percentil describe la distribución de tiempos. La tasa de fallos se mide aparte.', 'O percentil descreve a distribuição de tempos. A taxa de falhas é medida separadamente.'] }
      ]
    },
    {
      id: 'ops-change', lab: 'linux',
      title: ['Cambios y reversión', 'Mudanças e reversão'],
      what: ['Un cambio controlado define objetivo, responsable, alcance, ventana, pruebas y una forma de volver a un estado conocido.', 'Uma mudança controlada define objetivo, responsável, escopo, janela, testes e uma forma de voltar a um estado conhecido.'],
      why: ['Permite intervenir en infraestructura compartida con un límite claro de riesgo y tiempo.', 'Permite intervir em infraestrutura compartilhada com um limite claro de risco e tempo.'],
      how: ['Se registra el estado inicial. El plan establece cuándo continuar y cuándo detenerse. Si una validación crítica falla, el responsable activa la reversión prevista y verifica de nuevo.', 'Registra-se o estado inicial. O plano define quando prosseguir e quando parar. Se uma validação crítica falhar, o responsável aciona a reversão prevista e verifica novamente.'],
      daily: ['Antes de cambiar la distribución de una sala haces una foto y reservas tiempo para dejarla como estaba.', 'Antes de mudar a disposição de uma sala você tira uma foto e reserva tempo para deixá-la como estava.'],
      job: ['Tras una ventana de mantenimiento faltó el arranque de una unidad. La nota de turno autoriza solo recuperarla y comprobar el servicio.', 'Após uma janela de manutenção faltou iniciar uma unidade. A nota de plantão autoriza apenas recuperá-la e verificar o serviço.'],
      steps: [
        ['Comprueba la aprobación, la ventana, el estado anterior y quién puede revertir.', 'Confira a aprovação, a janela, o estado anterior e quem pode reverter.'],
        ['Ejecuta el paso delegado y registra hora y salida sin ampliar el alcance.', 'Execute a etapa delegada e registre horário e saída sem ampliar o escopo.'],
        ['Compara la prueba funcional con el criterio pactado. Si falla, informa y sigue el plan de reversión.', 'Compare o teste funcional com o critério acordado. Se falhar, informe e siga o plano de reversão.']
      ],
      mistake: ['Seguir improvisando cambios cuando ya se alcanzó el límite de reversión.', 'Continuar improvisando mudanças após atingir o limite de reversão.'],
      practice: ['Lee la nota y el diario en Linux. Identifica el cambio autorizado, ejecútalo y contrasta el estado con una prueba funcional.', 'Leia a nota e o diário no Linux. Identifique a mudança autorizada, execute-a e compare o estado com um teste funcional.'],
      quiz: [
        { q: ['La ventana termina a las 22 h y la reversión tarda 20 minutos. Sin margen extra, ¿cuál es el límite para iniciarla?', 'A janela termina às 22h e a reversão leva 20 minutos. Sem margem extra, qual é o limite para iniciá-la?'],
          options: [['22:20', '22h20'], ['22:00', '22h00'], ['21:40', '21h40']], answer: 2,
          feedback: ['Reserva el tiempo de reversión antes del cierre. En un cambio real incluye además validación y margen.', 'Reserve o tempo de reversão antes do encerramento. Em uma mudança real inclua também validação e margem.'] },
        { q: ['La intervención aprobada terminó. ¿Qué anotar antes de cerrar?', 'A intervenção aprovada terminou. O que registrar antes de encerrar?'],
          options: [['Estado previo, acción, hora y prueba funcional', 'Estado anterior, ação, horário e teste funcional'], ['Solo la hora final', 'Apenas o horário final'], ['Solo el nombre del técnico', 'Apenas o nome do técnico']], answer: 0,
          feedback: ['La secuencia permite reconstruir el cambio y comprobar su resultado.', 'A sequência permite reconstruir a mudança e verificar o resultado.'] }
      ]
    },
    {
      id: 'ops-restore', lab: 'tickets',
      title: ['Copias, restauración, RPO y RTO', 'Backup, restauração, RPO e RTO'],
      what: ['Una copia de seguridad conserva datos recuperables. RPO expresa cuánta pérdida de datos en tiempo es tolerable. RTO fija el objetivo de tiempo para recuperar el servicio.', 'Um backup mantém dados recuperáveis. RPO expressa a perda tolerável de dados em tempo. RTO define a meta de tempo para recuperar o serviço.'],
      why: ['Ayuda a plantear la urgencia real y distinguir disponibilidad del sistema de integridad de sus datos.', 'Ajuda a avaliar a urgência real e distinguir disponibilidade do sistema de integridade dos dados.'],
      how: ['Una restauración de prueba recupera una versión aislada y verifica archivos, permisos y consistencia. Compara la antigüedad del punto recuperado con el RPO y la duración de la recuperación con el RTO.', 'Uma restauração de teste recupera uma versão isolada e verifica arquivos, permissões e consistência. Compare a idade do ponto recuperado com o RPO e a duração da recuperação com o RTO.'],
      daily: ['Sincronizar un borrado entre dos teléfonos puede borrar las dos copias. Un historial recuperable permite volver a una fecha anterior.', 'Sincronizar uma exclusão entre dois celulares pode apagar as duas cópias. Um histórico recuperável permite voltar a uma data anterior.'],
      job: ['La caída empezó a las 14 h. Con RPO de 30 minutos y RTO de 2 horas, se necesita un punto de las 13:30 o posterior y recuperar hasta las 16 h.', 'A queda começou às 14h. Com RPO de 30 minutos e RTO de 2 horas, é preciso um ponto das 13h30 ou posterior e recuperação até as 16h.'],
      steps: [
        ['Registra la hora del incidente, recurso y última versión conocida como válida.', 'Registre o horário do incidente, o recurso e a última versão conhecida como válida.'],
        ['Calcula los dos objetivos y escala al responsable de copias con el alcance aprobado.', 'Calcule os dois objetivos e encaminhe ao responsável por backups com o escopo aprovado.'],
        ['Pide prueba aislada y validación del propietario antes de reemplazar datos en uso.', 'Peça teste isolado e validação do proprietário antes de substituir dados em uso.']
      ],
      mistake: ['Confundir la ejecución satisfactoria de una copia con una recuperación comprobada.', 'Confundir a conclusão bem-sucedida de um backup com uma recuperação comprovada.'],
      practice: ['Registra el incidente simulado y toma su hora inicial. En una nota de práctica, calcula el punto mínimo para RPO de 15 minutos y el límite de RTO de 1 hora.', 'Registre o incidente simulado e use seu horário inicial. Em uma nota de exercício, calcule o ponto mínimo para RPO de 15 minutos e o limite de RTO de 1 hora.'],
      quiz: [
        { q: ['Caída a las 11 h, última copia recuperable a las 10:20 y RPO de 30 minutos. ¿Qué ocurre?', 'Queda às 11h, último backup recuperável às 10h20 e RPO de 30 minutos. O que ocorre?'],
          options: [['Se cumple el RPO', 'O RPO é cumprido'], ['Se excede el RPO por 10 minutos', 'O RPO é excedido em 10 minutos'], ['El RTO se excede por 40 minutos', 'O RTO é excedido em 40 minutos']], answer: 1,
          feedback: ['El punto recuperable queda 40 minutos antes del fallo y solo se toleran 30.', 'O ponto recuperável está 40 minutos antes da falha e só se toleram 30.'] },
        { q: ['La recuperación tardó 70 minutos con un RTO de una hora. ¿Qué reportas?', 'A recuperação levou 70 minutos com RTO de uma hora. O que informar?'],
          options: [['RPO excedido', 'RPO excedido'], ['RTO cumplido', 'RTO cumprido'], ['RTO excedido en 10 minutos', 'RTO excedido em 10 minutos']], answer: 2,
          feedback: ['El RTO mide cuánto se tarda en recuperar. Aquí se superó el objetivo de 60 minutos.', 'O RTO mede quanto tempo leva a recuperação. Aqui a meta de 60 minutos foi ultrapassada.'] }
      ]
    }
  ]
});

Course.push({
  id: 'soc', start: 85, end: 100,
  title: ['Ciberseguridad defensiva y SOC N1', 'Segurança defensiva e SOC N1'],
  lessons: [
    {
      id: 'soc-cia', lab: 'ad',
      title: ['Confidencialidad, integridad y disponibilidad', 'Confidencialidade, integridade e disponibilidade'],
      what: ['La confidencialidad limita quién ve la información. La integridad protege su exactitud y la disponibilidad permite usarla cuando hace falta.', 'A confidencialidade limita quem vê a informação. A integridade protege sua exatidão e a disponibilidade permite usá-la quando necessário.'],
      why: ['Identificar la propiedad afectada permite elegir medidas de protección y describir el impacto en un informe.', 'Identificar a propriedade afetada ajuda a escolher medidas de proteção e descrever o impacto em um relatório.'],
      how: ['Los permisos restringen la lectura y escritura. El historial de cambios ayuda a detectar modificaciones. Las copias probadas y la redundancia ayudan a recuperar el servicio.', 'Permissões restringem a leitura e a gravação. O histórico de mudanças ajuda a detectar alterações. Backups testados e redundância ajudam a recuperar o serviço.'],
      daily: ['Un expediente debe estar reservado a su titular, mostrar datos correctos y poder consultarse durante la cita.', 'Um prontuário precisa ficar restrito a quem tem autorização, conter dados corretos e estar disponível na consulta.'],
      job: ['Una cuenta bloqueada impide trabajar. Dar acceso sin validar al solicitante podría exponer datos de terceros.', 'Uma conta bloqueada impede o trabalho. Liberar o acesso sem validar o solicitante poderia expor dados de terceiros.'],
      steps: [
        ['Identifica qué datos o función necesita la persona y qué propiedad está en riesgo.', 'Identifique quais dados ou função a pessoa precisa e qual propriedade está em risco.'],
        ['Verifica la identidad y la autorización antes de tocar la cuenta.', 'Confira a identidade e a autorização antes de intervir na conta.'],
        ['Restaura solo el acceso aprobado. Registra la evidencia sin copiar información privada.', 'Restaure apenas o acesso aprovado. Registre a evidência sem copiar informações privadas.']
      ],
      mistake: ['Resolver la indisponibilidad compartiendo una credencial de otra persona.', 'Resolver a indisponibilidade compartilhando a credencial de outra pessoa.'],
      practice: ['En el caso de identidad, recupera el acceso conservando la confidencialidad y explica cómo verificarías la integridad del registro.', 'No caso de identidade, recupere o acesso preservando a confidencialidade e explique como verificaria a integridade do registro.'],
      quiz: [
        { q: ['Una hoja de nómina aparece en una carpeta abierta a toda la empresa. ¿Qué se afecta directamente?', 'Uma folha de pagamento aparece em uma pasta aberta a toda a empresa. Qual propriedade é afetada diretamente?'],
          options: [['Disponibilidad', 'Disponibilidade'], ['Confidencialidad', 'Confidencialidade'], ['Rendimiento', 'Desempenho']], answer: 1,
          feedback: ['Hay acceso de lectura fuera del grupo permitido. Informa por el canal autorizado sin difundir la hoja.', 'Há acesso de leitura fora do grupo permitido. Informe pelo canal autorizado sem divulgar a planilha.'] },
        { q: ['Un importe cambia sin aprobación y el archivo sigue accesible. ¿Qué propiedad revisar primero?', 'Um valor muda sem aprovação e o arquivo continua acessível. Qual propriedade revisar primeiro?'],
          options: [['Disponibilidad', 'Disponibilidade'], ['Latencia', 'Latência'], ['Integridad', 'Integridade']], answer: 2,
          feedback: ['Un cambio no autorizado compromete la confianza en el dato. Solicita revisión del historial.', 'Uma alteração não autorizada compromete a confiança no dado. Solicite revisão do histórico.'] }
      ]
    },
    {
      id: 'soc-phishing', lab: 'monitor',
      title: ['Mensajes sospechosos y solicitudes MFA', 'Mensagens suspeitas e solicitações MFA'],
      what: ['El phishing usa mensajes engañosos para inducir acciones. Una solicitud de autenticación no iniciada por el titular también merece atención inmediata.', 'O phishing usa mensagens enganosas para induzir ações. Uma solicitação de autenticação não iniciada pelo titular também merece atenção imediata.'],
      why: ['Una primera respuesta clara reduce la exposición y entrega al equipo de seguridad datos útiles para investigar.', 'Uma primeira resposta clara reduz a exposição e fornece à equipe de segurança dados úteis para investigar.'],
      how: ['La presión de tiempo puede hacer que una persona confíe en un remitente aparente. Verifica la solicitud por un canal independiente conocido y conserva la referencia del evento.', 'A pressão de tempo pode levar alguém a confiar no remetente aparente. Confira a solicitação por um canal independente conhecido e preserve a referência do evento.'],
      daily: ['Ante un aviso de banco inesperado, consultas la aplicación oficial por tu cuenta.', 'Ao receber um aviso bancário inesperado, você consulta o aplicativo oficial por conta própria.'],
      job: ['Una persona recibió un mensaje urgente y varios avisos de aprobación mientras no usaba su cuenta. El SOC necesita saber si interactuó y cuándo.', 'Uma pessoa recebeu uma mensagem urgente e vários pedidos de aprovação enquanto não usava a conta. O SOC precisa saber se houve interação e quando.'],
      steps: [
        ['Pide no abrir enlaces ni adjuntos y rechazar aprobaciones inesperadas.', 'Oriente a não abrir links ou anexos e a recusar aprovações inesperadas.'],
        ['Pregunta qué ocurrió, a qué hora y si hubo interacción, sin pedir credenciales ni códigos.', 'Pergunte o que ocorreu, em qual horário e se houve interação, sem pedir credenciais nem códigos.'],
        ['Usa el canal de reporte oficial y escala de inmediato si la persona confirmó acceso o compartió información.', 'Use o canal oficial de denúncia e escalone imediatamente se a pessoa confirmou o acesso ou compartilhou informações.']
      ],
      mistake: ['Reenviar el mensaje sospechoso a otros compañeros para pedir opiniones.', 'Encaminhar a mensagem suspeita a outros colegas para pedir opiniões.'],
      practice: ['Compara los eventos con el testimonio del usuario. Si hay solicitudes MFA no reconocidas, preserva la referencia y deriva al SOC.', 'Compare os eventos com o relato do usuário. Se houver solicitações MFA não reconhecidas, preserve a referência e encaminhe ao SOC.'],
      quiz: [
        { q: ['Un supuesto jefe solicita una aprobación inesperada. ¿Cómo confirmar la petición?', 'Um suposto chefe pede uma aprovação inesperada. Como confirmar o pedido?'],
          options: [['Consultar por un canal corporativo ya conocido', 'Consultar por um canal corporativo já conhecido'], ['Responder al mismo mensaje', 'Responder à mesma mensagem'], ['Usar el contacto del mensaje', 'Usar o contato da mensagem']], answer: 0,
          feedback: ['Un canal independiente evita depender de datos aportados por el propio mensaje sospechoso.', 'Um canal independente evita depender dos dados fornecidos pela própria mensagem suspeita.'] },
        { q: ['La persona ya aprobó una solicitud desconocida. ¿Qué haces?', 'A pessoa já aprovou uma solicitação desconhecida. Como agir?'],
          options: [['Esperar al próximo turno', 'Esperar o próximo turno'], ['Escalar ahora con hora y acción realizada', 'Escalonar agora com horário e ação realizada'], ['Pedir que envíe el código utilizado', 'Pedir que envie o código utilizado']], answer: 1,
          feedback: ['Una posible exposición requiere respuesta según el procedimiento de seguridad. Registra los hechos sin secretos.', 'Uma possível exposição exige resposta conforme o procedimento de segurança. Registre os fatos sem segredos.'] }
      ]
    },
    {
      id: 'soc-siem', lab: 'monitor',
      title: ['SIEM y correlación de eventos', 'SIEM e correlação de eventos'],
      what: ['Un SIEM reúne y organiza eventos de seguridad. Una alerta indica actividad que merece revisión. El SOC es el equipo que monitoriza e investiga estos casos.', 'Um SIEM reúne e organiza eventos de segurança. Um alerta indica atividade que merece revisão. O SOC é a equipe que monitora e investiga esses casos.'],
      why: ['Relacionar varias fuentes permite reconocer patrones que una sola entrada del registro no explica.', 'Relacionar várias fontes permite reconhecer padrões que uma única entrada do registro não explica.'],
      how: ['El SIEM normaliza campos como hora, origen, cuenta y resultado. Las reglas agrupan eventos en una ventana. El analista compara la alerta con la actividad habitual y las acciones confirmadas.', 'O SIEM normaliza campos como horário, origem, conta e resultado. Regras agrupam eventos em uma janela. O analista compara o alerta com a atividade habitual e as ações confirmadas.'],
      daily: ['Para reconstruir un viaje, comparas horarios del billete y recibos usando la misma zona horaria.', 'Para reconstruir uma viagem, você compara horários da passagem e dos recibos usando o mesmo fuso horário.'],
      job: ['El volumen sube de una a 18 solicitudes MFA por minuto. Varias se refieren a la misma cuenta y su titular no reconoce la actividad.', 'O volume sobe de uma para 18 solicitações MFA por minuto. Várias se referem à mesma conta e o titular não reconhece a atividade.'],
      steps: [
        ['Anota la ventana, la zona horaria, el identificador y la fuente de la alerta.', 'Anote a janela, o fuso horário, o identificador e a fonte do alerta.'],
        ['Compara con la línea base y busca coincidencias por cuenta, servicio y hora.', 'Compare com a linha de base e busque coincidências por conta, serviço e horário.'],
        ['Contrasta con el usuario y los cambios previstos. Documenta qué falta por confirmar.', 'Compare com o relato do usuário e as mudanças previstas. Documente o que falta confirmar.']
      ],
      mistake: ['Dar por confirmado un acceso indebido basándose solo en el número de alertas.', 'Dar como confirmado um acesso indevido apenas pelo número de alertas.'],
      practice: ['Obtén línea base, evento e impacto del caso. Distingue las observaciones que justifican el destino de la escalación.', 'Obtenha linha de base, evento e impacto do caso. Identifique as observações que justificam o destino do escalonamento.'],
      quiz: [
        { q: ['¿Qué dato refuerza el riesgo de una ráfaga de avisos MFA?', 'Qual dado reforça o risco de uma série de avisos MFA?'],
          options: [['El equipo tiene dos pantallas', 'O computador tem duas telas'], ['El turno acaba de empezar', 'O turno acabou de começar'], ['El titular niega haber iniciado la sesión', 'O titular nega ter iniciado o acesso']], answer: 2,
          feedback: ['El testimonio independiente da contexto al volumen y justifica investigar de inmediato.', 'O relato independente contextualiza o volume e justifica investigar imediatamente.'] },
        { q: ['Un registro indica 12:00 UTC y otro 09:00 UTC−3 del mismo día. ¿Qué relación temporal tienen?', 'Um registro indica 12h UTC e outro 9h UTC−3 no mesmo dia. Qual a relação temporal?'],
          options: [['Mismo instante', 'Mesmo instante'], ['Tres horas de diferencia', 'Três horas de diferença'], ['Seis horas de diferencia', 'Seis horas de diferença']], answer: 0,
          feedback: ['Suma tres horas a las 09:00 UTC−3 para comparar en UTC. Conserva también el valor original.', 'Some três horas às 9h UTC−3 para comparar em UTC. Preserve também o valor original.'] }
      ]
    },
    {
      id: 'soc-response', lab: 'monitor',
      title: ['Triaje SOC N1 y entrega de guardia', 'Triagem SOC N1 e passagem de plantão'],
      what: ['El triaje de seguridad identifica alcance, evidencia y urgencia. Un procedimiento de respuesta define qué puede hacer N1 y cuándo llamar al especialista.', 'A triagem de segurança identifica escopo, evidência e urgência. Um procedimento de resposta define o que o N1 pode fazer e quando acionar o especialista.'],
      why: ['La siguiente persona debe poder continuar la investigación incluso si el servicio se recuperó durante el turno.', 'A próxima pessoa precisa conseguir continuar a investigação mesmo que o serviço tenha se recuperado durante o turno.'],
      how: ['Cada caso enlaza los eventos originales con una cronología de observaciones y acciones. El equipo responsable decide la contención autorizada y registra las condiciones de recuperación y cierre.', 'Cada caso vincula eventos originais a uma cronologia de observações e ações. A equipe responsável decide a contenção autorizada e registra as condições de recuperação e encerramento.'],
      daily: ['Una alarma deja de sonar, pero la persona de guardia entrega el registro de lo sucedido para su revisión.', 'Um alarme para de tocar, mas a pessoa de plantão entrega o registro do ocorrido para revisão.'],
      job: ['La actividad de identidad vuelve a su media y el usuario recupera el acceso. El SOC todavía investiga el origen de las solicitudes.', 'A atividade de identidade volta à média e o usuário recupera o acesso. O SOC ainda investiga a origem das solicitações.'],
      steps: [
        ['Preserva las referencias originales y resume hechos, hora, impacto y posibles explicaciones por separado.', 'Preserve as referências originais e resuma fatos, horário, impacto e hipóteses separadamente.'],
        ['Escala por el canal asignado. En este ejercicio, disponibilidad corresponde a N2 y actividad de identidad no reconocida al SOC.', 'Escalone pelo canal designado. Neste exercício, disponibilidade cabe ao N2 e atividade de identidade não reconhecida ao SOC.'],
        ['Recoge una nueva muestra, valida con la persona afectada y entrega las acciones pendientes con su responsable.', 'Colete nova amostra, valide com a pessoa afetada e repasse as ações pendentes com o responsável.']
      ],
      mistake: ['Borrar los eventos originales o cerrar la investigación al desaparecer una alerta.', 'Apagar os eventos originais ou encerrar a investigação quando um alerta desaparece.'],
      practice: ['Gestiona la alerta completa y prepara un relevo en portugués con la referencia del evento, equipo responsable y estado pendiente.', 'Atenda o alerta completo e prepare uma passagem de plantão em português com a referência do evento, equipe responsável e pendências.'],
      quiz: [
        { q: ['El acceso volvió y el SOC mantiene la investigación. ¿Qué registrar?', 'O acesso voltou e o SOC mantém a investigação. O que registrar?'],
          options: [['“Sin incidente”', '“Sem incidente”'], ['Acceso validado e investigación pendiente en el SOC', 'Acesso validado e investigação pendente no SOC'], ['“Falso positivo” por normalización', '“Falso positivo” pela normalização']], answer: 1,
          feedback: ['La recuperación funcional y la conclusión de seguridad tienen criterios diferentes. Conserva ambos estados.', 'A recuperação funcional e a conclusão de segurança têm critérios diferentes. Mantenha os dois estados.'] },
        { q: ['¿Qué material permite continuar el análisis en el siguiente turno?', 'Qual material permite continuar a análise no próximo turno?'],
          options: [['Una captura sin fecha', 'Uma captura sem data'], ['Solo el último porcentaje', 'Apenas o último percentual'], ['Referencia, cronología, pruebas y responsable', 'Referência, cronologia, testes e responsável']], answer: 2,
          feedback: ['La referencia permite volver a los eventos originales. La cronología y el responsable aclaran cómo continuar.', 'A referência permite retornar aos eventos originais. A cronologia e o responsável esclarecem como prosseguir.'] }
      ]
    }
  ]
});
