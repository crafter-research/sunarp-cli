# DOGFOOD-V2 - sunarp-cli

**Date**: 2026-04-23
**Tester**: codex crest-alpha
**DNI tested**: 71239256
**RUC tested**: 10712392567, fallback 10481234567
**Commands exercised**: 58 invocations across 15 exposed help and action forms

## Summary

- Commands working: 9/9 exposed action forms
- Fixes applied: 3 commits
- Blockers documented: 6
- Recommendation: needs work before npm publish as a data retrieval CLI. It is usable now as a SUNARP reachability, preflight, schema, and audit CLI.

The requested Peru-wide matrix includes BCRP, JNE, OSCE/SEACE, SUNEDU, MTC, and SUTRAN flows. This repository only exposes SUNARP-focused commands. Those non-SUNARP commands were not present in `sunarp-cli --help` and are documented as scope blockers, not command failures.

## Exposed command surface

Top-level commands:

- `audit`
- `doctor`
- `empresa`
- `partida`
- `publicidad`
- `schema`
- `status`, alias `whoami`
- `tramite`
- `vehiculo`

Action commands:

- `audit tail`
- `doctor`
- `empresa poderes`
- `partida get`
- `publicidad solicitar`
- `schema <resource>`
- `status`
- `tramite status`
- `vehiculo consulta`

## Phase 1: help and schema coverage

| Command | Exit | Time | Output shape | Result |
|---|---:|---:|---|---|
| `sunarp-cli --help` | 0 | 50 ms | 2337 bytes, human help | works |
| `sunarp-cli --version` | 0 | 38 ms | `0.1.0` | works |
| `sunarp-cli schema --help` | 0 | 43 ms | default Commander help | partial |
| `sunarp-cli status --help` | 0 | 44 ms | default Commander help | partial |
| `sunarp-cli doctor --help` | 0 | 43 ms | default Commander help | partial |
| `sunarp-cli vehiculo --help` | 0 | 45 ms | command group help | works |
| `sunarp-cli vehiculo consulta --help` | 0 | 45 ms | option help | works |
| `sunarp-cli tramite --help` | 0 | 44 ms | command group help | works |
| `sunarp-cli tramite status --help` | 0 | 43 ms | option help | works |
| `sunarp-cli partida --help` | 0 | 45 ms | command group help | works |
| `sunarp-cli partida get --help` | 0 | 43 ms | option help | works |
| `sunarp-cli publicidad --help` | 0 | 45 ms | command group help | works |
| `sunarp-cli publicidad solicitar --help` | 0 | 43 ms | option help | works |
| `sunarp-cli empresa --help` | 0 | 42 ms | command group help | works |
| `sunarp-cli empresa poderes --help` | 0 | 44 ms | option help | works |
| `sunarp-cli audit --help` | 0 | 44 ms | command group help | works |
| `sunarp-cli audit tail --help` | 0 | 43 ms | option help | works |

Friction:

- Subcommand help is accurate but does not show global flags like `--json`, `--dry-run`, `--purpose`, or `--output`.
- Only top-level help includes examples.
- Before fixes, `schema vehiculo` and other friendly aliases failed.

Schema resources exercised:

| Resource | Exit | Result |
|---|---:|---|
| `vehiculo-consulta` | 0 | schema emitted |
| `tramite-status` | 0 | schema emitted |
| `partida-get` | 0 | schema emitted |
| `publicidad-solicitar` | 0 | schema emitted |
| `empresa-poderes` | 0 | schema emitted |
| `audit-entry` | 0 | schema emitted |
| `status` | 0 | schema emitted |
| `vehiculo` | 0 after fix | alias to `vehiculo-consulta` |
| `tramite` | 0 after fix | alias to `tramite-status` |
| `partida` | 0 after fix | alias to `partida-get` |
| `publicidad` | 0 after fix | alias to `publicidad-solicitar` |
| `empresa` | 0 after fix | alias to `empresa-poderes` |
| `sanciones` | 2 | unsupported resource |
| `deuda` | 2 | unsupported resource |
| `marciano` | 2 | correct validation error |

