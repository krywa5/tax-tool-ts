import React from "react";
import { MemoryRouter } from "react-router-dom";

import { render, screen } from "@testing-library/react";
import { CountryFlags } from "components/country-flags/CountryFlags";
import { AppContext } from "contexts/AppContext";
import { Country } from "types/Country";

const mockCountries: Country[] = [
  {
    id: "germany",
    label: "Niemcy",
    currency: "EUR",
    diet: 49,
    dietFactor: 0.3,
    monthlyIncomeCost: 250,
    inputs: { manual: [], auto: [] },
    intl: {},
    subLabels: {},
  },
  {
    id: "france",
    label: "Francja",
    currency: "EUR",
    diet: 50,
    dietFactor: 0.3,
    monthlyIncomeCost: 250,
    inputs: { manual: [], auto: [] },
    intl: {},
    subLabels: {},
  },
];

describe("CountryFlags", () => {
  it("renders a flag item for each country in the selected year", () => {
    render(
      <MemoryRouter>
        <AppContext.Provider
          value={{
            user: null,
            setUser: jest.fn(),
            selectedYear: "2023",
            setSelectedYear: jest.fn(),
            availableYears: ["2023"],
            countriesData: { "2023": mockCountries },
          }}
        >
          <CountryFlags />
        </AppContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByAltText("country flag")).toHaveLength(2);
  });
});
