import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { PrintButton } from "components/print-button/PrintButton";
import { ThemeProvider } from "theme/ThemeProvider";

describe("PrintButton", () => {
  const originalPrint = window.print;

  afterEach(() => {
    window.print = originalPrint;
  });

  it("calls window.print when clicked", () => {
    const printMock = jest.fn();
    window.print = printMock;

    render(
      <ThemeProvider>
        <PrintButton />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(printMock).toHaveBeenCalledTimes(1);
  });
});
