import type {
  User,
  CreatUserData,
  UpdateUserData,
  LoginUserData,
  RestorePasswordData,
  VerificatopData,
} from "../../types/user.types.js";
import type { ServiceMessage } from "../../types/service.message.js";
export type ServiceResponse<T> = {
  result: T;
  message?: ServiceMessage;
};
export type UserRepositoryType = {
  restorePassword: (
    data: RestorePasswordData,
  ) => Promise<ServiceResponse<null>>;
  sendRestoreToken: (email: string) => Promise<ServiceResponse<null>>;
  checkToken: (data: VerificatopData) => Promise<ServiceResponse<User | null>>;
  create: (data: CreatUserData) => Promise<ServiceResponse<User | null>>;
  update: (data: UpdateUserData) => Promise<ServiceResponse<User | null>>;
  blockUsers: (userIds: number[]) => Promise<ServiceResponse<null>>;
  clear: () => Promise<ServiceResponse<null>>;
  unblockUsers: (useIds: number[]) => Promise<ServiceResponse<null>>;
  delete: (ids: number[]) => Promise<ServiceResponse<null>>;
  findById: (id: number) => Promise<ServiceResponse<User | null>>;
  findByEmail: (email: string) => Promise<ServiceResponse<User | null>>;
  findAll: () => Promise<ServiceResponse<User[] | []>>;
  login: (userData: LoginUserData) => Promise<ServiceResponse<User | null>>;
};
