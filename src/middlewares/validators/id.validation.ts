import { param, type ValidationChain } from "express-validator";

const IdValidation = [
  param("id").isString().isInt({ min: 1 }).toInt(),
] satisfies ValidationChain[];

export default IdValidation;
