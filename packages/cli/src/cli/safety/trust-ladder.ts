import { AppError } from "../foundation/error-map.ts"
import { readKillswitch } from "./killswitch.ts"

export type TrustLevel = "read-only" | "read-only-regulated" | "mutation"

export function assertAllowed(level: TrustLevel, purpose?: string): void {
	const kill = readKillswitch()
	if (kill.on) {
		throw new AppError("KILLSWITCH", {
			name: "KillswitchError",
			human: "SUNARP CLI operations are paused by the local killswitch.",
			hint: kill.reason,
		})
	}
	if (level === "read-only-regulated" && !purpose?.trim()) {
		throw new AppError("MISSING_PURPOSE", {
			name: "MissingPurposeError",
			human: "This regulated registry lookup requires --purpose.",
			hint: "Provide a specific lawful workflow purpose, for example --purpose kyb-case-123.",
		})
	}
}
