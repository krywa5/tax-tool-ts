import { Country } from "types/Country";
import { getCountriesData, getCountryData } from "utils/countryUtils";

const mockGermany: Country = {
  id: "germany",
  label: "Niemcy",
  currency: "EUR",
  diet: 49,
  dietFactor: 0.3,
  monthlyIncomeCost: 250,
  inputs: { manual: ["income"], auto: ["incomePLN"] },
  intl: { income: "Bruttoarbeitslohn" },
  subLabels: {},
};

const mockCountriesByYear: Record<string, Country[]> = {
  "2023": [mockGermany],
};

describe("countryUtils", () => {
  it("getCountriesData returns countries array for an existing year", () => {
    expect(getCountriesData(mockCountriesByYear, "2023")).toEqual([
      mockGermany,
    ]);
  });

  it("getCountriesData throws when selected year does not exist", () => {
    expect(() => getCountriesData(mockCountriesByYear, "2019")).toThrow(
      "There is no data for selected year!",
    );
  });

  it("getCountryData returns matching country data for year and country id", () => {
    expect(getCountryData(mockCountriesByYear, "2023", "germany")).toEqual(
      mockGermany,
    );
  });

  it("getCountryData throws when country is not found in selected year", () => {
    expect(() => getCountryData(mockCountriesByYear, "2023", "france")).toThrow(
      "There is no data for selected country and selected year!",
    );
  });
});
