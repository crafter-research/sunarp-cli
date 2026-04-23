import { setTimeout as sleep } from "node:timers/promises"
import { AppError } from "../cli/foundation/error-map.ts"

export type RateLimitInfo = {
	policy: string
	remaining: string | null
	resetAt: string | null
	retryAfter: string | null
}

export type HttpResult = {
	url: string
	status: number
	ok: boolean
	durationMs: number
	contentType: string | null
	server: string | null
	rateLimit: RateLimitInfo
	bodyPreview: string
}

const USER_AGENT = "@crafter/sunarp-cli/0.1.0 (+https://github.com/crafter-station/sunarp-cli)"
const DEFAULT_POLICY = "local: 1 request / 5 seconds per SUNARP host, no batch"

export async function sunarpFetch(url: string, init: RequestInit = {}): Promise<HttpResult> {
	const started = Date.now()
	let lastError: unknown
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const response = await fetch(url, {
				...init,
				headers: {
					"user-agent": USER_AGENT,
					accept: "text/html,application/json;q=0.9,*/*;q=0.8",
					...(init.headers || {}),
				},
			})
			const text = await response.text()
			const durationMs = Date.now() - started
			const result = {
				url,
				status: response.status,
				ok: response.ok,
				durationMs,
				contentType: response.headers.get("content-type"),
				server: response.headers.get("server"),
				rateLimit: extractRateLimit(response.headers),
				bodyPreview: text.slice(0, 500),
			}
			if (response.status === 429) {
				throw new AppError("RATE_LIMIT", {
					name: "RateLimitError",
					human: "SUNARP returned HTTP 429.",
					hint: response.headers.get("retry-after") ?? undefined,
				})
			}
			return result
		} catch (err) {
			lastError = err
			if (err instanceof AppError) throw err
			if (attempt < 2) await sleep(2 ** attempt * 1500 + Math.floor(Math.random() * 750))
		}
	}
	throw new AppError("PORTAL_UNAVAILABLE", {
		name: "PortalUnavailableError",
		human: lastError instanceof Error ? lastError.message : "SUNARP portal request failed.",
	})
}

export function extractRateLimit(headers: Headers): RateLimitInfo {
	return {
		policy: DEFAULT_POLICY,
		remaining: headers.get("x-ratelimit-remaining") ?? headers.get("ratelimit-remaining"),
		resetAt: headers.get("x-ratelimit-reset") ?? headers.get("ratelimit-reset"),
		retryAfter: headers.get("retry-after"),
	}
}

export function hasCaptchaSignal(text: string): boolean {
	const normalized = text.toLowerCase()
	return (
		normalized.includes("captcha") ||
		normalized.includes("recaptcha") ||
		normalized.includes("hcaptcha")
	)
}
