export function normalizeTraineeId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidTraineeIdFormat(normalized: string): boolean {
  return /^[A-Z0-9][A-Z0-9-]{3,31}$/.test(normalized);
}

export function isSha256Hex(raw: string): boolean {
  return /^[a-f0-9]{64}$/i.test(raw.trim());
}
