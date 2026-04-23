import { mkdirSync, unlinkSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { paths } from "../cli/foundation/xdg-paths.ts"
import { hasCommand, isCi, isHeadlessLinux } from "../cli/platform/detect.ts"
import { sunarpFetch } from "../lib/http.ts"
import { color } from "../lib/ui/color.ts"
import { now, requestId } from "../utils/id.ts"
import { PORTALS } from "../workflows/portals.ts"

export function createDoctorCommand(): Command {
	return new Command("doctor")
		.description("Check runtime, local paths, and SUNARP portal reachability")
		.action(async (_, cmd) => {
			const flags = parseGlobalFlags(cmd.parent?.opts())
			const started = Date.now()
			const id = requestId()
			const pathCheck = checkAuditPath()
			const portals = await Promise.all(
				Object.entries({
					gobPeSunarp: PORTALS.gobPeSunarp,
					services: PORTALS.services,
					sigueloPlus: PORTALS.sigueloPlus,
					sprl: PORTALS.sprl,
					enlinea: PORTALS.enlinea,
				}).map(async ([name, url]) => {
					try {
						const res = await sunarpFetch(url)
						return {
							name,
							url,
							ok: res.ok,
							status: res.status,
							durationMs: res.durationMs,
							server: res.server,
							rateLimit: res.rateLimit,
						}
					} catch (err) {
						return {
							name,
							url,
							ok: false,
							status: null,
							durationMs: null,
							server: null,
							error: err instanceof Error ? err.message : String(err),
						}
					}
				}),
			)
			const payload = {
				ok: pathCheck.ok && portals.some((p) => p.ok),
				runtime: {
					bun: Bun.version,
					ci: isCi(),
					headlessLinux: isHeadlessLinux(),
					webctl: hasCommand("webctl"),
				},
				paths: {
					root: paths.root,
					auditLog: paths.auditLog,
					auditWritable: pathCheck.ok,
					auditError: pathCheck.error,
				},
				portals,
				meta: {
					requestId: id,
					fetchedAt: now(),
					durationMs: Date.now() - started,
				},
			}
			emit(payload, flags, (value) => {
				process.stdout.write(`${color.bold("Runtime")}\n`)
				process.stdout.write(`  Bun ${color.accent(value.runtime.bun)}\n`)
				process.stdout.write(
					`  webctl ${value.runtime.webctl ? color.success("found") : color.warn("not found")}\n`,
				)
				process.stdout.write(
					`  audit ${value.paths.auditWritable ? color.success("writable") : color.error("blocked")}\n\n`,
				)
				process.stdout.write(`${color.bold("Portals")}\n`)
				for (const portal of value.portals) {
					const status = portal.ok
						? color.success(String(portal.status))
						: color.error(String(portal.status ?? "error"))
					process.stdout.write(
						`  ${color.accent(portal.name.padEnd(12))} ${status} ${color.dim(portal.url)}\n`,
					)
				}
			})
			emitNextSteps(
				[
					{ command: "sunarp-cli status --json", description: "capture connectivity envelope" },
					{
						command: "webctl lint packages/cli/webctl.json",
						description: "validate included IR",
						optional: true,
					},
				],
				flags,
			)
		})
}

function checkAuditPath(): { ok: boolean; error: string | null } {
	try {
		mkdirSync(dirname(paths.auditLog), { recursive: true })
		const testFile = `${paths.auditLog}.test`
		writeFileSync(testFile, "ok")
		unlinkSync(testFile)
		return { ok: true, error: null }
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : String(err) }
	}
}
