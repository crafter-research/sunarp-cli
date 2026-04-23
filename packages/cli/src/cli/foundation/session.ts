import { existsSync, readFileSync, unlinkSync } from "node:fs"
import { join } from "node:path"
import { atomicWriteJson } from "./atomic-write.ts"

export type SessionBase = {
	createdAt: string
	expiresAt?: string
}

const SESSION_FILE = "current.json"

export function loadSession<T extends SessionBase>(sessionsDir: string): T | null {
	const filePath = join(sessionsDir, SESSION_FILE)
	if (!existsSync(filePath)) return null
	try {
		return JSON.parse(readFileSync(filePath, "utf8")) as T
	} catch {
		return null
	}
}

export function saveSession<T extends SessionBase>(sessionsDir: string, session: T): void {
	atomicWriteJson(join(sessionsDir, SESSION_FILE), session, { mode: 0o600 })
}

export function clearSession(sessionsDir: string): void {
	const filePath = join(sessionsDir, SESSION_FILE)
	if (existsSync(filePath)) unlinkSync(filePath)
}

export function isExpired(expiresAt?: string): boolean {
	if (!expiresAt) return false
	return new Date(expiresAt).getTime() < Date.now()
}
