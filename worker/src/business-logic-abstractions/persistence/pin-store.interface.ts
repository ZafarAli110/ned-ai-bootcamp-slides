import type { PinListResponseDto } from "#dto/pins/pin-response.dto";

export interface AccessPinRecord {
  pinHash: string;
  label: string;
  expiresAt: number;
  singleDevice: boolean;
}

export interface PinCheckResult {
  ok: boolean;
  pinRequired: boolean;
  reason: "missing" | "invalid" | "expired" | "already_claimed" | null;
  error: string | null;
  expiresAtIso: string | null;
}

export interface IPinStore {
  isEnforcedAsync(): Promise<boolean>;
  verifyAsync(providedPin: string, studentKey: string): Promise<PinCheckResult>;
  createPinsAsync(records: AccessPinRecord[]): Promise<void>;
  listPinsAsync(): Promise<PinListResponseDto>;
  revokePinsAsync(options: {
    pinHash: string | null;
    revokeAll: boolean;
    openAccess: boolean;
  }): Promise<{ enforced: boolean }>;
}

export const PIN_STORE = Symbol("IPinStore");
