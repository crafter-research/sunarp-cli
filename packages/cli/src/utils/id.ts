export function requestId(): string {
	const bytes = crypto.getRandomValues(new Uint8Array(10))
	const suffix = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")
	return `sunarp_${Date.now().toString(36)}${suffix}`
}

export function now(): string {
	return new Date().toISOString()
}
