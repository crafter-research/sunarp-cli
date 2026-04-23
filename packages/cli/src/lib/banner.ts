import { gradientV } from "./output.ts"
import { SUNARP_LOGO, tagline } from "./ui/logo.ts"

const CYAN = "#2AE1EE"
const BLUE = "#4D58ED"

export function printBanner(version?: string): void {
	if (!process.stdout.isTTY || process.env.NO_COLOR) return
	process.stdout.write(`${gradientV(CYAN, BLUE)(SUNARP_LOGO)}\n`)
	process.stdout.write(`  ${tagline(version)}\n\n`)
}
