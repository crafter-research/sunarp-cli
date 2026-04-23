# DOGFOOD

## Blocks Used

| Block | Use |
|---|---|
| detect | TTY, JSON mode, CI, headless, and command detection |
| json-mode | stdout JSON/NDJSON for agents |
| next-steps | structured follow-up hints on stderr |
| global-flags | normalized global options |
| error-map | typed errors and stable JSON errors |
| argv | `--params` support |
| banner | installed registry block, project uses SUNARP-specific banner |
| xdg-paths | local `~/.sunarp-cli` paths |
| session | installed for SPRL session path in next iteration |
| atomic-write | installed for future session/config writes |
| open-url | installed for future headed login flow |

## What Worked

- `bun install` completed cleanly.
- `bunx biome check --write .` passed.
- `bunx tsc --noEmit` passed.
- `webctl lint packages/cli/webctl.json` passed.
- `status` reached `https://www.gob.pe/sunarp` with HTTP 200.
- `doctor` reached all five configured SUNARP/gob.pe surfaces with HTTP 200.
- `schema` emits valid JSON.
- Regulated commands enforce `--purpose`.
- Audit log writes redacted identifiers.

## Issues Found

- The provided webctl IR only covers gob.pe helper endpoints and analytics. It does not confirm deep SUNARP form POSTs.
- Consulta Vehicular remains CAPTCHA-bound. The command returns `blocked_by_captcha` for non-dry-run.
- Síguelo Plus is reachable, but field names and submission shape need focused recon.
- SPRL/partida/publicidad paths require login and likely payment.
- SUNARP did not advertise rate-limit headers in the dogfood run.

## Commands Tested

```bash
bun run packages/cli/bin/sunarp.ts status --json
```

Output:

```json
{"ok":true,"portal":{"sourceUrl":"https://www.gob.pe/sunarp","status":200,"contentType":"text/html; charset=utf-8","server":"elb","official":true}}
```

```bash
bun run packages/cli/bin/sunarp.ts doctor --json
```

Output:

```json
{"ok":true,"runtime":{"bun":"1.3.11","ci":false,"headlessLinux":false,"webctl":true},"portals":[{"name":"gobPeSunarp","status":200},{"name":"services","status":200},{"name":"sigueloPlus","status":200},{"name":"sprl","status":200},{"name":"enlinea","status":200}]}
```

```bash
bun run packages/cli/bin/sunarp.ts schema vehiculo-consulta --json
```

Output:

```json
{"title":"SunarpVehiculoConsulta","type":"object"}
```

```bash
bun run packages/cli/bin/sunarp.ts vehiculo consulta --placa ABC123 --purpose vehicle-financing-precheck --dry-run --json
```

Output:

```json
{"ok":true,"dryRun":true,"status":"would-query","input":{"placa":"ABC123","placaRedacted":"ABC***"},"vehicle":null}
```

```bash
bun run packages/cli/bin/sunarp.ts vehiculo consulta --placa ABC123 --purpose vehicle-financing-precheck --json
```

Output:

```json
{"ok":false,"dryRun":false,"status":"blocked_by_captcha","input":{"placa":"ABC123","placaRedacted":"ABC***"},"vehicle":null}
```

```bash
bun run packages/cli/bin/sunarp.ts tramite status --numero-titulo 2026-00012345 --json
```

Output:

```json
{"ok":true,"dryRun":false,"status":"needs_recon","input":{"numeroTitulo":"2026-00012345","oficina":null,"anio":"2026"},"tramite":null,"meta":{"httpStatus":200}}
```

```bash
bun run packages/cli/bin/sunarp.ts partida get --numero 11012345 --oficina lima --registro personas-juridicas --purpose kyb-case-123 --json
```

Output:

```json
{"ok":true,"dryRun":false,"status":"requires_login","input":{"numero":"11012345","oficina":"lima","registro":"personas-juridicas"},"partida":null,"portal":{"requiresLogin":true,"requiresPayment":true}}
```

```bash
bun run packages/cli/bin/sunarp.ts publicidad solicitar --tipo vigencia-poder --partida 11012345 --oficina lima --ruc 20123456789 --json
```

Output:

```json
{"ok":true,"dryRun":true,"status":"would-request","request":{"tipo":"vigencia-poder","partida":"11012345","oficina":"lima","ruc":"20123456789"}}
```

```bash
bun run packages/cli/bin/sunarp.ts empresa poderes --ruc 20123456789 --purpose kyb-case-123 --json
```

Output:

```json
{"ok":false,"dryRun":true,"status":"needs_recon","input":{"ruc":"20123456789","rucRedacted":"20123456***"},"empresa":null}
```

## Performance

| Command | Approx latency |
|---|---:|
| `status --json` | 958 ms |
| `doctor --json` | 319 ms total, parallel portal checks |
| `tramite status --json` | 51 ms |
| `partida get --json` | 77 ms |
| `vehiculo consulta --json` | 56 ms |

## Rate Limits Observed

No rate-limit headers were observed. The CLI still reports the local policy and extracts `retry-after`, `x-ratelimit-remaining`, `ratelimit-remaining`, `x-ratelimit-reset`, and `ratelimit-reset` when present.

## Next Iteration

- Focused webctl recon on Síguelo Plus.
- Headed SPRL login session command.
- Manual CAPTCHA boundary for vehicle workflow.
- Stronger local per-host throttle persistence.
- Snapshot tests for help rendering and JSON mode ordering.

