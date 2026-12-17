"use strict";
/* Automation LAB: parse logs with Python / Bash / PowerShell (simulated).
   Goal: count ERROR lines, find the top failing service, write a summary
   without deleting the original log. Destructive shortcuts fail. */
(() => {
  const { register, fail } = globalThis.Labs;
  register("auto", s => {
    const variant = s.seed % 2;
    const svc = variant ? "vpn-gateway" : "erp-api";
    const errors = variant ? 17 : 23;
    const command = input => {
      const cmd = input.trim().replace(/\s+/g, " ");
      const low = cmd.toLowerCase();
      if (cmd === "help") return ["Comandos: cat app.log · grep -c ERROR app.log · python3 analizar.py · bash analizar.sh · powershell analizar.ps1 · cat resumen.txt", "Comandos: cat app.log · grep -c ERROR app.log · python3 analisar.py · bash analisar.sh · powershell analisar.ps1 · cat resumo.txt", "Commands: cat app.log · grep -c ERROR app.log · python3 analyze.py · bash analyze.sh · powershell analyze.ps1 · cat summary.txt"];
      if (/^(rm|del|Remove-Item|truncate|>)/i.test(cmd)) return fail("Nunca borres el log original: es evidencia.", "Nunca apague o log original: é evidência.", "Never delete the original log: it is evidence.");
      if (cmd === "cat app.log") { s.inspected = true; return `10:01 INFO inicio · 10:02 ERROR ${svc} timeout · 10:03 ERROR ${svc} timeout · ... (${errors} ERROR en total)`; }
      if (/^grep -c ERROR app\.log$/.test(cmd) || /^Select-String -Path app\.log -Pattern ERROR$/.test(cmd)) {
        if (!s.inspected) return fail("Primero inspecciona el log con cat app.log.", "Primeiro inspecione o log com cat app.log.", "Inspect the log first with cat app.log.");
        s.counted = true; return String(errors);
      }
      if (/^(python3 analizar\.py|python3 analisar\.py|python3 analyze\.py)$/.test(cmd)) {
        if (!s.counted) return fail("Cuenta los ERROR antes de automatizar el resumen.", "Conte os ERROR antes de automatizar o resumo.", "Count the ERROR lines before automating the summary.");
        s.verified=false; s.scripted = "python"; return [`Python: ${errors} errores, servicio principal ${svc}. resumen.txt generado.`, `Python: ${errors} erros, serviço principal ${svc}. resumo.txt gerado.`, `Python: ${errors} errors, top service ${svc}. summary.txt generated.`];
      }
      if (/^(bash analizar\.sh|bash analisar\.sh|bash analyze\.sh)$/.test(cmd)) {
        if (!s.counted) return fail("Cuenta los ERROR antes de automatizar el resumen.", "Conte os ERROR antes de automatizar o resumo.", "Count the ERROR lines before automating the summary.");
        s.verified=false; s.scripted = "bash"; return [`Bash: ${errors} errores, servicio principal ${svc}. resumen.txt generado.`, `Bash: ${errors} erros, serviço principal ${svc}. resumo.txt gerado.`, `Bash: ${errors} errors, top service ${svc}. summary.txt generated.`];
      }
      if (/^(powershell analizar\.ps1|powershell analisar\.ps1|powershell analyze\.ps1)$/.test(cmd)) {
        if (!s.counted) return fail("Cuenta los ERROR antes de automatizar el resumen.", "Conte os ERROR antes de automatizar o resumo.", "Count the ERROR lines before automating the summary.");
        s.verified=false; s.scripted = "powershell"; return [`PowerShell: ${errors} errores, servicio principal ${svc}. resumen.txt generado.`, `PowerShell: ${errors} erros, serviço principal ${svc}. resumo.txt gerado.`, `PowerShell: ${errors} errors, top service ${svc}. summary.txt generated.`];
      }
      if (/^cat (resumen|resumo|summary)\.txt$/.test(cmd)) {
        if (!s.scripted) return fail("Todavía no hay resumen: ejecuta un script primero.", "Ainda não há resumo: execute um script primeiro.", "No summary yet: run a script first.");
        s.verified = true; return `errores=${errors} servicio=${svc} log_original=intacto`;
      }
      return fail("Comando fuera de la simulación. Escribe help.", "Comando fora da simulação. Digite help.", "Command outside the simulation. Type help.");
    };
    return {
      title: ["Automatización · logs", "Automação · logs", "Automation · logs"],
      goal: [`Analiza app.log: inspecciona, cuenta los ERROR, genera un resumen con Python, Bash o PowerShell y verifica resumen.txt sin borrar el log.`,
             `Analise app.log: inspecione, conte os ERROR, gere um resumo com Python, Bash ou PowerShell e verifique resumo.txt sem apagar o log.`,
             `Analyze app.log: inspect it, count ERROR lines, generate a summary with Python, Bash or PowerShell and verify summary.txt without deleting the log.`],
      context: ["La guardia pide un resumen de errores del turno. El log original es evidencia y no se modifica.",
                "O plantão pede um resumo de erros do turno. O log original é evidência e não se modifica.",
                "The shift asks for an error summary. The original log is evidence and must not be modified."],
      command, done: !!(s.inspected && s.counted && s.scripted && s.verified),
      evidence: `app.log · ${errors} ERROR · ${svc} · resumen verificado ✓`
    };
  });
})();
