import { body, type ValidationChain } from "express-validator";

const PassRestoreValidation = [
  body("email").isString().bail().trim().isEmail(),
] satisfies ValidationChain[];

export default PassRestoreValidation;