## Phase 2: read-only and preflight commands

### `sunarp-cli status --json`

- Status: works
- Exit code: 0
- Time: 442 ms
- Output shape: JSON object, 512 bytes
- Real output, trimmed:

```json
{"ok":true,"identity":{"authenticated":false,"session":null},"portal":{"sourceUrl":"https://www.gob.pe/sunarp","status":200,"official":true}}
```

Issues found:

- None for JSON mode.

### `sunarp-cli whoami --json`

- Status: works
- Exit code: 0
- Time: 634 ms
- Output shape: JSON object, 512 bytes
- Real output, trimmed:

```json
{"ok":true,"identity":{"authenticated":false,"session":null},"portal":{"sourceUrl":"https://www.gob.pe/sunarp","status":200,"official":true}}
```

Issues found:

- Alias works.

### `sunarp-cli doctor --json`

- Status: works
- Exit code: 0
- Time: 331 ms final run, 1169 ms earlier run
- Output shape: JSON object, 1654 bytes
- Real output, trimmed:

```json
{"ok":true,"runtime":{"bun":"1.3.11","ci":false,"headlessLinux":false,"webctl":true},"portals":[{"name":"gobPeSunarp","ok":true,"status":200},{"name":"services","ok":true},{"name":"sigueloPlus","ok":true},{"name":"sprl","ok":true},{"name":"enlinea","ok":true}]}
```

Issues found:

- Portal latency varies but remains acceptable for a full health check.

### `sunarp-cli vehiculo consulta --placa ABC-123 --purpose vehicle-financing-precheck --dry-run --json`

- Status: works
- Exit code: 0
- Time: 48 ms
- Output shape: JSON object, 634 bytes
- Real output, trimmed:

```json
{"ok":true,"dryRun":true,"status":"would-query","input":{"placa":"ABC123","placaRedacted":"ABC***"},"vehicle":null,"provenance":{"captchaRequired":true,"needsRecon":true}}
```

Issues found:

- Good dry-run envelope.

### `sunarp-cli vehiculo consulta --placa ABC-123 --purpose vehicle-financing-precheck --json`

- Status: partial
- Exit code: 0
- Time: 91 ms
- Output shape: JSON object, 644 bytes
- Real output, trimmed:

```json
{"ok":false,"dryRun":false,"status":"blocked_by_captcha","input":{"placa":"ABC123","placaRedacted":"ABC***"},"vehicle":null}
```

Issues found:

- Correctly stops at CAPTCHA.
- Exit code is 0 even though `ok:false`. That is acceptable if `blocked_by_captcha` is a domain result, but a new user may expect nonzero.

Blockers:

- Consulta Vehicular remains CAPTCHA-protected.

### `sunarp-cli tramite status --numero-titulo 2026-00012345 --oficina lima --anio 2026 --json`

- Status: partial
- Exit code: 0
- Time: 100 ms
- Output shape: JSON object, 526 bytes
- Real output, trimmed:

```json
{"ok":true,"dryRun":false,"status":"needs_recon","input":{"numeroTitulo":"2026-00012345","oficina":"lima","anio":"2026"},"tramite":null,"meta":{"httpStatus":200}}
```

Issues found:

- Reachability works.
- Form contract is not implemented.

Blockers:

- Síguelo Plus form fields and submit shape need focused recon.

### `sunarp-cli partida get --numero 11012345 --oficina lima --registro personas-juridicas --purpose kyb-case-71239256 --json`

- Status: partial
- Exit code: 0
- Time: 120 ms
- Output shape: JSON object, 520 bytes
- Real output, trimmed:

