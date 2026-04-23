import { readFileSync } from "node:fs"
import { join } from "node:path"
import { Command } from "commander"
import { emit } from "../cli/agent/json-mode.ts"
import { emitNextSteps } from "../cli/agent/next-steps.ts"
import { AppError } from "../cli/foundation/error-map.ts"
import { parseGlobalFlags } from "../cli/foundation/global-flags.ts"
import { color } from "../lib/ui/color.ts"

const AVAILABLE = [
	"vehiculo-consulta",
	"tramite-status",
	"partida-get",
	"publicidad-solicitar",
	"empresa-poderes",
	"audit-entry",
	"status",
] as const

const ALIASES: Record<string, (typeof AVAILABLE)[number]> = {
	vehiculo: "vehiculo-consulta",
	vehicle: "vehiculo-consulta",
	tramite: "tramite-status",
	titulo: "tramite-status",
	partida: "partida-get",
	publicidad: "publicidad-solicitar",
	empresa: "empresa-poderes",
	poderes: "empresa-poderes",
	audit: "audit-entry",
}

export function createSchemaCommand(): Command {
	return new Command("schema")
		.description("Print JSON schema for commands and outputs")
		.argument("<resource>", `resource: ${AVAILABLE.join(", ")}`)
		.action((resource: string, _, cmd) => {
			const flags = parseGlobalFlags(cmd.parent?.opts())
			const canonical = ALIASES[resource] ?? resource
			if (!AVAILABLE.includes(canonical as (typeof AVAILABLE)[number])) {
				throw new AppError("VALIDATION", {
					name: "ValidationError",
					human: `Unknown schema: ${resource}`,
					hint: [
						`Available schemas: ${AVAILABLE.join(", ")}`,
						`Aliases: ${Object.keys(ALIASES).join(", ")}`,
					].join(". "),
				})
			}
			const schema = JSON.parse(
				readFileSync(join(import.meta.dir, "..", "schemas", `${canonical}.json`), "utf8"),
			)
			emit(schema, flags, (value) => {
				process.stdout.write(`${color.bold(value.title)}\n`)
				process.stdout.write(`${color.dim(value.description ?? "")}\n\n`)
				process.stdout.write(JSON.stringify(value, null, 2))
				process.stdout.write("\n")
			})
			emitNextSteps(
				[
					{
						command: `sunarp-cli ${commandForResource(canonical)} --help`,
						description: "inspect command flags",
					},
				],
				flags,
			)
		})
}

function commandForResource(resource: string): string {
	return (
		(
			{
				"vehiculo-consulta": "vehiculo consulta",
				"tramite-status": "tramite status",
				"partida-get": "partida get",
				"publicidad-solicitar": "publicidad solicitar",
				"empresa-poderes": "empresa poderes",
				"audit-entry": "audit tail",
				status: "status",
			} as Record<string, string>
		)[resource] ?? "schema"
	)
}
