export const SESSION_LIVE = 30 * 60 * 1000;

export const SYSTEM_MESSAGES = {
  invalidData: "Invalid data!",
  passwordResetSuccess: "Password reset successfully.",
  welcome: (name: string) =>
    `Welcome ${name}! To verify you email please check you email`,
  sayHello: (name: string) => `Welcome back ${name}`,
  wasDeleted: "User was deleted",
  verified: (email: string) => `Email: ${email} successfully verified`,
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
  invalidToken: "Invalid tokne",
  noUsers: "No registred users found",
  incorrectEmail: "Incorrect email",
  userExist: (email: string) => `User with email: ${email} is already exist`,
  connectAdmin:
    "Erernal error has accured! To proceed please connect administrator",
  emailError: "User created, bu verification letter could not be sent",
  proceedRestore: "To proceed with passwarod restore plase check your email",
  errorDuringVerification:
    "Some thing went wrong. Please try again letter usung the same link",
};

export const TOKEN_EXPIRE_AT = 3 * 24 * 60 * 60 * 1000;
export const VERIFICATION_LINK = ({
  token,
  userId,
}: {
  token: string;
  userId: number;
}) => `${process.env.BASE_URL}/verification?token=${token}&userId=${userId}`;

export const RESTORE_LINK = ({
  token,
  userId,
}: {
  token: string;
  userId: number;
}) =>
  `${process.env.BASE_URL}/restore-password?token=${token}&userId=${userId}`;
