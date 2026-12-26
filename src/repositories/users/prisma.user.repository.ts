import type { UserRepositoryType } from "./users.repository.types.js";
import type { User } from "@/types/user.types.js";
import type { User as PrismaUser, Token } from "@/generated/prisma/client.js";
import prisma from "@/lib/prisma.js";
import passwordToHash from "@/utils/pass-to-hash.js";
import { Prisma } from "@/generated/prisma/client.js";
import {
  RESTORE_LINK,
  SYSTEM_MESSAGES,
  TOKEN_EXPIRE_AT,
  VERIFICATION_LINK,
} from "@/constants/index.js";
import {
  createToken,
  hashToken,
} from "@/services/verification.token.service.js";
import sendVerificationMail from "@/services/verification.service.js";
import sendRestoreMail from "@/services/pass-restore.service.js";

const mapUser = (user: PrismaUser, isBlocked?: boolean): User => ({
  ...user,
  createdAt: user.createdAt.toISOString(),
  lastLogin: user.lastLogin.toISOString(),
  status: isBlocked ? "blocked" : user.status,
});

const PrismaUserRepository: UserRepositoryType = {
  restorePassword: async ({ userId, token, password }) => {
    try {
      const restored = await prisma.$transaction(async (tx) => {
        const { count } = await tx.token.deleteMany({
          where: {
            userId,
            type: "resore",
            tokenHash: hashToken(token),
            expiresAt: { gt: new Date() },
          },
        });
        if (count === 0) return false;

        await tx.user.update({
          where: { id: userId },
          data: { password: passwordToHash(password) },
        });
        return true;
      });

      return {
        result: null,
        message: restored
          ? { status: "success", text: SYSTEM_MESSAGES.passwordResetSuccess }
          : { status: "warning", text: SYSTEM_MESSAGES.invalidData },
      };
    } catch {
      return {
        result: null,
        message: { status: "danger", text: SYSTEM_MESSAGES.eternalError },
      };
    }
  },
  sendRestoreToken: async (email) => {
    const { result: user, message } =
      await PrismaUserRepository.findByEmail(email);
    if (user === null)
      return {
        result: user,
        message: message ?? null,
      };
    const token = createToken();
    const tokenData = {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + TOKEN_EXPIRE_AT),
    } satisfies Partial<Token>;

    try {
      await prisma.token.upsert({
        where: {
          userId_type: {
            userId: user.id,
            type: "resore",
          },
        },
        create: {
          ...tokenData,
          userId: user.id,
          type: "resore",
        },
        update: {
          ...tokenData,
          userId: user.id,
          type: "resore",
        },
      });
    } catch (e) {
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.eternalError,
        },
      };
    }
    try {
      await sendRestoreMail(
        user.email,
        user.name,
        RESTORE_LINK({ token, userId: user.id }),
      );

      return {
        result: null,
        message: {
          status: "info",
          text: SYSTEM_MESSAGES.proceedRestore,
        },
      };
    } catch (e) {
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.eternalError,
        },
      };
    }
  },
  checkToken: async (data) => {
    const verifiedToken = await prisma.token.findUnique({
      where: {
        userId: data.userId,
        tokenHash: hashToken(data.token),
        expiresAt: {
          gt: new Date(),
        },
        type: "verification",
      },
    });
    if (verifiedToken === null) {
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.invalidToken,
        },
      };
    }
    const user = await prisma.user.findUnique({
      where: {
        id: data.userId,
      },
    });
    if (user === null)
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.wasDeleted,
        },
      };
    const blockedEmail = await prisma.blockedEmails.findUnique({
      where: { email: user.email },
    });
    if (blockedEmail !== null)
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.userIsBlocked(user.email),
        },
      };
    try {
      const updatedUser = await prisma.$transaction(async (trnzx) => {
        const user = await trnzx.user.update({
          where: { id: verifiedToken.userId },
          data: {
            status: "active",
          },
        });
        await trnzx.token.delete({
          where: {
            ...verifiedToken,
          },
        });
        return user;
      });
      return {
        result: mapUser(updatedUser),
        message: {
          status: "success",
          text: SYSTEM_MESSAGES.verified(updatedUser.email),
        },
      };
    } catch (e) {
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.errorDuringVerification,
        },
      };
    }
  },
  update: async (userData) => {
    const { id, name, email, newPassword, password } = userData;
    const currentPassword = await prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });
    if (
      currentPassword &&
      currentPassword.password === passwordToHash(password)
    ) {
      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(email && { email }),
          ...(newPassword && { password: passwordToHash(newPassword) }),
        },
      });
      return {
        result: mapUser(updatedUser),
        message: {
          status: "success",
          text: SYSTEM_MESSAGES.userUpdated(updatedUser.name),
        },
      };
    }
    return {
      result: null,
      message: { status: "warning", text: SYSTEM_MESSAGES.incorrectpassword },
    };
  },
  clear: async () => {
    const blockedList = await prisma.blockedEmails.findMany({
      select: {
        email: true,
      },
    });
    const { count } = await prisma.user.deleteMany({
      where: {
        email: {
          in: blockedList.map((m) => m.email),
        },
      },
    });
    return {
      result: null,
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.cleared(count),
      },
    };
  },
  unblockUsers: async (ids) => {
    const emails = await prisma.user.findMany({
      where: {
        id: { in: ids },
      },
      select: { email: true },
    });
    const { count } = await prisma.blockedEmails.deleteMany({
      where: {
        email: {
          in: emails.map((m) => m.email),
        },
      },
    });
    return {
      result: null,
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.userUnblocked(count),
      },
    };
  },
  blockUsers: async (ids) => {
    const emails = await prisma.user.findMany({
      where: {
        id: { in: ids },
      },
      select: {
        email: true,
      },
    });
    const { count } = await prisma.blockedEmails.createMany({
      data: emails,
      skipDuplicates: true,
    });

    return {
      result: null,
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.userBlocked(count),
      },
    };
  },
  delete: async (userIds) => {
    const result = await prisma.user.deleteMany({
      where: {
        id: {
          in: userIds,
        },
      },
    });
    return {
      result: null,
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.userDeleted(result.count),
      },
    };
  },
  findByEmail: async (userEmail) => {
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });
    if (user === null)
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.notFound,
        },
      };
    const blockedEmail = await prisma.blockedEmails.findUnique({
      where: { email: user.email },
      select: { email: true },
    });
    return { result: mapUser(user, !!blockedEmail) };
  },
  findById: async (userId) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (user === null) return { result: null };
    const blockedEmail = await prisma.blockedEmails.findUnique({
      where: {
        email: user.email,
      },
    });
    return {
      result: mapUser(user, !!blockedEmail),
    };
  },
  login: async (userData) => {
    const hashedPas = passwordToHash(userData.password);
    const user = await prisma.user.findUnique({
      where: {
        password: hashedPas,
        email: userData.email,
      },
    });
    if (user === null) {
      return {
        result: user,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.loginError,
        },
      };
    }
    const blockedEmail = await prisma.blockedEmails.findUnique({
      where: { email: user.email },
    });
    if (blockedEmail !== null) {
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.userIsBlocked(user.email),
        },
      };
    }
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLogin: new Date(),
      },
    });
    return {
      result: mapUser(updatedUser),
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.welcome(updatedUser.name),
      },
    };
  },
  findAll: async () => {
    const users = await prisma.user.findMany();
    const blockedEmails = await prisma.blockedEmails.findMany({
      select: { email: true },
    });
    const mailList = blockedEmails.map((m) => m.email);
    return {
      result: users.map((user) => mapUser(user, mailList.includes(user.email))),
    };
  },
  create: async (userData) => {
    try {
      const blockedEmail = await prisma.blockedEmails.findUnique({
        where: { email: userData.email },
      });
      if (!!blockedEmail)
        return {
          result: null,
          message: {
            status: "danger",
            text: SYSTEM_MESSAGES.userIsBlocked(userData.email),
          },
        };
      const token = createToken();
      const user = await prisma.$transaction(async (trzn) => {
        const user = await trzn.user.create({
          data: {
            ...userData,
            password: passwordToHash(userData.password),
          },
        });
        await trzn.token.create({
          data: {
            tokenHash: hashToken(token),
            userId: user.id,
            expiresAt: new Date(Date.now() + TOKEN_EXPIRE_AT),
            type: "verification",
          },
        });
        return user;
      });
      try {
        await sendVerificationMail(
          user.email,
          user.name,
          VERIFICATION_LINK({ token, userId: user.id }),
        );
      } catch (e) {
        return {
          result: mapUser(user),
          message: {
            status: "warning",
            text: SYSTEM_MESSAGES.emailError,
          },
        };
      }
      return {
        result: mapUser(user),
        message: {
          status: "info",
          text: SYSTEM_MESSAGES.welcome(user.name),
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
            text: SYSTEM_MESSAGES.userExist(userData.email),
          },
        };
      }
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.eternalError,
        },
      };
    }
  },
};

export default PrismaUserRepository;
