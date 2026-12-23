import { createHash } from "node:crypto";

const passwordToHash = (pass: string) =>
  createHash("sha-256").update(pass).digest("hex");

export default passwordToHash;
