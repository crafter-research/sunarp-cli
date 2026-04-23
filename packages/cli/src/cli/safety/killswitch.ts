import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { paths } from "../foundation/xdg-paths.ts"

const file = join(paths.root, "killswitch.json")

export function readKillswitch(): { on: boolean; reason?: string } {
	if (!existsSync(file)) return { on: false }
	try {
		const parsed = JSON.parse(readFileSync(file, "utf8"))
		return {
			on: Boolean(parsed.on),
			reason: typeof parsed.reason === "string" ? parsed.reason : undefined,
		}
	} catch {
		return { on: false }
	}
}

export function writeKillswitch(on: boolean, reason?: string): void {
	writeFileSync(file, JSON.stringify({ on, reason, updatedAt: new Date().toISOString() }, null, 2))
}
