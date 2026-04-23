import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseParams, readParam } from "../cli/foundation/argv.ts"
import { AppError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { appendAudit } from "../cli/safety/audit-log.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import {
	normalizeOficina,
	normalizePartida,
	normalizeRuc,
	redactPartida,
	redactRuc,
} from "../validation/input.ts"
import { applyFields } from "../workflows/common.ts"

const TYPES = ["copia-literal", "certificado-literal", "vigencia-poder", "gravamen"] as const

export function createPublicidadCommand(): Command {
	const command = new Command("publicidad").description("Publicidad registral request preflights")
	command.addCommand(
		new Command("solicitar")
			.description("Preview a publicidad registral request without submitting it")
			.option("--tipo <type>", "copia-literal, certificado-literal, vigencia-poder, or gravamen")
			.option("--partida <number>", "partida number")
			.option("--oficina <code>", "registry office")
			.option("--ruc <ruc>", "company RUC")
			.option("--params <json>", "canonical JSON input")
			.action((opts, cmd) => {
				const parent = cmd.parent?.parent?.opts() ?? {}
				const flags = parseGlobalFlags({ ...parent, ...opts, dryRun: true })
				const params = parseParams(opts.params)
				const tipo = readParam(params, opts, "tipo")
				if (tipo && !TYPES.includes(tipo as (typeof TYPES)[number])) {
					throw new AppError("VALIDATION", {
						name: "ValidationError",
						human: `Invalid tipo: ${tipo}`,
						hint: `Use one of: ${TYPES.join(", ")}`,
					})
				}
				const partidaRaw = readParam(params, opts, "partida")
				const oficinaRaw = readParam(params, opts, "oficina")
				const rucRaw = readParam(params, opts, "ruc")
				const partida = partidaRaw ? normalizePartida(partidaRaw) : null
				const oficina = oficinaRaw ? normalizeOficina(oficinaRaw) : null
				const ruc = rucRaw ? normalizeRuc(rucRaw) : null
				const requiredFields = ["tipo", "partida", "oficina"]
				const missing = requiredFields.filter((field) => {
					if (field === "tipo") return !tipo
					if (field === "partida") return !partida
					if (field === "oficina") return !oficina
					return false
				})
				if (missing.length) {
					throw new AppError("VALIDATION", {
						name: "ValidationError",
						human: `Missing required flags: ${missing.join(", ")}`,
						hint: "Use --tipo, --partida, and --oficina. Example: sunarp-cli publicidad solicitar --tipo vigencia-poder --partida 11012345 --oficina lima --dry-run",
					})
				}
				const id = requestId()
				const payload = {
					ok: true,
					dryRun: true,
					status: missing.length ? "missing_fields" : "would-request",
					request: { tipo, partida, oficina, ruc },
					requirements: {
						requiresLogin: true,
						requiresPayment: true,
						requiredFields,
						estimatedCostPen: null,
					},
					nextSteps: [
						"Confirm SPRL account access",
						"Confirm official fee and payment step during recon",
						"Keep v0.1.0 as dry-run until ToS and payment flow are reviewed",
					],
					meta: { requestId: id, fetchedAt: now() },
				}
				appendAudit({
					ts: now(),
					cmd: "publicidad solicitar",
					trust: "mutation",
					args: {
						tipo,
						partidaRedacted: partida ? redactPartida(partida) : null,
						oficina,
						rucRedacted: ruc ? redactRuc(ruc) : null,
					},
					dryRun: true,
					result: payload.status,
					requestId: id,
				})
				emit(applyFields(payload, flags) as typeof payload, flags, (value) => {
					process.stdout.write(`${color.bold("Publicidad registral")}\n`)
					process.stdout.write(`  Tipo: ${color.accent(String(value.request.tipo))}\n`)
					process.stdout.write(`  Estado: ${color.warn(value.status)}\n`)
					process.stdout.write(`  Login: requerido\n`)
					process.stdout.write(`  Pago: requerido\n`)
					if (missing.length) process.stdout.write(`  Faltan: ${color.error(missing.join(", "))}\n`)
				})
				emitNextSteps(
					[
						{
							command: "sunarp-cli schema publicidad-solicitar --json",
							description: "inspect request contract",
						},
					],
					flags,
				)
			}),
	)
	return command
}
