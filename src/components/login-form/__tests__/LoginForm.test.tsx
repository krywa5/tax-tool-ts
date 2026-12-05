import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { LoginForm } from "components/login-form/LoginForm";
import { useAuth } from "hooks/useAuth";
import { ThemeProvider } from "theme/ThemeProvider";

jest.mock("hooks/useAuth");

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("LoginForm", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("submits entered email and password via signIn", () => {
    const signIn = jest.fn();
    mockedUseAuth.mockReturnValue({
      signIn,
      isSignInPending: false,
      signOut: jest.fn(),
      isSignOutPending: false,
    });

    render(
      <ThemeProvider>
        <LoginForm />
      </ThemeProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Hasło/i), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Zaloguj" }));

    expect(signIn).toHaveBeenCalledWith("user@example.com", "secret123");
  });

  it("disables submit button while sign in is pending", () => {
    mockedUseAuth.mockReturnValue({
      signIn: jest.fn(),
      isSignInPending: true,
      signOut: jest.fn(),
      isSignOutPending: false,
    });

    render(
      <ThemeProvider>
        <LoginForm />
      </ThemeProvider>,
    );

    const submitButton = screen.getByRole("button");
    expect(submitButton).toBeDisabled();
    expect(screen.queryByText("Zaloguj")).not.toBeInTheDocument();
  });
});
