import React from "react";

import { render, screen } from "@testing-library/react";
import { InputLabel } from "components/input-label/InputLabel";

describe("InputLabel", () => {
  it("renders label linked to input id and supports string subLabels", () => {
    render(
      <>
        <InputLabel
          label="Przychód brutto"
          labelFor="income"
          subLabels="Bruttoarbeitslohn"
        />
        <input id="income" />
      </>,
    );

    expect(screen.getByLabelText(/Przychód brutto/)).toHaveAttribute(
      "id",
      "income",
    );
    expect(screen.getByText("Bruttoarbeitslohn")).toBeInTheDocument();
    expect(screen.queryByTestId("InfoOutlinedIcon")).not.toBeInTheDocument();
  });

  it("renders array of subLabels and info icon when labelDescription is provided", () => {
    render(
      <InputLabel
        label="Dzień wypłaty"
        labelFor="paymentDate"
        labelDescription="Dodatkowy opis"
        subLabels={["Podetykieta 1", "Podetykieta 2"]}
      />,
    );

    expect(screen.getByText("Podetykieta 1")).toBeInTheDocument();
    expect(screen.getByText("Podetykieta 2")).toBeInTheDocument();
    expect(screen.getByTestId("InfoOutlinedIcon")).toBeInTheDocument();
  });
});
