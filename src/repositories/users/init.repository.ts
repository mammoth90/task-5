import getUserRepository, { isTypeRepository } from "./getUserRepository.js";

function initRepository() {
  const mode = process.env.SOURCE_MODE;
  if (!mode) {
    throw new Error("SOURCE_MODE is required!");
  }

  if (!isTypeRepository(mode)) {
    throw new Error(`Mode ${mode} is not allowed`);
  }
  return getUserRepository(mode);
}

export default initRepository();