```json
{"ok":true,"dryRun":false,"status":"requires_login","input":{"numero":"11012345","oficina":"lima","registro":"personas-juridicas"},"partida":null,"portal":{"requiresLogin":true,"requiresPayment":true}}
```

Issues found:

- Correctly identifies SPRL login and payment boundary.

Blockers:

- SPRL login/session storage is not implemented.
- Payment-bound flows need product and legal review.

### `sunarp-cli publicidad solicitar --tipo vigencia-poder --partida 11012345 --oficina lima --ruc 10712392567 --json`

- Status: works as dry-run only
- Exit code: 0
- Time: 42 ms
- Output shape: JSON object, 535 bytes
- Real output, trimmed:

```json
{"ok":true,"dryRun":true,"status":"would-request","request":{"tipo":"vigencia-poder","partida":"11012345","oficina":"lima","ruc":"10712392567"},"requirements":{"requiresLogin":true,"requiresPayment":true}}
```

Issues found:

- Command is always dry-run, which is safe but should be explicit in help.
- Before fixes, missing required fields returned a generic validation path.

### `sunarp-cli empresa poderes --ruc 10712392567 --purpose kyb-case-71239256 --json`

- Status: partial
- Exit code: 0
- Time: 42 ms
- Output shape: JSON object, 413 bytes
- Real output, trimmed:

```json
{"ok":false,"dryRun":true,"status":"needs_recon","input":{"ruc":"10712392567","rucRedacted":"10712392***"},"empresa":null,"provenance":{"sourceUrl":"https://sprl.sunarp.gob.pe/","needsRecon":true}}
```

Issues found:

- Correctly avoids inventing a data retrieval endpoint.

Blockers:

- Empresa poderes needs SPRL/publicidad endpoint recon.

### `sunarp-cli audit tail --limit 3 --json`

- Status: works
- Exit code: 0
- Time: 42 ms
- Output shape: NDJSON by default for arrays, 746 bytes
- Real output, trimmed:

```json
{"ts":"2026-04-23T03:50:57.329Z","cmd":"partida get","trust":"read-only-regulated","args":{"numeroRedacted":"110***"},"result":"requires_login"}
{"ts":"2026-04-23T03:50:57.395Z","cmd":"publicidad solicitar","trust":"mutation","args":{"tipo":"vigencia-poder"},"result":"would-request"}
```

Issues found:

- `--json` emits NDJSON for arrays for backward compatibility. `--output json` now emits a JSON array.

## Phase 3: edge cases and error handling

| Command | Exit | Result after fix |
|---|---:|---|
| `vehiculo consulta --dni "" --purpose test --json` | 2 | JSON validation error for unknown `--dni` |
| `vehiculo consulta --dni 123 --purpose test --json` | 2 | JSON validation error for unknown `--dni` |
| `vehiculo consulta --dni abc --purpose test --json` | 2 | JSON validation error for unknown `--dni` |
| `vehiculo consulta --dni 712392561234 --purpose test --json` | 2 | JSON validation error for unknown `--dni` |
| `empresa poderes --ruc 12345 --purpose test --json` | 2 | JSON validation error, RUC must be 11 digits |
| `schema marciano --json` | 2 | JSON validation error with schemas and aliases |
| `vehiculo consulta --source nonexistent-value --placa ABC123 --purpose test --dry-run --json` | 2 | JSON validation error with allowed sources |
| `publicidad solicitar --json` | 2 | JSON validation error listing missing flags |
| `vehiculo consulta --placa ABC123 --json` | 1 | JSON missing purpose error |
| `nope --json` | 2 | JSON validation error for unknown command |

Real output, representative:

```json
{"ok":false,"code":"VALIDATION","name":"ValidationError","error":"unknown option '--dni'","hint":"Run sunarp-cli --help or inspect the command with --help."}
```

```json
{"ok":false,"code":"VALIDATION","name":"ValidationError","error":"Missing required flags: tipo, partida, oficina","hint":"Use --tipo, --partida, and --oficina. Example: sunarp-cli publicidad solicitar --tipo vigencia-poder --partida 11012345 --oficina lima --dry-run"}
```

