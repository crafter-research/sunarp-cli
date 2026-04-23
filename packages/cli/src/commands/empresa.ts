import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseParams, readParam } from "../cli/foundation/argv.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { appendAudit } from "../cli/safety/audit-log.ts"
import { assertAllowed } from "../cli/safety/trust-ladder.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import { normalizeChoice, normalizeRuc, redactRuc } from "../validation/input.ts"
import { applyFields, legalEnvelope } from "../workflows/common.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createEmpresaCommand(): Command {
	const command = new Command("empresa").description("Company registry and powers workflows")
	command.addCommand(
		new Command("poderes")
			.description("Preflight company powers lookup by RUC")
			.option("--ruc <ruc>", "company RUC")
			.option("--source <source>", "auto, sprl, or publicidad", "auto")
			.option("--params <json>", "canonical JSON input")
			.action((opts, cmd) => {
				const parent = cmd.parent?.parent?.opts() ?? {}
				const flags = parseGlobalFlags({ ...parent, ...opts })
				const params = parseParams(opts.params)
				const ruc = normalizeRuc(readParam(params, opts, "ruc"))
				normalizeChoice(readParam(params, opts, "source"), "source", [
					"auto",
					"sprl",
					"publicidad",
				] as const)
				assertAllowed("read-only-regulated", flags.purpose)
				const id = requestId()
				const payload = {
					ok: false,
					dryRun: true,
					status: "needs_recon",
					input: { ruc, rucRedacted: redactRuc(ruc) },
					empresa: null,
					provenance: {
						source: "unknown",
						sourceUrl: PORTALS.sprl,
						official: true,
						fetchedAt: now(),
						needsRecon: true,
					},
					legal: legalEnvelope(flags),
					meta: { requestId: id },
				}
				appendAudit({
					ts: now(),
					cmd: "empresa poderes",
					trust: "read-only-regulated",
					args: { rucRedacted: redactRuc(ruc) },
					dryRun: true,
					result: payload.status,
					requestId: id,
				})
				emit(applyFields(payload, flags) as typeof payload, flags, (value) => {
					process.stdout.write(`${color.bold("Empresa poderes")}\n`)
					process.stdout.write(`  RUC: ${color.accent(value.input.rucRedacted)}\n`)
					process.stdout.write(`  Estado: ${color.warn(value.status)}\n`)
					process.stdout.write(`  Fuente: ${color.dim(value.provenance.sourceUrl)}\n`)
				})
				emitNextSteps(
					[
						{
							command: "sunarp-cli schema empresa-poderes --json",
							description: "inspect output contract",
						},
						{
							command: "sunarp-cli partida get --help",
							description: "inspect SPRL preflight",
							optional: true,
						},
					],
					flags,
				)
			}),
	)
	return command
}
