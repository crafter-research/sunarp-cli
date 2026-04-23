import type { GlobalFlags } from "../cli/foundation/global-flags.ts"

export function applyFields<T extends Record<string, unknown>>(
	value: T,
	flags: GlobalFlags,
): Partial<T> | T {
	if (!flags.fields?.length) return value
	const out: Partial<T> = {}
	for (const field of flags.fields) {
		if (field in value) out[field as keyof T] = value[field as keyof T]
	}
	return out
}

export function legalEnvelope(flags: GlobalFlags) {
	return {
		purpose: flags.purpose ?? null,
		dataMinimized: true,
		storedPayload: flags.store,
	}
}
