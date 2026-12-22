export interface AccessPinSummaryDto {
  pinHashPrefix: string;
  label: string;
  expiresAt: number;
  expiresAtIso: string;
  expired: boolean;
  singleDevice: boolean;
  bound: boolean;
}

export interface PinMintResponseDto {
  ok: true;
  pins: string[];
  ttlHours: number;
  oneTime: boolean;
  label: string;
  expiresAtIso: string;
}

export interface PinListResponseDto {
  enforced: boolean;
  pins: AccessPinSummaryDto[];
}

export interface PinRevokeResponseDto {
  ok: true;
  enforced: boolean;
}
