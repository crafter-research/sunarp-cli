# SUNARP Research

## Sources

- `/Users/raillyhugo/hunter-brain/04_Projects/_active/sunarp-cli/shaping.md`
- `/Users/raillyhugo/hunter-brain/04_Projects/_active/sunarp-cli/commands.md`
- `/Users/raillyhugo/hunter-brain/04_Projects/_active/sunarp-cli/recon-findings.md`
- `/Users/raillyhugo/hunter-brain/04_Projects/_active/sunarp-cli/legal-notes.md`
- `packages/cli/webctl.json`

## Portal Map

| Surface | URL | v0.1.0 status |
|---|---|---|
| gob.pe SUNARP | `https://www.gob.pe/sunarp` | reachable |
| servicios en linea | `https://www.sunarp.gob.pe/serviciosenlinea/portal/index.html` | reachable |
| Síguelo Plus | `https://sigueloplus.sunarp.gob.pe/siguelo/` | reachable, form needs recon |
| SPRL | `https://sprl.sunarp.gob.pe/` | reachable, login required |
| JSF login | `https://enlinea.sunarp.gob.pe/sunarpweb/pages/acceso/ingreso.faces` | reachable, login required |
| consulta propiedad | `https://www2.sunarp.gob.pe/consulta-propiedad` | candidate future recon |

## webctl IR

The provided IR captured `www.gob.pe`, not deep SUNARP service forms.

Confirmed endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | gob.pe root page |
| GET | `/flows.json` | gob.pe helper data |
| GET | `/tramites.json` | gob.pe helper data |
| POST | `/collect` | analytics |
| POST | Google Analytics `/g/collect` | analytics |

Adapter commands must not use the analytics endpoints.

## Auth and Session

- Expected auth class: form plus session cookie.
- SPRL/publicidad/partida flows need account login.
- JSF login likely uses hidden state fields such as `javax.faces.ViewState`.
- Cookie names and expiry are not confirmed.

## CAPTCHA

Consulta Vehicular is treated as CAPTCHA-protected. The CLI returns `blocked_by_captcha` for non-dry-run vehicle lookup because bypass is out of scope and legally unsafe.

## Response Shapes

v0.1.0 returns stable envelopes:

- `SunarpVehiculoConsulta`
- `SunarpTramiteStatus`
- `SunarpPartidaResult`
- `SunarpPublicidadRequest`
- `SunarpEmpresaPoderes`
- `SunarpAuditEntry`
- `SunarpStatus`

## Rate Limit Notes

Dogfood did not observe rate-limit headers. The local policy remains:

- max concurrency `1`
- no batch lookups
- local policy label: `1 request / 5 seconds per SUNARP host`
- retry idempotent reads up to 3 times
- stop on CAPTCHA, access denied, login expired, payment, or terms screens

## Open Recon

1. Capture focused webctl recon on Síguelo Plus form fields.
2. Capture Consulta Vehicular page and CAPTCHA boundary.
3. Capture SPRL login fields without credentials.
4. Confirm whether consulta-propiedad is public, CAPTCHA-protected, or account-bound.
5. Confirm official fee and payment sequence for publicidad registral.

