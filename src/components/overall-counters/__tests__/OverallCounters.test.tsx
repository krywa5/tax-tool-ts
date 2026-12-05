import React from "react";

import { Table, TableFooter } from "@mui/material";
import { render, screen } from "@testing-library/react";
import { OverallCounters } from "components/overall-counters/OverallCounters";
import { numberToLocaleString } from "utils/numberUtils";

describe("OverallCounters", () => {
  it("renders only totals corresponding to enabled manual and auto fields", () => {
    render(
      <Table>
        <TableFooter>
          <OverallCounters
            values={{
              taxAbroad: 100,
              incomeAbroad: 2000,
              taxPLN: 450,
              incomePLN: 9000,
            }}
            manualFields={["startDate", "endDate", "income"]}
            autoFields={["currencyValue", "incomePLN"]}
          />
        </TableFooter>
      </Table>,
    );

    expect(screen.getByText("Łącznie")).toBeInTheDocument();
    expect(screen.getByText(numberToLocaleString(2000))).toBeInTheDocument();
    expect(screen.getByText(numberToLocaleString(9000))).toBeInTheDocument();
    expect(
      screen.queryByText(numberToLocaleString(100)),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(numberToLocaleString(450)),
    ).not.toBeInTheDocument();
  });

  it("renders tax totals when paidTax and taxPLN are enabled", () => {
    render(
      <Table>
        <TableFooter>
          <OverallCounters
            values={{
              taxAbroad: 150,
              incomeAbroad: 2500,
              taxPLN: 675,
              incomePLN: 11250,
            }}
            manualFields={["startDate", "endDate", "paidTax", "income"]}
            autoFields={["taxPLN", "incomePLN"]}
          />
        </TableFooter>
      </Table>,
    );

    expect(screen.getByText(numberToLocaleString(150))).toBeInTheDocument();
    expect(screen.getByText(numberToLocaleString(675))).toBeInTheDocument();
  });
});
