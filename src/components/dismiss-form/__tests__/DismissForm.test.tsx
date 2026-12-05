import React from "react";

import { fireEvent, render, screen } from "@testing-library/react";
import { DismissForm } from "components/dismiss-form/DismissForm";

describe("DismissForm", () => {
  it("renders text and invokes accept and reject handlers", () => {
    const acceptHandler = jest.fn();
    const rejectHandler = jest.fn();

    render(
      <DismissForm
        text="Czy kontynuować?"
        acceptBtnText="Akceptuj"
        rejectBtnText="Anuluj"
        acceptHandler={acceptHandler}
        rejectHandler={rejectHandler}
      />,
    );

    expect(screen.getByText("Czy kontynuować?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Akceptuj" }));
    expect(acceptHandler).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Anuluj" }));
    expect(rejectHandler).toHaveBeenCalledTimes(1);
  });
});
