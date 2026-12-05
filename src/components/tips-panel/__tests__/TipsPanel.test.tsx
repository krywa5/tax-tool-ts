import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { TipsPanel } from "components/tips-panel/TipsPanel";
import { AppContext } from "contexts/AppContext";
import { ThemeProvider } from "theme/ThemeProvider";
import { Country } from "types/Country";

const makeCountry = (id: string, tips?: string[]): Country => ({
  id,
  label: id,
  currency: "EUR",
  diet: 49,
  dietFactor: 0.3,
  monthlyIncomeCost: 250,
  inputs: { manual: [], auto: [] },
  intl: {},
  subLabels: {},
  tips,
});

const renderTips = (country: Country) =>
  render(
    <ThemeProvider>
      <AppContext.Provider
        value={{
          user: null,
          setUser: jest.fn(),
          selectedYear: "2023",
          setSelectedYear: jest.fn(),
          availableYears: ["2023"],
          countriesData: { "2023": [country] },
        }}
      >
        <TipsPanel selectedCountry={country.id} />
      </AppContext.Provider>
    </ThemeProvider>,
  );

describe("TipsPanel", () => {
  it("renders nothing when selected country has no tips", () => {
    renderTips(makeCountry("germany", []));

    expect(screen.queryByText("Pamiętaj")).not.toBeInTheDocument();
  });

  it("renders tips and toggles panel visibility on icon clicks", () => {
    renderTips(makeCountry("netherlands", ["Wskazówka 1", "Wskazówka 2"]));

    expect(screen.getByText("Pamiętaj")).toBeInTheDocument();
    expect(screen.getByText("Wskazówka 1")).toBeInTheDocument();
    expect(screen.getByText("Wskazówka 2")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("InfoOutlinedIcon"));
    fireEvent.click(screen.getByTestId("CancelOutlinedIcon"));

    expect(screen.getByText("Pamiętaj")).toBeInTheDocument();
  });
});
