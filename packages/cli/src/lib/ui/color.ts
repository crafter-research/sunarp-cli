import pc from "picocolors"

export const color = {
	bold: pc.bold,
	accent: (s: string) => pc.cyan(s),
	info: pc.blue,
	muted: pc.gray,
	dim: pc.dim,
	success: pc.green,
	warn: pc.yellow,
	error: pc.red,
	code: pc.magenta,
}
