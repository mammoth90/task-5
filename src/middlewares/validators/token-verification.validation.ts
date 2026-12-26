import { query, type ValidationChain } from "express-validator";

const TokenVerificationValidation = [
  query("userId").isString().isInt({ min: 1 }).bail().toInt(),
  query("token").isString().isHexadecimal().isLength({ min: 64, max: 64 }),
] satisfies ValidationChain[];

export default TokenVerificationValidation;
