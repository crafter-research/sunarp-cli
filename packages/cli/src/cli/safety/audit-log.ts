import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs"
import { dirname } from "node:path"
import { paths } from "../foundation/xdg-paths.ts"

export type AuditEntry = {
	ts: string
	cmd: string
	trust: "read-only" | "read-only-regulated" | "mutation"
	args: Record<string, unknown>
	dryRun: boolean
	result: string
	requestId: string
}

export function appendAudit(entry: AuditEntry): void {
	mkdirSync(dirname(paths.auditLog), { recursive: true })
	appendFileSync(paths.auditLog, `${JSON.stringify(entry)}\n`)
}

export function readAudit(): AuditEntry[] {
	if (!existsSync(paths.auditLog)) return []
	return readFileSync(paths.auditLog, "utf8")
		.split("\n")
		.filter(Boolean)
		.map((line) => JSON.parse(line) as AuditEntry)
}
