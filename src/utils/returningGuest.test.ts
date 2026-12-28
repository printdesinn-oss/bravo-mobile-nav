import { getCookie } from "cookies-next";
import { getReturningGuest, maskEmail } from "./returningGuest";

jest.mock("cookies-next", () => ({ getCookie: jest.fn() }));

const mockCookies = (cookies: Record<string, string>) => {
  (getCookie as jest.Mock).mockImplementation((name: string) => cookies[name]);
};

describe("maskEmail", () => {
  it("keeps only the edges of the name", () => {
    expect(maskEmail("mister@example.com")).toBe("m*****r@example.com");
    expect(maskEmail("a@example.com")).toBe("a*****@example.com");
    expect(maskEmail("broken")).toBe("");
  });
});

describe("getReturningGuest", () => {
  const user = JSON.stringify({ id: 1, email: "mister@example.com", firstName: "Alex" });

  it("finds a visitor who was here before and is logged out", () => {
    mockCookies({ user });
    expect(getReturningGuest()).toEqual({ email: "mister@example.com", firstName: "Alex" });
  });

  it("ignores new guests, logged-in users and a broken cookie", () => {
    mockCookies({});
    expect(getReturningGuest()).toBeNull();
    mockCookies({ user, token: "token" });
    expect(getReturningGuest()).toBeNull();
    mockCookies({ user: "{" });
    expect(getReturningGuest()).toBeNull();
  });
});
