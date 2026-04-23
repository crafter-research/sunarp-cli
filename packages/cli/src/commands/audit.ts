import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { readAudit } from "../cli/safety/audit-log.ts"
import { color } from "../lib/ui/color.ts"

export function createAuditCommand(): Command {
	const command = new Command("audit").description("Inspect local audit log")
	command.addCommand(
		new Command("tail")
			.description("Read recent audit entries")
			.option("--cmd <cmd>", "filter by command prefix")
			.option("--limit <n>", "number of entries", "20")
			.action((opts, cmd) => {
				const flags = parseGlobalFlags({ ...cmd.parent?.parent?.opts(), ...opts })
				const limit = Number.parseInt(opts.limit, 10)
				const entries = readAudit()
					.filter((entry) => (opts.cmd ? entry.cmd.startsWith(opts.cmd) : true))
					.slice(Number.isFinite(limit) ? -limit : -20)
				emit(entries, flags, (value) => {
					if (!value.length) {
						process.stdout.write(`${color.dim("No audit entries.")}\n`)
						return
					}
					for (const entry of value) {
						process.stdout.write(
							`${color.dim(entry.ts)} ${color.accent(entry.cmd.padEnd(20))} ${entry.result} ${color.dim(entry.requestId)}\n`,
						)
					}
				})
			}),
	)
	return command
}
