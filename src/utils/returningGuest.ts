import { getCookie } from "cookies-next";
import { CookieName } from "@/enums";

export type TReturningGuest = {
  email?: string;
};

export const maskEmail = (email: string): string => {
  const [name, domain] = email.split("@");

  if (!name || !domain) {
    return "";
  }

  return `${name[0]}*****${name.length > 1 ? name[name.length - 1] : ""}@${domain}`;
};

/** A visitor with no token but with the user cookie that a previous session has left. */
export const getReturningGuest = (): TReturningGuest | null => {
  const userCookie = getCookie(CookieName.User);

  if (getCookie(CookieName.Token) || !userCookie) {
    return null;
  }

  try {
    const { id, email } = JSON.parse(String(userCookie)) ?? {};

    return id ? { email } : null;
  } catch {
    return null;
  }
};
