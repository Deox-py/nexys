# NExys Recovery — Violet

Baseline: 1564b2b. Keep main unchanged until review.

## Confirmed static findings
- app.js uses centralized innerHTML rendering; audit escaping and focus preservation.
- parity.js combines unrelated domains; split into independent modules.
- tests/smoke.cjs uses mock DOM and HTML length checks, not real UI interaction.
- tests/parity.cjs checks data shape and presence of correct options, not resistance to answer-position shortcuts.
- package.json version 0.1.0 differs from Tauri 0.2.0.
- No dependency lockfiles visible in baseline tree.
- Tauri downloadBootstrapper does not guarantee offline installation.

## Acceptance gates
1. Preserve existing course, labs, progress, backups and migration compatibility. Inventory features before replacing any.
2. Decide native UI architecture through a small Windows/Android prototype; no WebView migration assumption.
3. Every lesson: explanation, meaningful visual, manipulation, prediction, feedback, transfer task.
4. Every lab: specialized tool UI, persistent simulated state, observable evidence, realistic errors, guided and independent modes.
5. Task Manager: sortable processes, resource bars, permission and save workflow, before/after metrics.
6. CMD/PowerShell/Bash: distinct prompts, history, keyboard input, realistic output; never execute host commands.
7. AD: OU tree, user properties, permissions and events. Printer: device status, queue and test page. Network: topology, adapter, DNS and packet flow. NOC: hosts, time series, baseline and alert correlation.
8. Service Desk: ticket queue, SLA, free-text chat, customer state and personality, notes, escalation and closure evidence. Deterministic offline incident engine; optional local language model cannot change authoritative facts or grades.
9. WorkShift: shuffled choices where appropriate, evidence-based scoring, critical safety failures, anti-first-option tests.
10. ES/EN/PT-BR: complete UI, lesson content, feedback, dialogue and glossary; verify semantics, not just nonempty strings.
11. No XP for navigation; prevent repeated reward farming.
12. Run unit, integration, migration, security and real UI tests. Capture screenshots for Maick approval before packaging.
13. MSI and Android APK only after approval; keep changelog and reproducible build records.

## Status
Initial static review only. Dynamic tests, dependency audit, full regression inventory and implementation pending. No release authorized by this document.
