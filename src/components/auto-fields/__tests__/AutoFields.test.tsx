import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { AutoFields } from "components/auto-fields/AutoFields";
import { AppProvider } from "contexts/AppContext";
import { CountryContext } from "contexts/CountryContext";
import { ThemeProvider } from "theme/ThemeProvider";

jest.mock("components/loading-backdrop/LoadingBackdrop", () => ({
  LoadingBackdrop: () => <div data-testid="loading-backdrop" />,
}));

const createCountryContextValue = (overrides = {}) => ({
  income: null,
  paidTax: null,
  additionalIncome: null,
  startDate: null,
  endDate: null,
  paymentDate: null,
  currencyValue: 4.5,
  currencyValueDate: new Date("2023-05-09"),
  currencyTable: "088/A/NBP/2023",
  dailyDiet: 14.7,
  workDays: 10,
  workMonths: 1,
  daysInPoland: 0,
  taxPLN: 1350,
  incomePLN: 20000,
  isCurrencyDataFetching: false,
  setIsCurrencyDataFetching: jest.fn(),
  setIncomePLN: jest.fn(),
  setTaxPLN: jest.fn(),
  setDaysInPoland: jest.fn(),
  setWorkMonths: jest.fn(),
  setWorkDays: jest.fn(),
  setDailyDiet: jest.fn(),
  setCurrencyTable: jest.fn(),
  setCurrencyValueDate: jest.fn(),
  setCurrencyValue: jest.fn(),
  setPaymentDate: jest.fn(),
  setEndDate: jest.fn(),
  setStartDate: jest.fn(),
  setAdditionalIncome: jest.fn(),
  setPaidTax: jest.fn(),
  setIncome: jest.fn(),
  resetManualInputs: jest.fn(),
  resetCurrencyData: jest.fn(),
  ...overrides,
});

describe("AutoFields", () => {
  it("renders calculated values and triggers setters on editable inputs", () => {
    const setCurrencyValue = jest.fn();
    const setWorkMonths = jest.fn();
    const setDailyDiet = jest.fn();
    const ctx = createCountryContextValue({
      setCurrencyValue,
      setWorkMonths,
      setDailyDiet,
    });

    render(
      <ThemeProvider>
        <AppProvider>
          <CountryContext.Provider value={ctx}>
            <AutoFields selectedCountry="germany" />
          </CountryContext.Provider>
        </AppProvider>
      </ThemeProvider>,
    );

    expect(screen.getByText(/088\/A\/NBP\/2023/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Kurs waluty"), {
      target: { value: "4.6123" },
    });
    expect(setCurrencyValue).toHaveBeenCalledWith(4.6123);

    fireEvent.change(screen.getByLabelText("Ilość miesięcy zagranicą"), {
      target: { value: "3" },
    });
    expect(setWorkMonths).toHaveBeenCalledWith(3);

    fireEvent.change(screen.getByLabelText("Wysokość diety za dzień"), {
      target: { value: "15.5" },
    });
    expect(setDailyDiet).toHaveBeenCalledWith(15.5);

    expect(screen.getByLabelText("Wartość diet")).toHaveValue(147);
    expect(screen.getByLabelText("Wartość przychodu")).toHaveValue(20000);
    expect(screen.queryByTestId("loading-backdrop")).not.toBeInTheDocument();
  });

  it("renders loading backdrop while currency data is fetching", () => {
    const ctx = createCountryContextValue({ isCurrencyDataFetching: true });

    render(
      <ThemeProvider>
        <AppProvider>
          <CountryContext.Provider value={ctx}>
            <AutoFields selectedCountry="germany" />
          </CountryContext.Provider>
        </AppProvider>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("loading-backdrop")).toBeInTheDocument();
  });
});
