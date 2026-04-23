export type ErrorEntry = {
	name: string
	human: string
	hint?: string
}

export type ErrorMap = Record<string, ErrorEntry>

export class AppError extends Error {
	code: string
	human: string
	hint?: string

	constructor(code: string, entry: ErrorEntry, cause?: unknown) {
		super(entry.human)
		this.name = entry.name
		this.code = code
		this.human = entry.human
		this.hint = entry.hint
		if (cause) this.cause = cause
	}

	toJSON() {
		return {
			ok: false,
			code: this.code,
			name: this.name,
			error: this.human,
			hint: this.hint,
		}
	}
}

export function mapError(err: unknown, errors: ErrorMap): AppError {
	if (err instanceof AppError) return err
	const code = extractCode(err)
	if (code && errors[code]) return new AppError(code, errors[code], err)
	const message = err instanceof Error ? err.message : String(err)
	return new AppError("UNKNOWN", { name: "UnknownError", human: message }, err)
}

export function fromHttp(
	status: number,
	body: string,
	statusMap: Record<number, string>,
	errors: ErrorMap,
): AppError {
	const mappedCode = statusMap[status]
	if (mappedCode && errors[mappedCode]) return new AppError(mappedCode, errors[mappedCode])
	let parsed: unknown
	try {
		parsed = JSON.parse(body)
	} catch {
		parsed = null
	}
	const code = extractCode(parsed)
	if (code && errors[code]) return new AppError(code, errors[code])
	return new AppError("HTTP_ERROR", {
		name: "HttpError",
		human: `HTTP ${status}`,
		hint: body.slice(0, 120) || undefined,
	})
}

function extractCode(err: unknown): string | null {
	if (!err || typeof err !== "object") return null
	const obj = err as Record<string, unknown>
	const response = obj.response
	const candidate =
		obj.code ??
		obj.status ??
		obj.statusCode ??
		(response && typeof response === "object"
			? (response as Record<string, unknown>).status
			: undefined)
	if (candidate === undefined || candidate === null) return null
	return String(candidate)
}
