# sunarp-cli Context

The agent is not a trusted operator.

Treat this CLI as a local adapter for regulated Peruvian registry workflows. The CLI validates inputs, records redacted audit metadata, and returns structured envelopes for agents. It does not grant legal basis to query SUNARP and it does not bypass CAPTCHA, login, payment, or portal terms.

## Architecture

- `bin/sunarp.ts` wires commander, global flags, help rendering, and command groups.
- `src/cli/agent/json-mode.ts` emits JSON or NDJSON to stdout when `--json` is set or stdout is piped.
- `src/cli/agent/next-steps.ts` emits structured next steps to stderr.
- `src/cli/foundation/error-map.ts` maps typed errors into stable JSON.
- `src/lib/http.ts` wraps `fetch` with retries, user agent, timing, and rate-limit header extraction.
- `src/cli/safety/audit-log.ts` writes redacted JSONL to `~/.sunarp-cli/audit.jsonl`.
- `src/validation/input.ts` normalizes placa, RUC, partida, oficina, anio, and titulo inputs.

## Auth Flow

v0.1.0 does not implement SPRL login. The recon confirmed `form+session-cookie` as the expected auth class, but not the stable login field sequence.

Expected future flow:

1. `sunarp-cli login sprl` opens a headed browser.
2. The human completes login, CAPTCHA, and any account challenge.
3. Browser state is stored under `~/.sunarp-cli/sessions/`.
4. Account-bound commands check session freshness before any portal action.

Current account-bound commands return `requires_login` or dry-run preflight envelopes.

## Critical Gotchas

- Consulta Vehicular is treated as CAPTCHA-protected.
- SPRL and publicidad registral are treated as login and payment-bound.
- Síguelo Plus is reachable, but v0.1.0 does not have confirmed form fields or POST shape.
- The included webctl IR only captured `www.gob.pe` helper endpoints, not deep SUNARP service forms.
- SUNARP does not advertise rate-limit headers in the dogfood run.
- Do not batch registry lookups in v0.1.0.
- Do not store raw registry payloads unless an explicit future storage feature is reviewed.

## Common Failure Modes

- `MISSING_PURPOSE`: add a specific `--purpose` for regulated reads.
- `VALIDATION`: normalize the input and inspect `sunarp-cli schema <resource> --json`.
- `blocked_by_captcha`: stop automation and use a human-headed flow after legal review.
- `requires_login`: SPRL session flow is needed. v0.1.0 only preflights this path.
- `needs_recon`: the official page is reachable, but the specific form contract is not confirmed.

## Agent Rules

- Use `--json` for all agent calls.
- Parse stdout as JSON or NDJSON.
- Parse stderr as NDJSON and filter `type: "next-step"`.
- Never treat `needs_recon` as a data result.
- Never infer legal ownership, powers, or signing authority beyond official returned labels.

