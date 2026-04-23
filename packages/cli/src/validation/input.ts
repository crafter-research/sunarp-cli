import { AppError } from "../cli/foundation/error-map.ts"

export function normalizePlaca(value: string | undefined): string {
	const placa = value?.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() ?? ""
	if (!/^[A-Z0-9]{6,7}$/.test(placa)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "Placa must contain 6 or 7 alphanumeric characters.",
			hint: "Example: --placa ABC123",
		})
	}
	return placa
}

export function normalizeRuc(value: string | undefined): string {
	const ruc = value?.replace(/\D/g, "") ?? ""
	if (!/^\d{11}$/.test(ruc)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "RUC must contain exactly 11 digits.",
			hint: "Example: --ruc 20123456789",
		})
	}
	return ruc
}

export function normalizePartida(value: string | undefined): string {
	const numero = value?.replace(/\D/g, "") ?? ""
	if (!/^\d{4,12}$/.test(numero)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "Partida must contain 4 to 12 digits.",
			hint: "Example: --numero 11012345",
		})
	}
	return numero
}

export function normalizeOficina(value: string | undefined): string {
	const oficina = value?.trim().toLowerCase() ?? ""
	if (!/^[a-z0-9-]{2,40}$/.test(oficina)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "Oficina must be a short code or slug.",
			hint: "Example: --oficina lima",
		})
	}
	return oficina
}

export function normalizeTitulo(value: string | undefined): string {
	const titulo = value?.trim().toUpperCase() ?? ""
	if (!/^[A-Z0-9-]{4,32}$/.test(titulo)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "Numero de titulo must contain 4 to 32 letters, digits, or hyphens.",
			hint: "Example: --numero-titulo 2026-00012345",
		})
	}
	return titulo
}

export function normalizeAnio(value: string | undefined): string | null {
	if (!value) return null
	if (!/^\d{4}$/.test(value)) {
		throw new AppError("VALIDATION", {
			name: "ValidationError",
			human: "Anio must be four digits.",
			hint: "Example: --anio 2026",
		})
	}
	return value
}

export function normalizeChoice<T extends readonly [string, ...string[]]>(
	value: string | undefined,
	name: string,
	allowed: T,
): T[number] {
	const choice = value ?? allowed[0]
	if ((allowed as readonly string[]).includes(choice)) return choice as T[number]
	throw new AppError("VALIDATION", {
		name: "ValidationError",
		human: `Invalid ${name}: ${choice}`,
		hint: `Use one of: ${allowed.join(", ")}`,
	})
}

export function redactPlaca(placa: string): string {
	return `${placa.slice(0, 3)}***`
}

export function redactRuc(ruc: string): string {
	return `${ruc.slice(0, 8)}***`
}

export function redactPartida(partida: string): string {
	return `${partida.slice(0, 3)}***`
}
