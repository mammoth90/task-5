import type { UserRepositoryType } from "./users.repository.types.js";
import type { User } from "@/types/user.types.js";
import type { User as PrismaUser } from "@/generated/prisma/client.js";
import prisma from "@/lib/prisma.js";
import passwordToHash from "@/utils/pass-to-hash.js";
import { Prisma } from "@/generated/prisma/client.js";

const mapUser = (user: PrismaUser): User => ({
  ...user,
  createdAt: user.createdAt.toISOString(),
  lastLogin: user.lastLogin.toISOString(),
});

const PrismaUserRepository: UserRepositoryType = {
  findById: async (userId) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    return {
      result: user ? mapUser(user) : null,
    };
  },
  login: async (userData) => {
    const user = await prisma.user.findUnique({
      where: { email: userData.email },
    });
    if (!user)
      return {
        result: null,
        message: {
          status: "warning",
          text: "User with such data not found",
        },
      };
    if (passwordToHash(userData.password) !== user.password)
      return {
        result: null,
        message: {
          status: "warning",
          text: "Incorrect password",
        },
      };
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });
    return {
      result: mapUser(updatedUser),
      message: {
        status: "info",
        text: `Welcome ${updatedUser.name}`,
      },
    };
  },
  findAll: async () => {
    const users = await prisma.user.findMany();
    return { result: users.map(mapUser) };
  },
  create: async (userData) => {
    try {
      const user = await prisma.user.create({
        data: {
          ...userData,
          password: passwordToHash(userData.password),
        },
      });
      return {
        result: mapUser(user),
        message: {
          status: "success",
          text: `Welcome ${user.name}`,
        },
      };
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === "P2002"
      ) {
        return {
          result: null,
          message: {
            status: "warning",
            text: `User with ${userData.email} exist`,
          },
        };
      }
      return {
        result: null,
        message: {
          status: "danger",
          text: "Something went wrong. Please try again later.",
        },
      };
    }
  },
};

export default PrismaUserRepository;
