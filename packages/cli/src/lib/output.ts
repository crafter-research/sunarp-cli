const useColor = process.stdout.isTTY && !process.env.NO_COLOR

function parseHex(hexCode: string): [number, number, number] | null {
	const match = /^#?([0-9a-fA-F]{6})$/.exec(hexCode)
	if (!match?.[1]) return null
	const raw = match[1]
	return [
		Number.parseInt(raw.slice(0, 2), 16),
		Number.parseInt(raw.slice(2, 4), 16),
		Number.parseInt(raw.slice(4, 6), 16),
	]
}

function lerp(
	a: [number, number, number],
	b: [number, number, number],
	t: number,
): [number, number, number] {
	return [
		Math.round(a[0] + (b[0] - a[0]) * t),
		Math.round(a[1] + (b[1] - a[1]) * t),
		Math.round(a[2] + (b[2] - a[2]) * t),
	]
}

function rgbEscape(r: number, g: number, b: number, value: string): string {
	if (!useColor) return value
	return `\x1b[38;2;${r};${g};${b}m${value}\x1b[0m`
}

export function gradientV(from: string, to: string) {
	return (block: string): string => {
		const a = parseHex(from)
		const b = parseHex(to)
		if (!useColor || !a || !b) return block
		const lines = block.split("\n")
		return lines
			.map((line, index) => {
				const t = lines.length === 1 ? 0 : index / (lines.length - 1)
				const [r, g, blue] = lerp(a, b, t)
				return rgbEscape(r, g, blue, line)
			})
			.join("\n")
	}
}

export function writeTable(rows: Array<[string, string]>): void {
	const width = rows.reduce((max, [label]) => Math.max(max, label.length), 0)
	for (const [label, value] of rows) {
		process.stdout.write(`${label.padEnd(width)}  ${value}\n`)
	}
}
