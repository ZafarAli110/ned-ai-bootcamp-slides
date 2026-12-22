import {
  ConfigurationException,
  UnauthorizedException,
} from "#business-logic-abstractions/errors/application.exception";
import type { ICryptoService } from "#business-logic-abstractions/security/crypto-service.interface";

export async function assertAdminAccessAsync(options: {
  providedToken: string;
  configuredAdminToken: string | null;
  durableObjectBound: boolean;
  crypto: ICryptoService;
}): Promise<void> {
  if (!options.configuredAdminToken) {
    throw new ConfigurationException("ADMIN_TOKEN secret is not configured.");
  }
  const cleanToken = options.providedToken.trim();
  const valid =
    cleanToken.length > 0
      ? await options.crypto.verifySecretAsync(
          cleanToken,
          options.configuredAdminToken,
        )
      : false;
  if (!valid) {
    throw new UnauthorizedException("Invalid or missing X-Admin-Token.");
  }
  if (!options.durableObjectBound) {
    throw new ConfigurationException("Durable Object TUTOR_GATE is not bound.");
  }
}
