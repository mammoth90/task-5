import type { ServiceMessage } from "./service.message.js";

export interface UserSession {
  userId: number;
  expiresAt: number;
  message?: ServiceMessage | undefined;
}
