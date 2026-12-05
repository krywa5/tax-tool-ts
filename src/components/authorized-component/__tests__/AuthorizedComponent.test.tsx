import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "react-toastify";

import { render, screen } from "@testing-library/react";
import { AuthorizedComponent } from "components/authorized-component/AuthorizedComponent";
import { firebaseAuth } from "infrastructure/services/firebase/firebase.service";
import { PATHS } from "routing/paths";
import { closeAuthSession, setAuthSession } from "utils/authUtils";

jest.mock("infrastructure/services/firebase/firebase.service", () => ({
  firebaseAuth: {
    currentUser: null,
  },
}));

const renderWithRoutes = () =>
  render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route
          path="/protected"
          element={
            <AuthorizedComponent>
              <div>Secret content</div>
            </AuthorizedComponent>
          }
        />
        <Route path={PATHS.loginPage} element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe("AuthorizedComponent", () => {
  beforeEach(() => {
    closeAuthSession();
    (firebaseAuth as { currentUser: unknown }).currentUser = null;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("redirects to login page and shows error toast when unauthorized", () => {
    const errorSpy = jest.spyOn(toast, "error").mockImplementation(() => "");

    renderWithRoutes();

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Secret content")).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("renders children when auth session cookie is active", () => {
    setAuthSession();

    renderWithRoutes();

    expect(screen.getByText("Secret content")).toBeInTheDocument();
  });

  it("renders children when firebaseAuth.currentUser is set", () => {
    (firebaseAuth as { currentUser: unknown }).currentUser = { uid: "123" };

    renderWithRoutes();

    expect(screen.getByText("Secret content")).toBeInTheDocument();
  });
});
