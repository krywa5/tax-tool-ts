import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { fireEvent, render, screen, within } from "@testing-library/react";
import { SelectYear } from "components/select-year/SelectYear";
import { AppContext } from "contexts/AppContext";
import { Country } from "types/Country";

const makeCountry = (id: string): Country => ({
  id,
  label: id,
  currency: "EUR",
  diet: 40,
  dietFactor: 0.3,
  monthlyIncomeCost: 250,
  inputs: { manual: [], auto: [] },
  intl: {},
  subLabels: {},
});

const countriesData: Record<string, Country[]> = {
  "2021": [makeCountry("germany")],
  "2022": [makeCountry("germany"), makeCountry("denmark")],
  "2023": [makeCountry("germany"), makeCountry("denmark")],
};

describe("SelectYear", () => {
  it("lists all available years on home route and calls setSelectedYear on change", () => {
    const setSelectedYear = jest.fn();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppContext.Provider
          value={{
            user: null,
            setUser: jest.fn(),
            selectedYear: "2023",
            setSelectedYear,
            availableYears: ["2021", "2022", "2023"],
            countriesData,
          }}
        >
          <Routes>
            <Route path="/" element={<SelectYear />} />
          </Routes>
        </AppContext.Provider>
      </MemoryRouter>,
    );

    fireEvent.mouseDown(screen.getByRole("button"));
    const listbox = screen.getByRole("listbox");

    expect(within(listbox).getByText("2021")).toBeInTheDocument();
    expect(within(listbox).getByText("2022")).toBeInTheDocument();
    expect(within(listbox).getByText("2023")).toBeInTheDocument();

    fireEvent.click(within(listbox).getByText("2021"));
    expect(setSelectedYear).toHaveBeenCalledWith("2021");
  });

  it("filters available years to those containing the selected country", () => {
    render(
      <MemoryRouter initialEntries={["/denmark"]}>
        <AppContext.Provider
          value={{
            user: null,
            setUser: jest.fn(),
            selectedYear: "2023",
            setSelectedYear: jest.fn(),
            availableYears: ["2021", "2022", "2023"],
            countriesData,
          }}
        >
          <Routes>
            <Route path="/:countryId" element={<SelectYear />} />
          </Routes>
        </AppContext.Provider>
      </MemoryRouter>,
    );

    fireEvent.mouseDown(screen.getByRole("button"));
    const listbox = screen.getByRole("listbox");

    expect(within(listbox).queryByText("2021")).not.toBeInTheDocument();
    expect(within(listbox).getByText("2022")).toBeInTheDocument();
    expect(within(listbox).getByText("2023")).toBeInTheDocument();
  });
});
