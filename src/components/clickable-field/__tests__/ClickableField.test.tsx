import React from "react";
import { toast } from "react-toastify";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ClickableField } from "components/clickable-field/ClickableField";

describe("ClickableField", () => {
  const originalClipboard = navigator.clipboard;

  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
    });
    jest.restoreAllMocks();
  });

  it("copies text content without whitespace and shows success toast", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const successSpy = jest
      .spyOn(toast, "success")
      .mockImplementation(() => "");

    render(
      <ClickableField>
        <span>1 234,56</span>
      </ClickableField>,
    );

    const span = screen.getByText("1 234,56");
    // jsdom does not populate innerText from textContent automatically
    Object.defineProperty(span, "innerText", {
      value: "1 234,56",
      configurable: true,
    });

    fireEvent.click(span);

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("1234,56"));
    expect(successSpy).toHaveBeenCalledTimes(1);
  });

  it("copies input value with dot replaced by comma", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const successSpy = jest
      .spyOn(toast, "success")
      .mockImplementation(() => "");

    render(
      <ClickableField>
        <input aria-label="amount" defaultValue="1234.56" />
      </ClickableField>,
    );

    fireEvent.click(screen.getByLabelText("amount"));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("1234,56"));
    expect(successSpy).toHaveBeenCalledTimes(1);
  });

  it("shows error toast when clipboard write fails", async () => {
    const writeText = jest.fn().mockRejectedValue(new Error("Denied"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const errorSpy = jest.spyOn(toast, "error").mockImplementation(() => "");
    const consoleSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    render(
      <ClickableField>
        <input aria-label="amount" defaultValue="10.00" />
      </ClickableField>,
    );

    fireEvent.click(screen.getByLabelText("amount"));

    await waitFor(() => expect(errorSpy).toHaveBeenCalledTimes(1));
    expect(consoleSpy).toHaveBeenCalled();
  });
});
