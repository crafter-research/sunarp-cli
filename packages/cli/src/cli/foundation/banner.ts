import { shouldColor } from "../platform/detect.ts"

export type BannerOptions = {
	name: string
	tagline?: string
	version?: string
	gradient?: [string, string]
}

export function printBanner(opts: BannerOptions): void {
	const { name, tagline, version, gradient = ["#FFFFFF", "#8A8A8A"] } = opts
	if (!shouldColor()) {
		const v = version ? ` v${version}` : ""
		process.stderr.write(`\n  ${name}${v}\n`)
		if (tagline) process.stderr.write(`  ${tagline}\n`)
		process.stderr.write("\n")
		return
	}
	const lines = toAsciiBlock(name.toUpperCase())
	const [fromHex, toHex] = gradient
	const from = hexToRgb(fromHex)
	const to = hexToRgb(toHex)
	process.stderr.write("\n")
	for (let i = 0; i < lines.length; i++) {
		const t = lines.length > 1 ? i / (lines.length - 1) : 0
		const r = Math.round(from.r + (to.r - from.r) * t)
		const g = Math.round(from.g + (to.g - from.g) * t)
		const b = Math.round(from.b + (to.b - from.b) * t)
		process.stderr.write(`  \x1b[38;2;${r};${g};${b}m${lines[i]}\x1b[0m\n`)
	}
	const meta: string[] = []
	if (version) meta.push(`v${version}`)
	if (tagline) meta.push(tagline)
	if (meta.length) process.stderr.write(`  \x1b[2m${meta.join("  ·  ")}\x1b[0m\n`)
	process.stderr.write("\n")
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
	const h = hex.replace("#", "")
	return {
		r: Number.parseInt(h.slice(0, 2), 16),
		g: Number.parseInt(h.slice(2, 4), 16),
		b: Number.parseInt(h.slice(4, 6), 16),
	}
}

function toAsciiBlock(text: string): string[] {
	const out = ["", "", "", "", ""]
	for (const ch of text) {
		const glyph = GLYPHS[ch] ?? GLYPHS[" "] ?? ["     ", "     ", "     ", "     ", "     "]
		for (let row = 0; row < 5; row++) out[row] += `${glyph[row]} `
	}
	return out
}

const GLYPHS: Record<string, string[]> = {
	A: ["  █  ", " █ █ ", "█████", "█   █", "█   █"],
	B: ["████ ", "█   █", "████ ", "█   █", "████ "],
	C: [" ████", "█    ", "█    ", "█    ", " ████"],
	D: ["████ ", "█   █", "█   █", "█   █", "████ "],
	E: ["█████", "█    ", "████ ", "█    ", "█████"],
	F: ["█████", "█    ", "████ ", "█    ", "█    "],
	G: [" ████", "█    ", "█  ██", "█   █", " ████"],
	H: ["█   █", "█   █", "█████", "█   █", "█   █"],
	I: ["█████", "  █  ", "  █  ", "  █  ", "█████"],
	J: ["█████", "    █", "    █", "█   █", " ███ "],
	K: ["█   █", "█  █ ", "███  ", "█  █ ", "█   █"],
	L: ["█    ", "█    ", "█    ", "█    ", "█████"],
	M: ["█   █", "██ ██", "█ █ █", "█   █", "█   █"],
	N: ["█   █", "██  █", "█ █ █", "█  ██", "█   █"],
	O: [" ███ ", "█   █", "█   █", "█   █", " ███ "],
	P: ["████ ", "█   █", "████ ", "█    ", "█    "],
	Q: [" ███ ", "█   █", "█ █ █", "█  █ ", " ██ █"],
	R: ["████ ", "█   █", "████ ", "█  █ ", "█   █"],
	S: [" ████", "█    ", " ███ ", "    █", "████ "],
	T: ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
	U: ["█   █", "█   █", "█   █", "█   █", " ███ "],
	V: ["█   █", "█   █", "█   █", " █ █ ", "  █  "],
	W: ["█   █", "█   █", "█ █ █", "██ ██", "█   █"],
	X: ["█   █", " █ █ ", "  █  ", " █ █ ", "█   █"],
	Y: ["█   █", " █ █ ", "  █  ", "  █  ", "  █  "],
	Z: ["█████", "   █ ", "  █  ", " █   ", "█████"],
	" ": ["     ", "     ", "     ", "     ", "     "],
}
