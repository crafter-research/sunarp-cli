import type { Command } from "commander"
import pkg from "../../../package.json" with { type: "json" }
import { printBanner } from "../banner.ts"
import { color } from "./color.ts"

export function mountHelp(program: Command): void {
	program.configureHelp({
		sortSubcommands: true,
		subcommandTerm: (cmd) =>
			cmd.name() + (cmd.aliases().length ? ` (${cmd.aliases().join(", ")})` : ""),
		formatHelp: (cmd, helper) => {
			const lines: string[] = []
			if (cmd === program) {
				printBanner(pkg.version, true)
			}
			lines.push(color.bold("USAGE"))
			lines.push(`  ${color.accent(helper.commandUsage(cmd))}`)
			if (cmd.description()) {
				lines.push("")
				lines.push(color.bold("DESCRIPTION"))
				lines.push(`  ${cmd.description()}`)
			}
			const subcommands = helper.visibleCommands(cmd)
			if (subcommands.length) {
				const width = subcommands.reduce(
					(max, sub) => Math.max(max, helper.subcommandTerm(sub).length),
					0,
				)
				lines.push("")
				lines.push(color.bold("COMMANDS"))
				for (const sub of subcommands) {
					lines.push(
						`  ${color.accent(helper.subcommandTerm(sub).padEnd(width))}  ${color.muted(sub.description() || "")}`,
					)
				}
			}
			const options = helper.visibleOptions(cmd)
			if (options.length) {
				const width = options.reduce((max, opt) => Math.max(max, helper.optionTerm(opt).length), 0)
				lines.push("")
				lines.push(color.bold("OPTIONS"))
				for (const opt of options) {
					lines.push(
						`  ${color.info(helper.optionTerm(opt).padEnd(width))}  ${color.muted(helper.optionDescription(opt))}`,
					)
				}
			}
			if (cmd === program) {
				lines.push("")
				lines.push(color.bold("EXAMPLES"))
				example(lines, "Check portal reachability", "status --json")
				example(
					lines,
					"Preflight a vehicle query without bypassing CAPTCHA",
					'vehiculo consulta --placa ABC123 --purpose "vehicle-financing-precheck" --dry-run',
				)
				example(
					lines,
					"Check a title workflow envelope",
					"tramite status --numero-titulo 2026-00012345 --json",
				)
				example(
					lines,
					"Preflight a partida lookup",
					'partida get --numero 11012345 --oficina lima --registro personas-juridicas --purpose "kyb-case-123" --json',
				)
				example(lines, "Inspect an agent schema", "schema vehiculo-consulta --json")
			}
			return `${lines.join("\n")}\n`
		},
	})
}

function example(lines: string[], comment: string, command: string): void {
	lines.push(`  ${color.muted("#")} ${color.dim(comment)}`)
	lines.push(`  ${color.accent("sunarp-cli")} ${color.info(command)}`)
	lines.push("")
}
