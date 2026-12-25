import { createHash, randomBytes } from "node:crypto";

const createToken = (): string => {
  return randomBytes(32).toString("hex");
};

const hashToken = (token: string): string => {
  return createHash("sha3-256").update(token).digest("hex");
};

export { createToken, hashToken };
