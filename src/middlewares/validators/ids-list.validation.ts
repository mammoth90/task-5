import { body, type ValidationChain } from "express-validator";

const IdsListValidation = [
  body("userIds").toArray().isArray({ min: 1 }),
  body("userIds.*").isString().isInt({ min: 1 }).bail().toInt(),
] satisfies ValidationChain[];

export default IdsListValidation;
