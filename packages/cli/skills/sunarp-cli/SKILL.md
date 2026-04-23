---
name: sunarp-cli
description: Operate SUNARP registry workflow preflights, reachability checks, schemas, and redacted audit logs from an agent-first CLI.
---

# sunarp-cli

Use `sunarp-cli` for local SUNARP registry workflow checks. Always pass `--json` when calling from an agent.

## Commands

```bash
sunarp-cli status --json
sunarp-cli doctor --json
sunarp-cli schema vehiculo-consulta --json
sunarp-cli vehiculo consulta --placa ABC123 --purpose vehicle-financing-precheck --dry-run --json
sunarp-cli tramite status --numero-titulo 2026-00012345 --json
sunarp-cli partida get --numero 11012345 --oficina lima --registro personas-juridicas --purpose kyb-case-123 --json
sunarp-cli publicidad solicitar --tipo vigencia-poder --partida 11012345 --oficina lima --dry-run --json
sunarp-cli empresa poderes --ruc 20123456789 --purpose kyb-case-123 --json
sunarp-cli audit tail --json
```

## JSON Shapes

`status`:

```json
{"ok":true,"identity":{"authenticated":false},"portal":{"status":200},"meta":{"requestId":"sunarp_..."}}
```

`vehiculo consulta`:

```json
{"ok":false,"status":"blocked_by_captcha","input":{"placaRedacted":"ABC***"},"vehicle":null}
```

`tramite status`:

```json
{"ok":true,"status":"needs_recon","input":{"numeroTitulo":"2026-00012345"},"tramite":null}
```

## Safety

- Do not bypass CAPTCHA.
- Use `--purpose` for regulated reads.
- Treat `needs_recon` as a blocker, not a data result.
- stdout is data. stderr contains `next-step` NDJSON.

