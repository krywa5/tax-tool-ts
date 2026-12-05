import React from "react";
import { MemoryRouter } from "react-router-dom";

import { render, screen } from "@testing-library/react";
import { CountrySelect } from "components/country-select/CountrySelect";
import { AppProvider } from "contexts/AppContext";

describe("CountrySelect", () => {
  it("renders navigation label, country flags, and year selector", () => {
    render(
      <MemoryRouter>
        <AppProvider>
          <CountrySelect />
        </AppProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Wybierz kraj:")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
