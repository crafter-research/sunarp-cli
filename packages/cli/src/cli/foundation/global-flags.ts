export type GlobalFlags = {
	json: boolean
	dryRun: boolean
	profile: string | undefined
	noInput: boolean
	quiet: boolean
	verbose: boolean
	purpose: string | undefined
	fields: string[] | undefined
	store: boolean
}

export function parseGlobalFlags(raw: Record<string, unknown> = {}): GlobalFlags {
	const fields =
		typeof raw.fields === "string"
			? raw.fields
					.split(",")
					.map((f) => f.trim())
					.filter(Boolean)
			: undefined
	return {
		json: Boolean(raw.json ?? process.env.CLI_JSON === "1"),
		dryRun: Boolean(raw.dryRun ?? raw["dry-run"] ?? false),
		profile: (raw.profile as string | undefined) ?? process.env.CLI_PROFILE ?? undefined,
		noInput: Boolean(raw.noInput ?? raw["no-input"] ?? process.env.CI === "true"),
		quiet: Boolean(raw.quiet ?? raw.q ?? false),
		verbose: Boolean(raw.verbose ?? raw.v ?? false),
		purpose: (raw.purpose as string | undefined) ?? undefined,
		fields,
		store: process.argv.includes("--store") && !process.argv.includes("--no-store"),
	}
}

export function getGlobalFlagDefs() {
	return [
		{ flag: "--json", description: "Emit JSON output for agents" },
		{ flag: "--dry-run", description: "Validate without calling upstream" },
		{ flag: "--profile <name>", description: "Config profile to use" },
		{ flag: "--no-input", description: "Never prompt, fail fast" },
		{ flag: "-q, --quiet", description: "Suppress non-essential output" },
		{ flag: "-v, --verbose", description: "Verbose logging to stderr" },
	] as const
}
