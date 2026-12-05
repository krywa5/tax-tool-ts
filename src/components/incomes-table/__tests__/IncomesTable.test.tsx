import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { IncomesTable } from "components/incomes-table/IncomesTable";
import { AppProvider } from "contexts/AppContext";
import { IncomesTableContext } from "contexts/IncomesTableContext";
import { Income } from "types/Income";

const sampleIncome: Income = {
  id: "income-1",
  startDate: new Date("2023-05-01"),
  endDate: new Date("2023-05-10"),
  paymentDate: new Date("2023-05-10"),
  daysInPoland: 2,
  currencyTable: "088/A/NBP/2023",
  currencyValue: 4.5,
  currencyValueDate: new Date("2023-05-09"),
  incomeAbroad: 3000,
  additionalIncome: 0,
  paidTax: 200,
  taxPLN: 900,
  incomePLN: 12000,
};

describe("IncomesTable", () => {
  it("renders income rows, overall totals, and calls removeIncome on delete click", () => {
    const removeIncome = jest.fn();

    render(
      <AppProvider>
        <IncomesTableContext.Provider
          value={{
            incomes: [sampleIncome],
            addNewIncome: jest.fn(),
            removeIncome,
            resetIncomes: jest.fn(),
          }}
        >
          <IncomesTable selectedCountry="germany" />
        </IncomesTableContext.Provider>
      </AppProvider>,
    );

    expect(screen.getByText("1.")).toBeInTheDocument();
    expect(screen.getByText("088/A/NBP/2023")).toBeInTheDocument();
    expect(screen.getByText("Łącznie")).toBeInTheDocument();
    expect(
      screen.getAllByText(/12[\s,.]?000[.,]00/).length,
    ).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole("button", { name: "delete" }));
    expect(removeIncome).toHaveBeenCalledWith("income-1");
  });
});
