# sunarp-cli

CLI agent-first para preflight, alcance y contratos de workflows SUNARP.

```text
  ███████╗██╗   ██╗███╗   ██╗ █████╗ ██████╗ ██████╗ 
  ██╔════╝██║   ██║████╗  ██║██╔══██╗██╔══██╗██╔══██╗
  ███████╗██║   ██║██╔██╗ ██║███████║██████╔╝██████╔╝
  ╚════██║██║   ██║██║╚██╗██║██╔══██║██╔══██╗██╔═══╝ 
  ███████║╚██████╔╝██║ ╚████║██║  ██║██║  ██║██║     
  ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     
```

## Instalacion

```bash
bun add -g @crafter/sunarp-cli
```

Desde este repo:

```bash
bun run sunarp-cli --help
```

Via webctl:

```bash
webctl install ./packages/cli/webctl.json
```

## Inicio rapido

```bash
sunarp-cli status --json
```

Salida observada:

```json
{"ok":true,"identity":{"authenticated":false,"session":null,"note":"v0.1.0 uses public reachability and dry-run preflights only."},"portal":{"sourceUrl":"https://www.gob.pe/sunarp","status":200,"contentType":"text/html; charset=utf-8","server":"elb","official":true}}
```

```bash
sunarp-cli vehiculo consulta --placa ABC123 --purpose vehicle-financing-precheck --dry-run --json
```

Salida observada:

```json
{"ok":true,"dryRun":true,"status":"would-query","input":{"placa":"ABC123","placaRedacted":"ABC***"},"vehicle":null}
```

```bash
sunarp-cli tramite status --numero-titulo 2026-00012345 --json
```

Salida observada:

```json
{"ok":true,"dryRun":false,"status":"needs_recon","input":{"numeroTitulo":"2026-00012345","oficina":null,"anio":"2026"},"tramite":null}
```

## Comandos

```bash
sunarp-cli status
sunarp-cli doctor
sunarp-cli schema <resource>
sunarp-cli vehiculo consulta --placa <placa> --purpose <purpose>
sunarp-cli tramite status --numero-titulo <id>
sunarp-cli partida get --numero <n> --oficina <code> --purpose <purpose>
sunarp-cli publicidad solicitar --tipo <tipo> --dry-run
sunarp-cli empresa poderes --ruc <ruc> --purpose <purpose>
sunarp-cli audit tail
```

Recursos de schema:

```text
vehiculo-consulta
tramite-status
partida-get
publicidad-solicitar
empresa-poderes
audit-entry
status
```

## Estado v0.1.0

La version inicial implementa contratos reales, validacion, auditoria local redactada, salida JSON/NDJSON para agentes y checks de alcance contra portales oficiales. Los endpoints profundos de consulta no se inventan. Cuando el recon no confirma campos o POSTs estables, el comando responde con `needs_recon`, `requires_login` o `blocked_by_captcha`.

## Legal

sunarp-cli is an unofficial tool for operating SUNARP-related workflows from a local command line. SUNARP registry, vehicle, property, and business-power data may include personal or legally sensitive information. You are responsible for having a lawful basis, respecting SUNARP portal terms, and using the tool only for permitted workflows. The CLI does not bypass CAPTCHA, does not automate paid requests by default, minimizes data, and does not store returned payloads unless explicitly configured.

## Licencia

MIT

