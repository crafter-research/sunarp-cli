export function parseParams(raw: unknown): Record<string, unknown> {
	if (!raw) return {}
	if (typeof raw !== "string") return {}
	try {
		const parsed = JSON.parse(raw)
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
			return parsed as Record<string, unknown>
		return {}
	} catch {
		throw Object.assign(new Error("Invalid --params JSON"), { code: "VALIDATION" })
	}
}

export function readParam(
	params: Record<string, unknown>,
	opts: Record<string, unknown>,
	key: string,
): string | undefined {
	const value = params[key] ?? opts[key]
	return typeof value === "string" ? value : undefined
}
