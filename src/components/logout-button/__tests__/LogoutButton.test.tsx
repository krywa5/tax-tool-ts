import React from "react";
import { toast } from "react-toastify";

import { fireEvent, render, screen } from "@testing-library/react";
import { LogoutButton } from "components/logout-button/LogoutButton";
import { useAuth } from "hooks/useAuth";

jest.mock("hooks/useAuth");

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("LogoutButton", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.resetAllMocks();
  });

  it("opens confirmation toast and triggers signOut or dismiss from alert actions", () => {
    const signOut = jest.fn();
    mockedUseAuth.mockReturnValue({
      signIn: jest.fn(),
      isSignInPending: false,
      signOut,
      isSignOutPending: false,
    });

    let toastContent: React.ReactNode = null;
    jest.spyOn(toast, "info").mockImplementation((content) => {
      toastContent = content as React.ReactNode;
      return "logout-toast-id";
    });
    const dismissSpy = jest
      .spyOn(toast, "dismiss")
      .mockImplementation(() => {});

    render(<LogoutButton />);

    fireEvent.click(screen.getByRole("button", { name: "Wyloguj" }));
    expect(toastContent).not.toBeNull();

    render(<>{toastContent}</>);

    fireEvent.click(screen.getByRole("button", { name: "Tak" }));
    expect(signOut).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Nie" }));
    expect(dismissSpy).toHaveBeenCalledWith("logout-toast-id");
  });
});
