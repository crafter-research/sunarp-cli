import { color } from "./color.ts"

export const SUNARP_LOGO = `
  ███████╗██╗   ██╗███╗   ██╗ █████╗ ██████╗ ██████╗ 
  ██╔════╝██║   ██║████╗  ██║██╔══██╗██╔══██╗██╔══██╗
  ███████╗██║   ██║██╔██╗ ██║███████║██████╔╝██████╔╝
  ╚════██║██║   ██║██║╚██╗██║██╔══██║██╔══██╗██╔═══╝ 
  ███████║╚██████╔╝██║ ╚████║██║  ██║██║  ██║██║     
  ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     `

export function logo(): string {
	return color.accent(SUNARP_LOGO)
}

export function tagline(version?: string): string {
	const prefix = version ? `v${version} · ` : ""
	return color.dim(`${prefix}SUNARP registry workflow preflights · agent-first`)
}
