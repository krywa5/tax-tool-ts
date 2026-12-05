import React, { createRef } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { ManualFields } from "components/manual-fields/ManualFields";
import { AppProvider } from "contexts/AppContext";
import { CountryContext } from "contexts/CountryContext";

const createCountryContextValue = (overrides = {}) => ({
  income: null,
  paidTax: null,
  additionalIncome: null,
  startDate: null,
  endDate: null,
  paymentDate: null,
  currencyValue: 0,
  currencyValueDate: null,
  currencyTable: "",
  dailyDiet: 0,
  workDays: 0,
  workMonths: 0,
  daysInPoland: 0,
  taxPLN: 0,
  incomePLN: 0,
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

describe("ManualFields", () => {
  it("calls context setters when user fills manual inputs", () => {
    const setIncome = jest.fn();
    const setStartDate = jest.fn();
    const setEndDate = jest.fn();
    const setDaysInPoland = jest.fn();

    const ctx = createCountryContextValue({
      setIncome,
      setStartDate,
      setEndDate,
      setDaysInPoland,
    });

    render(
      <AppProvider>
        <CountryContext.Provider value={ctx}>
          <ManualFields
            selectedCountry="germany"
            firstInput={createRef<HTMLInputElement>()}
          />
        </CountryContext.Provider>
      </AppProvider>,
    );

    fireEvent.change(screen.getByLabelText("Przychód"), {
      target: { value: "4200.5" },
    });
    expect(setIncome).toHaveBeenCalledWith(4200.5);

    fireEvent.blur(screen.getByLabelText("Dzień rozpoczęcia pracy"), {
      target: { value: "2023-01-10" },
    });
    expect(setStartDate).toHaveBeenCalledWith(new Date("2023-01-10"));

    fireEvent.blur(screen.getByLabelText("Dzień zakończenia pracy"), {
      target: { value: "2023-02-10" },
    });
    expect(setEndDate).toHaveBeenCalledWith(new Date("2023-02-10"));

    fireEvent.change(screen.getByLabelText("Dni w Polsce"), {
      target: { value: "4.9" },
    });
    expect(setDaysInPoland).toHaveBeenCalledWith(4);
  });
});
