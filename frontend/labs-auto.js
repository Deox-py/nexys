"use strict";
// Local, synthetic records. The command parser only selects fixed operations.
(() => {
  const { register, fail } = globalThis.Labs;
  const errorsFor = (hour, svc, count) => Array.from({length:count},(_,i)=>
    hour + ":" + String(i+2).padStart(2,"0") + " ERROR " + svc + " timeout");
  const logs = [
    ["10:01 INFO start", ...errorsFor("10","erp-api",23)],
    [...errorsFor("09","erp-api",6), "10:01 INFO start", ...errorsFor("10","vpn-gateway",17)]
  ];
  register("auto", s => {
    const scoped = !!(s.seed % 2);
    const lines=logs[Number(scoped)];
    const errors=lines.filter(line=>line.includes(" ERROR "));
    const selected=scoped?errors.filter(line=>line.startsWith("10:")):errors;
    const total=selected.length, svc=selected[0].split(" ")[2];
    const period=scoped?"10:00–10:59":"*";
    const help = ["analizar","analisar","analyze"].map((stem,i)=>{
      const file=["resumen","resumo","summary"][i];
      const filter=scoped?' · grep -c "^10:.*ERROR" app.log':"";
      const flag=scoped?" --hour 10":"";
      return "cat app.log · grep -c ERROR app.log"+ filter + " · python3 "+stem+".py"+flag+
        " · bash "+stem+".sh"+flag+" · powershell "+stem+".ps1"+flag+" · cat "+file+".txt";
    });
    function command(cmd) {
      if (cmd === "help") return help;
      if (/^(rm|del|Remove-Item|truncate|>)/i.test(cmd)) return fail("Nunca borres el log original. Es evidencia.", "Nunca apague o log original. É evidência.", "Never delete the original log. It is evidence.");
      if (cmd === "cat app.log") {
        s.inspected=true;
        return [lines[0],"...","10:01 INFO start",lines[scoped?7:1],"...",lines.at(-1)].filter((_,i)=>scoped || i>=2).join("\n");
      }
      const countAll = cmd==="grep -c ERROR app.log" || cmd==="Select-String -Path app.log -Pattern ERROR";
      const countHour = /^(?:grep -c (["'])\^10:\.\*ERROR\1 app\.log|Select-String -Path app\.log -Pattern (["'])\^10:\.\*ERROR\2)$/.test(cmd);
      if(countAll || countHour) {
        if (!s.inspected) return fail("Primero inspecciona el log con cat app.log.", "Primeiro inspecione o log com cat app.log.", "Inspect the log first with cat app.log.");
        if(!scoped || countHour) s.counted=true;
        if(countHour) s.hour=10;
        return String(countHour?selected.length:errors.length);
      }
      const script=/^(python3|bash|powershell) (?:analizar|analisar|analyze)\.(py|sh|ps1)( --hour 10)?$/.exec(cmd);
      if (script && {python3:"py",bash:"sh",powershell:"ps1"}[script[1]]===script[2]) {
        if (!s.counted || (scoped && s.hour!==10)) return fail("Cuenta los ERROR del período solicitado. Consulta help.", "Conte os ERROR do período solicitado. Consulte help.", "Count ERROR lines in the requested time window. See help.");
        if (scoped && !script[3]) return fail("Sin --hour 10 el script incluiría la guardia anterior.", "Sem --hour 10 o script incluiria o plantão anterior.", "Without --hour 10 the script would include the previous shift.");
        s.verified=false;
        s.scripted=script[1]==="python3"?"python":script[1];
        return [s.scripted+" · resumen.txt",s.scripted+" · resumo.txt",s.scripted+" · summary.txt"];
      }
      if (/^cat (resumen|resumo|summary)\.txt$/.test(cmd)) {
        if (!s.scripted || (scoped && s.hour!==10)) return fail("Todavía no hay un resumen del período solicitado.", "Ainda não há resumo do período solicitado.", "No summary for the requested period yet.");
        s.verified=true;
        return period + " · ERROR=" + total + " · " + svc + " · app.log ✓";
      }
      return fail("Comando fuera de la simulación. Escribe help.", "Comando fora da simulação. Digite help.", "Command outside the simulation. Type help.");
    }
    return {
      title:["Automatización · logs","Automação · logs","Automation · logs"],
      goal:["Inspecciona app.log, cuenta los ERROR del turno, genera el resumen con Python, Bash o PowerShell y verifica resumen.txt.",
        "Inspecione app.log, conte os ERROR do plantão, gere o resumo com Python, Bash ou PowerShell e confira resumo.txt.",
        "Inspect app.log, count this shift’s ERROR lines, generate the report with Python, Bash or PowerShell and verify summary.txt."],
      context:scoped?["El turno cubre solo 10:00–10:59. El archivo incluye la hora anterior. Aplica el filtro horario al recuento y al script. Usa help para ver la sintaxis.",
        "O plantão cobre apenas 10:00–10:59. O arquivo inclui a hora anterior. Filtre tanto a contagem quanto o script. Use help para consultar a sintaxe.",
        "The shift covers only 10:00–10:59. The file also includes the previous hour. Filter both the count and the script. Use help for syntax."]:
        ["El turno abarca todo el archivo. Conserva el registro original como evidencia.",
         "O plantão abrange todo o arquivo. Preserve o registro original como evidência.",
         "The shift covers the full file. Preserve the original log as evidence."],
      command, done:!!(s.inspected && s.counted && s.scripted && s.verified && (!scoped || s.hour===10)),
      evidence:"app.log · " + period + " · " + total + " ERROR · " + svc + " · "+s.scripted+" ✓"
    };
  });
})();
