export const SESSION_LIVE = 30 * 60 * 1000;

export const SYSTEM_MESSAGES = {
  welcome: (name: string) => `Welcome ${name}`,
  userBlocked: (qty: number) =>
    `${qty > 1 ? "Users are " : "User is "} blocked`,
  userUnblocked: (qty: number) =>
    `${qty > 1 ? "Users are " : "User is "} unblocked`,
  cleared: (qty: number) => `${qty} locked users cleared`,
  notFound: "User not found",
  passwordsDoNotMatch: "Passwords do not match",
  eternalError: "Eternal error! Please try again later",
  userUpdated: (name: string) => `User ${name} updated`,
  userDeleted: (qty: number) => `${qty > 1 ? "Users  " : "User  "} deleted`,
  loginError: "Incorrect email or password",
  incorrectpassword: "Incorrect password",
  userIsBlocked: (name: string) => `Email ${name} is blocked`,
  noUsers: "No registred users found",
  emailError: "User created, bu verification letter could not be sent",
};

export const TOKEN_EXPIRE_AT = 3 * 24 * 60 * 60 * 1000;
export const VERIFICATION_LINK = (token: string) =>
  `${process.env.BASE_URL}/verification?token=${token}`;
