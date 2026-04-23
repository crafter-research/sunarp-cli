import { gradientV } from "./output.ts"
import { SUNARP_LOGO, tagline } from "./ui/logo.ts"

const PRIMARY = "#0056AC"
const ACCENT = "#2F80D0"

export function printBanner(version?: string, force = false): void {
	if (!force && !process.stdout.isTTY) return
	process.stdout.write(`${gradientV(PRIMARY, ACCENT)(SUNARP_LOGO)}\n`)
	process.stdout.write(`  ${tagline(version)}\n\n`)
}
