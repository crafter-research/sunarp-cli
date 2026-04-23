import type { ErrorMap } from "../cli/foundation/error-map.ts"

export const ERRORS: ErrorMap = {
	VALIDATION: {
		name: "ValidationError",
		human: "Invalid command input.",
		hint: "Run the command with --help and validate required flags.",
	},
	MISSING_PURPOSE: {
		name: "MissingPurposeError",
		human: "This regulated registry lookup requires --purpose.",
		hint: "Provide a specific lawful workflow purpose.",
	},
	RATE_LIMIT: {
		name: "RateLimitError",
		human: "SUNARP returned a rate-limit response.",
		hint: "Wait before retrying. v0.1.0 does not support batch lookups.",
	},
	PORTAL_UNAVAILABLE: {
		name: "PortalUnavailableError",
		human: "The SUNARP portal did not respond successfully.",
		hint: "Retry later or run sunarp-cli doctor --json.",
	},
	BLOCKED_BY_CAPTCHA: {
		name: "CaptchaBlockedError",
		human: "The portal path is CAPTCHA-protected.",
		hint: "Use a headed manual session. This CLI does not bypass CAPTCHA.",
	},
	REQUIRES_LOGIN: {
		name: "RequiresLoginError",
		human: "This workflow requires an SPRL session.",
		hint: "Run sunarp-cli login sprl after v0.2.0 session support lands, or continue with dry-run preflight.",
	},
	UNSUPPORTED: {
		name: "UnsupportedOperationError",
		human: "This operation is not implemented in v0.1.0.",
		hint: "Use --dry-run or schema introspection to inspect the contract.",
	},
	KILLSWITCH: {
		name: "KillswitchError",
		human: "SUNARP CLI operations are paused by the local killswitch.",
	},
}
