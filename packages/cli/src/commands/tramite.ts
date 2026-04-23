import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseParams, readParam } from "../cli/foundation/argv.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { appendAudit } from "../cli/safety/audit-log.ts"
import { sunarpFetch } from "../lib/http.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import {
	normalizeAnio,
	normalizeChoice,
	normalizeOficina,
	normalizeTitulo,
} from "../validation/input.ts"
import { applyFields } from "../workflows/common.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createTramiteCommand(): Command {
	const command = new Command("tramite").description("Registration title status workflows")
	command.addCommand(
		new Command("status")
			.description("Check the Síguelo/Síguelo Plus status envelope for a title")
			.option("--numero-titulo <id>", "title number")
			.option("--oficina <code>", "registry office code")
			.option("--anio <yyyy>", "title year")
			.option("--source <source>", "auto, siguelo, or sigueloplus", "auto")
			.option("--params <json>", "canonical JSON input")
			.action(async (opts, cmd) => {
				const parent = cmd.parent?.parent?.opts() ?? {}
				const flags = parseGlobalFlags({ ...parent, ...opts })
				const params = parseParams(opts.params)
				const numeroTitulo = normalizeTitulo(
					readParam(params, opts, "numeroTitulo") ?? readParam(params, opts, "numero-titulo"),
				)
				const oficinaRaw = readParam(params, opts, "oficina")
				const oficina = oficinaRaw ? normalizeOficina(oficinaRaw) : null
				const anio = normalizeAnio(readParam(params, opts, "anio") ?? inferYear(numeroTitulo))
				normalizeChoice(readParam(params, opts, "source"), "source", [
					"auto",
					"siguelo",
					"sigueloplus",
				] as const)
				const id = requestId()
				const started = Date.now()
				const fetched = flags.dryRun ? null : await sunarpFetch(PORTALS.sigueloPlus)
				const payload = {
					ok: true,
					dryRun: flags.dryRun,
					status: flags.dryRun ? "would-query" : "needs_recon",
					input: { numeroTitulo, oficina, anio },
					tramite: null,
					provenance: {
						source: "sigueloplus",
						sourceUrl: PORTALS.sigueloPlus,
						official: true,
						fetchedAt: now(),
						needsRecon: true,
					},
					meta: {
						requestId: id,
						durationMs: Date.now() - started,
						httpStatus: fetched?.status ?? null,
						rateLimit: fetched?.rateLimit ?? null,
					},
				}
				appendAudit({
					ts: now(),
					cmd: "tramite status",
					trust: "read-only",
					args: { numeroTitulo, oficina, anio },
					dryRun: flags.dryRun,
					result: payload.status,
					requestId: id,
				})
				emit(applyFields(payload, flags) as typeof payload, flags, (value) => {
					process.stdout.write(`${color.bold("Tramite SUNARP")}\n`)
					process.stdout.write(`  Titulo: ${color.accent(value.input.numeroTitulo)}\n`)
					process.stdout.write(`  Estado: ${color.warn(value.status)}\n`)
					process.stdout.write(`  Fuente: ${color.dim(value.provenance.sourceUrl)}\n`)
					if (value.meta.httpStatus)
						process.stdout.write(`  HTTP: ${color.info(String(value.meta.httpStatus))}\n`)
				})
				emitNextSteps(
					[
						{
							command: "sunarp-cli schema tramite-status --json",
							description: "inspect output contract",
							optional: true,
						},
						{
							command: "webctl recon https://sigueloplus.sunarp.gob.pe/siguelo/",
							description: "capture confirmed form fields",
							optional: true,
						},
					],
					flags,
				)
			}),
	)
	return command
}

function inferYear(value: string): string | undefined {
	const match = /^(\d{4})-/.exec(value)
	return match?.[1]
}
