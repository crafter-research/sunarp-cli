import pc from "picocolors"
import { detectMode, type EmitOptions, type OutputMode, shouldColor } from "../platform/detect.ts"

export { detectMode, type EmitOptions, type OutputMode as Mode, shouldColor }

export function emit<T>(value: T, opts: EmitOptions = {}, humanRender?: (value: T) => void): void {
	const mode = detectMode(opts)
	if (mode === "json") {
		if (opts.output === "json") {
			process.stdout.write(`${JSON.stringify(value)}\n`)
			return
		}
		if (Array.isArray(value)) {
			for (const item of value) process.stdout.write(`${JSON.stringify(item)}\n`)
		} else {
			process.stdout.write(`${JSON.stringify(value)}\n`)
		}
		return
	}
	if (mode === "ndjson") {
		if (Array.isArray(value)) {
			for (const item of value) process.stdout.write(`${JSON.stringify(item)}\n`)
		} else {
			process.stdout.write(`${JSON.stringify(value)}\n`)
		}
		return
	}
	if (humanRender) {
		humanRender(value)
		return
	}
	process.stdout.write(`${JSON.stringify(value, null, 2)}\n`)
}

export function note(message: string, opts: EmitOptions = {}): void {
	if (opts.json === true || opts.quiet) return
	if (!process.stdout.isTTY && opts.json !== false) return
	const text = shouldColor() ? pc.dim(message) : message
	process.stderr.write(`${text}\n`)
}

export function reportError(
	error: string | Error,
	opts: EmitOptions = {},
): { ok: false; error: string; stack?: string } {
	const message = error instanceof Error ? error.message : error
	const stack = error instanceof Error ? error.stack : undefined
	const payload = { ok: false as const, error: message, ...(stack ? { stack } : {}) }
	const mode = detectMode(opts)
	if (mode === "json") {
		process.stdout.write(`${JSON.stringify(payload)}\n`)
		return payload
	}
	const prefix = shouldColor() ? pc.red("x") : "x"
	process.stderr.write(`${prefix} ${message}\n`)
	if (stack && process.env.DEBUG) process.stderr.write(`${shouldColor() ? pc.dim(stack) : stack}\n`)
	return payload
}
