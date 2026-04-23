# IMPLEMENTATION_STATUS

## Commands Implemented

- [x] `sunarp-cli status`
- [x] `sunarp-cli whoami` alias
- [x] `sunarp-cli doctor`
- [x] `sunarp-cli schema <resource>`
- [x] `sunarp-cli vehiculo consulta`
- [x] `sunarp-cli tramite status`
- [x] `sunarp-cli partida get`
- [x] `sunarp-cli publicidad solicitar`
- [x] `sunarp-cli empresa poderes`
- [x] `sunarp-cli audit tail`

## Commands Planned But Skipped

- `login sprl`: skipped because recon did not confirm the login field sequence, cookie names, expiry, or MFA behavior.
- Paid publicidad submit: skipped because v0.1.0 must not automate payment or formal requests.
- Direct vehicle result scrape: skipped because Consulta Vehicular is CAPTCHA-protected.
- Direct empresa poderes retrieval: skipped because no stable SPRL/publicidad endpoint was confirmed.

## Dogfood Results

- [x] `status`: pass, gob.pe SUNARP returned HTTP 200.
- [x] `doctor`: pass, all configured surfaces returned HTTP 200.
- [x] `schema`: pass, JSON schema emitted.
- [x] `vehiculo consulta --dry-run`: pass, returns `would-query`.
- [x] `vehiculo consulta`: pass with expected `blocked_by_captcha`.
- [x] `tramite status`: pass with expected `needs_recon` after Síguelo Plus reachability.
- [x] `partida get`: pass with expected `requires_login`.
- [x] `publicidad solicitar`: pass as dry-run preflight.
- [x] `empresa poderes`: pass with expected `needs_recon`.
- [x] `audit tail`: pass, redacted JSONL entries emitted as NDJSON.

## cligentic Blocks Installed

- [x] detect
- [x] json-mode
- [x] next-steps
- [x] global-flags
- [x] error-map
- [x] argv
- [x] banner
- [x] xdg-paths
- [x] session
- [x] atomic-write
- [x] open-url

## Validation

- [x] `bun install`
- [x] `bunx biome check --write .`
- [x] `bunx tsc --noEmit`
- [x] `bun run packages/cli/bin/sunarp.ts --help`
- [x] `bun run packages/cli/bin/sunarp.ts schema vehiculo-consulta --json`
- [x] `webctl lint packages/cli/webctl.json`

## Blockers And Open Questions

- The included IR does not contain deep SUNARP form requests.
- Síguelo Plus field and POST shape need focused recon.
- Consulta Vehicular CAPTCHA boundary needs a headed manual path.
- SPRL login requires terms/session review before storage.
- Publicidad registral payment flow requires legal and product review.

## Estimated Effort To v0.2.0

3 to 5 engineering days if focused recon confirms Síguelo Plus and SPRL login shape. Longer if CAPTCHA or account challenges require supervised browser workflows.

## Recommendation

Keep iterating before npm publish. v0.1.0 is useful as a real agent contract, reachability checker, schema surface, and legal-safe preflight CLI, but it should not be marketed as deep SUNARP data retrieval until recon confirms at least one read path beyond reachability.

