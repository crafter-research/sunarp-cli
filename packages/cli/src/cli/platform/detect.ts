import { existsSync, readFileSync } from "node:fs"
import { platform } from "node:os"

let wslCache: boolean | null = null

export type OutputMode = "human" | "json" | "ndjson"

export type EmitOptions = {
	json?: boolean
	quiet?: boolean
	output?: "json" | "ndjson" | "table"
}

export function isWsl(): boolean {
	if (wslCache !== null) return wslCache
	if (platform() !== "linux") {
		wslCache = false
		return false
	}
	try {
		const version = readFileSync("/proc/version", "utf8").toLowerCase()
		wslCache = version.includes("microsoft") || version.includes("wsl")
	} catch {
		wslCache = false
	}
	return wslCache
}

export function isCi(): boolean {
	return Boolean(
		process.env.CI ||
			process.env.CONTINUOUS_INTEGRATION ||
			process.env.GITHUB_ACTIONS ||
			process.env.GITLAB_CI ||
			process.env.CIRCLECI ||
			process.env.BUILDKITE,
	)
}

export function isHeadlessLinux(): boolean {
	if (platform() !== "linux") return false
	if (isWsl()) return false
	return !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY
}

export function hasCommand(cmd: string): boolean {
	const separator = platform() === "win32" ? ";" : ":"
	const paths = (process.env.PATH || "").split(separator)
	const exts = platform() === "win32" ? [".exe", ".cmd", ".bat", ""] : [""]
	for (const p of paths) {
		for (const ext of exts) {
			if (existsSync(`${p}/${cmd}${ext}`)) return true
		}
	}
	return false
}

export function detectMode(opts: EmitOptions = {}): OutputMode {
	if (opts.output === "table") return "human"
	if (opts.output === "ndjson") return "ndjson"
	if (opts.output === "json") return "json"
	if (opts.json === true) return "json"
	if (process.env.NO_JSON === "1") return "human"
	if (!process.stdout.isTTY) return "json"
	return "human"
}

export function shouldColor(): boolean {
	if (process.env.NO_COLOR) return false
	if (process.env.FORCE_COLOR) return true
	return Boolean(process.stdout.isTTY)
}
