import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { sunarpFetch } from "../lib/http.ts"
import { writeTable } from "../lib/output.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createStatusCommand(): Command {
	return new Command("status")
		.alias("whoami")
		.description("Check SUNARP portal connectivity and local session posture")
		.action(async (_, cmd) => {
			const flags = parseGlobalFlags(cmd.parent?.opts())
			const id = requestId()
			const started = Date.now()
			const result = await sunarpFetch(PORTALS.gobPeSunarp)
			const payload = {
				ok: result.ok,
				identity: {
					authenticated: false,
					session: null,
					note: "v0.1.0 uses public reachability and dry-run preflights only.",
				},
				portal: {
					sourceUrl: PORTALS.gobPeSunarp,
					status: result.status,
					contentType: result.contentType,
					server: result.server,
					official: true,
				},
				meta: {
					requestId: id,
					fetchedAt: now(),
					durationMs: Date.now() - started,
					rateLimit: result.rateLimit,
				},
			}
			emit(payload, flags, (value) => {
				writeTable([
					["Portal", value.portal.sourceUrl],
					[
						"HTTP",
						value.ok
							? color.success(String(value.portal.status))
							: color.error(String(value.portal.status)),
					],
					["Session", color.muted("not configured")],
					["Rate limit", value.meta.rateLimit.remaining ?? color.muted("not advertised")],
					["Request", color.dim(value.meta.requestId)],
				])
			})
			emitNextSteps(
				[
					{ command: "sunarp-cli doctor", description: "check all known SUNARP surfaces" },
					{
						command: "sunarp-cli schema vehiculo-consulta",
						description: "inspect a lookup contract",
						optional: true,
					},
				],
				flags,
			)
		})
}
