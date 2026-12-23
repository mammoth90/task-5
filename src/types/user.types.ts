interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  lastLogin: string;
  createdAt: string;
  status: "unverified" | "active" | "blocked";
}

type CreatUserData = Pick<User, "email" | "password" | "name">;
type UpdateUserData = Partial<CreatUserData> & { id: number };
type LoginUserData = Pick<User, "email" | "password">;
export type { User, CreatUserData, UpdateUserData, LoginUserData };
