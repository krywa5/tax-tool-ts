import React from "react";

import { render, screen } from "@testing-library/react";
import { FieldGroupDivider } from "components/field-group-divider/FieldGroupDivider";

describe("FieldGroupDivider", () => {
  it("renders divider text", () => {
    render(<FieldGroupDivider text="Wartości obliczane automatycznie" />);

    expect(
      screen.getByText("Wartości obliczane automatycznie"),
    ).toBeInTheDocument();
  });
});
