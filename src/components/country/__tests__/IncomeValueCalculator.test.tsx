import React, { FunctionComponent, useContext } from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { IncomeValueCalculator } from "components/country/IncomeValueCalculator";
import { AppProvider } from "contexts/AppContext";
import { CountryContext, CountryProvider } from "contexts/CountryContext";

const IncomeConsumer: FunctionComponent = () => {
  const { incomePLN, setIncome, setCurrencyValue, setWorkDays, setWorkMonths } =
    useContext(CountryContext);

  const populateValues = () => {
    setIncome(1000);
    setCurrencyValue(4);
    setWorkDays(10);
    setWorkMonths(1);
  };

  return (
    <div>
      <button onClick={populateValues}>Populate</button>
      <div data-testid="income-pln">{incomePLN}</div>
    </div>
  );
};

describe("IncomeValueCalculator", () => {
  it("keeps incomePLN at 0 when income is not set and calculates when values are provided", () => {
    render(
      <AppProvider>
        <CountryProvider>
          <IncomeValueCalculator selectedCountry="germany">
            <IncomeConsumer />
          </IncomeValueCalculator>
        </CountryProvider>
      </AppProvider>,
    );

    expect(screen.getByTestId("income-pln")).toHaveTextContent("0");

    fireEvent.click(screen.getByText("Populate"));

    // Germany monthlyIncomeCost = 250, dailyDiet = 0 here: (1000 - 0) * 4 - 1 * 250 = 3750
    expect(screen.getByTestId("income-pln")).toHaveTextContent("3750");
  });
});
