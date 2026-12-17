# Simulator engine audit

Source: frontend/labs.js at baseline 1564b2b.

## Findings
- view() rejects logs longer than four entries; act() slices to three before appending. Terminal transcript is therefore not durable.
- act() replaces s.error on every action. clear/cls explicitly resets error. This is unsuitable for persistent critical-failure tracking; inspect progress/assessment integration before concluding that a learner can actually pass after a critical error.
- Task Manager inspect() returns two strings rather than structured process records. It checks only whether any sort occurred, not whether the relevant resource was examined.
- CMD and network panel share adapter(), a useful domain model to retain, but CMD DNS variant exposes a direct correction action.
- PowerShell and Linux implement bounded grammars rather than executing real commands: retain this safety boundary.
- Current view contract flattens tool-specific data into lines and actions, preventing rich interfaces.

## Proposed migration
Introduce structured tool projections alongside the existing view contract. Keep legacy consumers working until each specialized renderer is approved. Separate transcript, action feedback, critical violations and evidence. Preserve locale-neutral state and translate on display. Bound history by bytes/entries with explicit truncation, not four messages. Add regression tests for old snapshots, clear semantics, repeated rewards and critical violations. Never execute host commands.

Status: static review; no runtime reproduction or code changes yet.
