import React from "react";

import { render, screen } from "@testing-library/react";
import { Copyright } from "components/copyright/Copyright";

describe("Copyright", () => {
  it("renders author mailto link and current year", () => {
    render(<Copyright />);

    const link = screen.getByRole("link", { name: "Krystian Wasilewski" });
    expect(link).toHaveAttribute("href", "mailto:k.wasilewski92@gmail.com");
    expect(
      screen.getByText(new RegExp(String(new Date().getFullYear()))),
    ).toBeInTheDocument();
  });
});
