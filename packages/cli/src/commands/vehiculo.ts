import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseParams, readParam } from "../cli/foundation/argv.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { appendAudit } from "../cli/safety/audit-log.ts"
import { assertAllowed } from "../cli/safety/trust-ladder.ts"
import { hasCaptchaSignal, sunarpFetch } from "../lib/http.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import { normalizeChoice, normalizePlaca, redactPlaca } from "../validation/input.ts"
import { applyFields, legalEnvelope } from "../workflows/common.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createVehiculoCommand(): Command {
	const command = new Command("vehiculo").description("Vehicle registry workflows")
	command.addCommand(
		new Command("consulta")
			.description("Preflight or inspect SUNARP vehicle lookup by placa")
			.option("--placa <placa>", "vehicle plate")
			.option("--source <source>", "auto, consulta-vehicular, or manual", "auto")
			.option("--params <json>", "canonical JSON input")
			.action(async (opts, cmd) => {
				const parent = cmd.parent?.parent?.opts() ?? {}
				const flags = parseGlobalFlags({ ...parent, ...opts })
				const params = parseParams(opts.params)
				const placa = normalizePlaca(readParam(params, opts, "placa"))
				normalizeChoice(readParam(params, opts, "source"), "source", [
					"auto",
					"consulta-vehicular",
					"manual",
				] as const)
				assertAllowed("read-only-regulated", flags.purpose)
				const id = requestId()
				const started = Date.now()
				const fetched = flags.dryRun ? null : await sunarpFetch(PORTALS.vehiculo)
				const captchaRequired = fetched ? hasCaptchaSignal(fetched.bodyPreview) || true : true
				const status = flags.dryRun
					? "would-query"
					: captchaRequired
						? "blocked_by_captcha"
						: "needs_recon"
				const payload = {
					ok: flags.dryRun,
					dryRun: flags.dryRun,
					status,
					input: { placa, placaRedacted: redactPlaca(placa) },
					vehicle: null,
					provenance: {
						source: "sunarp-consulta-vehicular",
						sourceUrl: PORTALS.vehiculo,
						official: true,
						fetchedAt: now(),
						captchaRequired: true,
						needsRecon: true,
					},
					legal: legalEnvelope(flags),
					meta: {
						requestId: id,
						durationMs: Date.now() - started,
						rateLimit: fetched?.rateLimit ?? {
							policy: "local: 1 request / 5 seconds per SUNARP host, no batch",
							remaining: null,
							resetAt: null,
							retryAfter: null,
						},
					},
				}
				appendAudit({
					ts: now(),
					cmd: "vehiculo consulta",
					trust: "read-only-regulated",
					args: { placaRedacted: redactPlaca(placa) },
					dryRun: flags.dryRun,
					result: status,
					requestId: id,
				})
				emit(applyFields(payload, flags) as typeof payload, flags, (value) => {
					process.stdout.write(`${color.bold("Consulta vehicular")}\n`)
					process.stdout.write(`  Placa: ${color.accent(value.input.placaRedacted)}\n`)
					process.stdout.write(`  Estado: ${color.warn(value.status)}\n`)
					process.stdout.write(`  Portal: ${color.dim(value.provenance.sourceUrl)}\n`)
					process.stdout.write("  CAPTCHA: requerido. No se intenta bypass.\n")
				})
				emitNextSteps(
					[
						{
							command: "sunarp-cli schema vehiculo-consulta --json",
							description: "inspect output contract",
							optional: true,
						},
						{
							command: "sunarp-cli doctor",
							description: "check SUNARP surfaces",
							optional: true,
						},
					],
					flags,
				)
			}),
	)
	return command
}
