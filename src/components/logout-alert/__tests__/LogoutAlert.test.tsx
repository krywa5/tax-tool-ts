import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { LogoutAlert } from "components/logout-alert/LogoutAlert";

describe("LogoutAlert", () => {
  it("calls logout and dismiss handlers on button clicks", () => {
    const logout = jest.fn();
    const dismiss = jest.fn();

    render(
      <LogoutAlert logout={logout} dismiss={dismiss} isLogoutPending={false} />,
    );

    expect(
      screen.getByText("Czy na pewno chcesz się wylogować?"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tak" }));
    expect(logout).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Nie" }));
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it("hides confirmation text while logout is pending", () => {
    render(
      <LogoutAlert
        logout={jest.fn()}
        dismiss={jest.fn()}
        isLogoutPending={true}
      />,
    );

    expect(screen.queryByText("Tak")).not.toBeInTheDocument();
  });
});
