import React from "react";

import { render, screen } from "@testing-library/react";
import { Logo } from "components/logo/Logo";

describe("Logo", () => {
  it("renders primary logo by default and supports secondary variant", () => {
    const { rerender } = render(<Logo />);
    const primaryImg = screen.getByAltText("logo");
    expect(primaryImg).toHaveAttribute("src", "logo-primary.png");

    rerender(<Logo variant="secondary" />);
    expect(screen.getByAltText("logo")).toHaveAttribute(
      "src",
      "logo-secondary.png",
    );
  });
});