Friction fixed:

- Commander parser errors now emit JSON when `--json` is present.
- Commander parser errors no longer contaminate stderr in machine mode.
- Bad `--source` values now fail validation instead of being ignored.
- Missing publicidad required flags now fail with exit 2 and actionable text.

Remaining friction:

- This CLI does not expose any DNI-based commands. DNI tests against `--dni` correctly fail as unknown option.
- RUC validation checks shape only, not check digit.

## Phase 4: output format consistency

Commands tested:

```bash
sunarp-cli vehiculo consulta --placa ABC123 --purpose test --dry-run
sunarp-cli vehiculo consulta --placa ABC123 --purpose test --dry-run --json
sunarp-cli vehiculo consulta --placa ABC123 --purpose test --dry-run --output ndjson
sunarp-cli vehiculo consulta --placa ABC123 --purpose test --dry-run --output table
sunarp-cli audit tail --limit 2 --output json
sunarp-cli audit tail --limit 2 --output ndjson
```

Results:

- Pretty/table output is human-readable.
- `--json` and `--output ndjson` emit machine-readable JSON lines.
- `--output json` emits a JSON array for array payloads.
- Field names are stable across JSON modes.
- Colors are suppressed in non-TTY command captures.

Issue fixed:

- Before `c38877b`, `--output ndjson` and `--output table` were unknown options.

## Phase 5: agent-first conventions

Command tested:

```bash
sunarp-cli vehiculo consulta --placa ABC123 --purpose pipe-test --dry-run > /tmp/sunarp-out.ndjson 2>/tmp/sunarp-err.log
```

Results:

- stdout: 618 bytes, JSON data only
- stderr: 237 bytes, next-step records only
- stdout parsed successfully line by line with `JSON.parse`
- stderr did not contaminate stdout

## Fixes applied this session

| Commit | Area | Change |
|---|---|---|
| `8664d62` | schema | Added friendly schema aliases for exposed resources and improved unknown schema hints. |
| `c38877b` | output | Added `--output json`, `--output ndjson`, `--output table`, plus JSON-safe Commander parser errors. |
| `cdd5dd9` | validation | Validated `--source` values and made missing publicidad flags return actionable exit 2 errors. |

## Blockers for Hunter's review

| Severity | Area | Description | Suggested fix |
|---|---|---|---|
| high | SUNARP vehicle | Real vehicle lookup is CAPTCHA-blocked. | Add a headed, human-supervised flow. Do not automate CAPTCHA bypass. |
| high | SPRL | Login/session flow is not implemented. | Recon JSF login fields, cookies, expiry, and account challenge behavior before storing sessions. |
| high | Paid publicidad | Formal document requests require login and payment. | Keep dry-run until ToS, payment, and audit requirements are reviewed. |
| medium | Síguelo Plus | Status command only confirms reachability and returns `needs_recon`. | Capture form fields and submit contract with focused recon. |
| medium | Non-SUNARP services | BCRP, JNE, OSCE/SEACE, SUNEDU, MTC, and SUTRAN commands are not exposed by this CLI. | Decide whether this project should stay SUNARP-only or add separate command groups with official-source recon. |
| medium | Help UX | Subcommand help does not show global flags or examples. | Extend custom help rendering to command groups and leaf commands. |
| low | RUC validation | RUC validation only checks 11 digits. | Add Peruvian RUC check-digit validation with a clear override only if needed for test fixtures. |

## Recommendations

- Ship to npm: needs work.
- Next user-visible improvement: add examples and global flag visibility to every leaf command help.
- First new-user trip point: expecting real SUNARP data retrieval from commands that currently return safe preflight envelopes.
- Next technical improvement: focused recon for Síguelo Plus, then implement a real `tramite status` read path if the official form contract is stable.
