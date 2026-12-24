import MockUserRepository from "./mock.user.repository.js";
import PrismaUserRepository from "./prisma.user.repository.js";
import type { UserRepositoryType } from "./users.repository.types.js";

const repositories = {
  mock: MockUserRepository,
  prisma: PrismaUserRepository,
} satisfies Record<string, UserRepositoryType>;

type ModeType = keyof typeof repositories;

export const isTypeRepository = (mode: string): mode is ModeType => {
  return Object.hasOwn(repositories, mode);
};

const getUserRepository = (mode: ModeType): UserRepositoryType => {
  return repositories[mode];
};

export default getUserRepository;
