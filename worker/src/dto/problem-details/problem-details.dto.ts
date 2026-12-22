export interface ProblemDetailsDto {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  traceId: string;
  timestamp: string;
  error: string;
  authRequired?: boolean;
  rosterRequired?: boolean;
  pinRequired?: boolean;
  reason?: string;
  retryable?: boolean;
  retryAfterSec?: number;
  quota?: {
    used: number;
    limit: number;
    remaining: number;
    activeSlots: number | null;
    queued: number | null;
  };
}
