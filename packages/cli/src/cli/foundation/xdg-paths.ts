import { homedir } from "node:os"
import { join } from "node:path"

const root = process.env.SUNARP_CLI_HOME || join(homedir(), ".sunarp-cli")

export const paths = {
	root,
	auditLog: join(root, "audit.jsonl"),
	sessions: join(root, "sessions"),
	cache: join(root, "cache"),
}
