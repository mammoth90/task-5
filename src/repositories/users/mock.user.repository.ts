import type { User, CreatUserData } from "@/types/user.types.js";
import type { UserRepositoryType } from "./users.repository.types.js";
import getDate from "@/utils/get-date.js";
import passwordToHash from "@/utils/pass-to-hash.js";
import { SYSTEM_MESSAGES } from "@/constants/index.js";

let id = 2;
export const MOCK_USERS: User[] = [
  {
    id: 1,
    name: "Petr",
    email: "petr@example.com",
    password: passwordToHash("test1"),
    lastLogin: "2026-12-22T09:00:00.000Z",
    createdAt: "2026-12-22T09:00:00.000Z",
    status: "active",
  },
  {
    id: 2,
    name: "Ivan",
    email: "ivan@example.com",
    password: passwordToHash("test2"),
    lastLogin: "2026-12-22T09:00:00.000Z",
    createdAt: "2026-12-22T09:00:00.000Z",
    status: "active",
  },
  {
    id: 999,
    name: "Igor",
    email: "irog@example.com",
    password: passwordToHash("1"),
    lastLogin: "2026-12-22T09:00:00.000Z",
    createdAt: "2026-12-22T09:00:00.000Z",
    status: "blocked",
  },
];

const MockUserRepository: UserRepositoryType = {
  sendRestoreToken: async () => ({
    result: null,
    message: {
      status: "warning",
      text: "Sending password reset emails is unavailable in mock mode",
    },
  }),
  restorePassword: async () => ({
    result: null,
    message: {
      status: "warning",
      text: "Password reset is unavailable in mock mode",
    },
  }),
  checkToken: async () => ({
    result: null,
    message: {
      status: "warning",
      text: "Email verification is unavailable in mock mode",
    },
  }),
  create: async (data) => {
    const { result } = await MockUserRepository.findByEmail(data.email);
    if (result)
      return {
        result: null,
        message: { status: "warning", text: "User with such email is exist" },
      };

    const newUser: User = {
      id: ++id,
      name: data.name,
      email: data.email,
      password: passwordToHash(data.password),
      createdAt: getDate(),
      lastLogin: getDate(),
      status: "unverified",
    };

    MOCK_USERS.push(newUser);
    return {
      result: newUser,
      message: { status: "success", text: SYSTEM_MESSAGES.welcome(data.name) },
    };
  },
  findById: async (userId) => {
    return {
      result: MOCK_USERS.find((u) => u.id === userId) ?? null,
    };
  },
  findByEmail: async (userEmail) => {
    return {
      result: MOCK_USERS.find((u) => u.email === userEmail) ?? null,
    };
  },
  blockUsers: async (userIds) => {
    const ids = Array.isArray(userIds) ? userIds : [userIds];

    ids.forEach((id) => {
      const user = MOCK_USERS.find((u) => u.id === Number(id));

      if (user) user.status = "blocked";
    });

    return {
      result: null,
      message: {
        status: "success",
        text: SYSTEM_MESSAGES.userBlocked(ids.length),
      },
    };
  },
  unblockUsers: async (userIds) => {
    const ids = Array.isArray(userIds) ? userIds : [userIds];

    ids.forEach((id) => {
      const user = MOCK_USERS.find((u) => u.id === Number(id));

      if (user) user.status = "active";
    });

    return {
      result: null,
      message: {
        status: "success",
        text: SYSTEM_MESSAGES.userUnblocked(ids.length),
      },
    };
  },
  clear: async () => {
    const blockedUser = MOCK_USERS.filter((u) => u.status === "blocked").map(
      (u) => u.id,
    );
    blockedUser.forEach((id) => {
      const index = MOCK_USERS.findIndex((u) => u.id === id);
      if (index) MOCK_USERS.splice(index, 1);
    });
    return {
      result: null,
      message: {
        status: "success",
        text: SYSTEM_MESSAGES.cleared(blockedUser.length),
      },
    };
  },
  update: async (userData) => {
    const { id } = userData;
    const user = MOCK_USERS.find((u) => u.id === id);
    if (!user)
      return {
        result: null,
        message: { status: "warning", text: SYSTEM_MESSAGES.notFound },
      };
    if (user.password === passwordToHash(userData.password))
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.passwordsDoNotMatch,
        },
      };
    Object.assign(user, {
      name: userData.name,
      email: userData.email,
      password: passwordToHash(userData.newPassword),
    } satisfies CreatUserData);
    const result = MOCK_USERS.find((u) => u.id === id);
    if (!result) {
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.eternalError,
        },
      };
    }
    return {
      result,
      message: {
        status: "success",
        text: SYSTEM_MESSAGES.userUpdated(user.name),
      },
    };
  },
  delete: async (userIds) => {
    const ids = Array.isArray(userIds) ? userIds : [userIds];
    ids.forEach((id) => {
      const index = MOCK_USERS.findIndex((u) => u.id === Number(id));
      MOCK_USERS.splice(index, 1);
    });
    return {
      result: null,
      message: {
        status: "success",
        text: SYSTEM_MESSAGES.userDeleted(userIds.length),
      },
    };
  },
  findAll: async () => ({ result: MOCK_USERS }),
  login: async (loginData) => {
    const { email, password } = loginData;
    const user = (await MOCK_USERS.find((u) => u.email === email)) ?? null;
    if (!user)
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.noUsers,
        },
      };
    if (user.password !== passwordToHash(password))
      return {
        result: null,
        message: {
          status: "warning",
          text: SYSTEM_MESSAGES.incorrectpassword,
        },
      };
    if (user.status === "blocked") {
      return {
        result: null,
        message: {
          status: "danger",
          text: SYSTEM_MESSAGES.userIsBlocked(loginData.email),
        },
      };
    }
    user.lastLogin = getDate();
    return {
      result: user,
      message: {
        status: "info",
        text: SYSTEM_MESSAGES.welcome(user.name),
      },
    };
  },
};

export default MockUserRepository;
