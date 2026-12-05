import React from "react";

import { render, screen } from "@testing-library/react";
import { IncomeList } from "components/country/IncomeList";
import { AppProvider } from "contexts/AppContext";
import { IncomesTableProvider } from "contexts/IncomesTableContext";
import { ThemeProvider } from "theme/ThemeProvider";

describe("IncomeList", () => {
  it("renders heading with country label and incomes table", () => {
    render(
      <ThemeProvider>
        <AppProvider>
          <IncomesTableProvider>
            <IncomeList selectedCountry="germany" />
          </IncomesTableProvider>
        </AppProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText("Lista przychodów")).toBeInTheDocument();
    expect(screen.getByText(/Niemcy/)).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
