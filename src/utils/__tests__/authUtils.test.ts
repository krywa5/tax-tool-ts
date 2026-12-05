import {
  closeAuthSession,
  isAuthSession,
  setAuthSession,
} from "utils/authUtils";

describe("authUtils", () => {
  beforeEach(() => {
    closeAuthSession();
  });

  it("returns false when auth session cookie is not set", () => {
    expect(isAuthSession()).toBe(false);
  });

  it("returns true after setting auth session", () => {
    setAuthSession();
    expect(isAuthSession()).toBe(true);
  });

  it("returns false after closing auth session", () => {
    setAuthSession();
    expect(isAuthSession()).toBe(true);

    closeAuthSession();
    expect(isAuthSession()).toBe(false);
  });

  it("detects auth cookie even when other cookies exist", () => {
    document.cookie = "other_cookie=abc; path=/";
    setAuthSession();

    expect(isAuthSession()).toBe(true);
  });
});
