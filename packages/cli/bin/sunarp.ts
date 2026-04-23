#!/usr/bin/env bun
import { Command, CommanderError } from "commander"
import pkg from "../package.json" with { type: "json" }
import { emit } from "../src/cli/agent/json-mode.ts"
import { AppError, mapError } from "../src/cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../src/cli/foundation/global-flags.ts"
import { createAuditCommand } from "../src/commands/audit.ts"
import { createDoctorCommand } from "../src/commands/doctor.ts"
import { createEmpresaCommand } from "../src/commands/empresa.ts"
import { createPartidaCommand } from "../src/commands/partida.ts"
import { createPublicidadCommand } from "../src/commands/publicidad.ts"
import { createSchemaCommand } from "../src/commands/schema.ts"
import { createStatusCommand } from "../src/commands/status.ts"
import { createTramiteCommand } from "../src/commands/tramite.ts"
import { createVehiculoCommand } from "../src/commands/vehiculo.ts"
import { ERRORS } from "../src/lib/errors.ts"
import { mountHelp } from "../src/lib/ui/help.ts"

if (process.argv.length === 3 && process.argv[2] === "--version") {
	process.stdout.write(`${pkg.version}\n`)
	process.exit(0)
}

const program = new Command()

program
	.name("sunarp-cli")
	.description("Agent-first CLI for SUNARP registry workflow preflights and portal reachability.")
	.version(pkg.version, "-V, --cli-version", "print the sunarp-cli version")
	.option("--json", "force machine-readable JSON output")
	.option("--output <format>", "output format: json, ndjson, or table")
	.option("--dry-run", "validate and preview without external side effects")
	.option("--profile <name>", "config profile to use")
	.option("--no-input", "disable interactive prompts")
	.option("-q, --quiet", "suppress non-essential output")
	.option("-v, --verbose", "debug logs to stderr")
	.option("--purpose <purpose>", "lawful purpose for regulated registry lookups")
	.option("--fields <list>", "comma-separated whitelist of top-level keys in output")
	.option("--no-store", "do not store returned payloads")
	.option("--store", "opt into local payload cache for future workflows")
	.hook("preAction", (cmd) => {
		const opts = cmd.opts()
		if (opts.store === undefined) opts.store = false
	})

mountHelp(program)

program.addCommand(createStatusCommand())
program.addCommand(createDoctorCommand())
program.addCommand(createSchemaCommand())
program.addCommand(createVehiculoCommand())
program.addCommand(createTramiteCommand())
program.addCommand(createPartidaCommand())
program.addCommand(createPublicidadCommand())
program.addCommand(createEmpresaCommand())
program.addCommand(createAuditCommand())
configureParser(program)

program.parseAsync(process.argv).catch((err) => {
	if (err instanceof CommanderError && err.code === "commander.helpDisplayed") {
		process.exit(0)
	}
	const rawOutput = program.opts().output ?? argvValue("--output")
	const globals = parseGlobalFlags({
		...program.opts(),
		json: program.opts().json ?? process.argv.includes("--json"),
		output:
			rawOutput === "json" || rawOutput === "ndjson" || rawOutput === "table"
				? rawOutput
				: undefined,
	})
	const appError =
		err instanceof CommanderError
			? new AppError("VALIDATION", {
					name: "ValidationError",
					human: err.message.replace(/^error: /, ""),
					hint: "Run sunarp-cli --help or inspect the command with --help.",
				})
			: mapError(err, ERRORS)
	emit(appError.toJSON(), globals, (error) => {
		process.stderr.write(`${error.error}\n`)
		if (error.hint) process.stderr.write(`${error.hint}\n`)
	})
	process.exit(appError.code === "VALIDATION" ? 2 : 1)
})

function argvValue(flag: string): string | undefined {
	const index = process.argv.indexOf(flag)
	if (index === -1) return undefined
	return process.argv[index + 1]
}

function configureParser(command: Command): void {
	command.exitOverride((err) => {
		throw err
	})
	command.configureOutput({
		writeErr: (value) => {
			if (wantsMachineOutput()) return
			process.stderr.write(value)
		},
	})
	for (const child of command.commands) configureParser(child)
}

function wantsMachineOutput(): boolean {
	const output = argvValue("--output")
	return process.argv.includes("--json") || output === "json" || output === "ndjson"
}
