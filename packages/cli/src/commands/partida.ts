import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseParams, readParam } from "../cli/foundation/argv.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { appendAudit } from "../cli/safety/audit-log.ts"
import { assertAllowed } from "../cli/safety/trust-ladder.ts"
import { sunarpFetch } from "../lib/http.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import { normalizeOficina, normalizePartida, redactPartida } from "../validation/input.ts"
import { applyFields } from "../workflows/common.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createPartidaCommand(): Command {
	const command = new Command("partida").description("Partida registral workflows")
	command.addCommand(
		new Command("get")
			.description("Preflight access to a partida registral through SPRL/publicidad")
			.option("--numero <number>", "partida number")
			.option("--oficina <code>", "registry office")
			.option(
				"--registro <registro>",
				"propiedad, vehicular, personas-juridicas, or personas-naturales",
			)
			.option("--require-session", "force SPRL session check")
			.option("--params <json>", "canonical JSON input")
			.action(async (opts, cmd) => {
				const parent = cmd.parent?.parent?.opts() ?? {}
				const flags = parseGlobalFlags({ ...parent, ...opts })
				const params = parseParams(opts.params)
				const numero = normalizePartida(readParam(params, opts, "numero"))
				const oficina = normalizeOficina(readParam(params, opts, "oficina"))
				const registro = readParam(params, opts, "registro") ?? null
				assertAllowed("read-only-regulated", flags.purpose)
				const id = requestId()
				const started = Date.now()
				const fetched = flags.dryRun ? null : await sunarpFetch(PORTALS.enlinea)
				const payload = {
					ok: true,
					dryRun: flags.dryRun,
					status: "requires_login",
					input: { numero, oficina, registro },
					partida: null,
					portal: {
						sourceUrl: PORTALS.enlinea,
						official: true,
						requiresLogin: true,
						requiresPayment: true,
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
					cmd: "partida get",
					trust: "read-only-regulated",
					args: { numeroRedacted: redactPartida(numero), oficina, registro },
					dryRun: flags.dryRun,
					result: payload.status,
					requestId: id,
				})
				emit(applyFields(payload, flags) as typeof payload, flags, (value) => {
					process.stdout.write(`${color.bold("Partida registral")}\n`)
					process.stdout.write(`  Partida: ${color.accent(redactPartida(value.input.numero))}\n`)
					process.stdout.write(`  Oficina: ${color.info(value.input.oficina)}\n`)
					process.stdout.write(`  Estado: ${color.warn(value.status)}\n`)
					process.stdout.write(`  SPRL: login y pago requeridos\n`)
				})
				emitNextSteps(
					[
						{
							command: "sunarp-cli schema partida-get --json",
							description: "inspect output contract",
							optional: true,
						},
						{
							command: "sunarp-cli publicidad solicitar --dry-run",
							description: "preflight document request",
							optional: true,
						},
					],
					flags,
				)
			}),
	)
	return command
}
