import React from "react";
import { toast, ToastContentProps } from "react-toastify";

import { fireEvent, render, screen } from "@testing-library/react";
import { YearConflictAlertListener } from "components/YearConflictAlert";
import { AppContext } from "contexts/AppContext";

const createToastContentProps = (closeToast: () => void): ToastContentProps => {
  const emptyObject: unknown = {};
  return {
    closeToast,
    toastProps: emptyObject as ToastContentProps["toastProps"],
  };
};

const createAppContextValue = (overrides = {}) => ({
  user: null,
  setUser: jest.fn(),
  selectedYear: "2023",
  setSelectedYear: jest.fn(),
  availableYears: ["2022", "2023"],
  countriesData: {},
  ...overrides,
});

describe("YearConflictAlertListener", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("does not trigger warning when endDate is null or matches selectedYear", () => {
    const warnSpy = jest.spyOn(toast, "warn").mockImplementation(() => "");
    const ctx = createAppContextValue({ selectedYear: "2023" });

    const { rerender } = render(
      <AppContext.Provider value={ctx}>
        <YearConflictAlertListener endDate={null}>
          <span>Content</span>
        </YearConflictAlertListener>
      </AppContext.Provider>,
    );

    expect(screen.getByText("Content")).toBeInTheDocument();
    expect(warnSpy).not.toHaveBeenCalled();

    rerender(
      <AppContext.Provider value={ctx}>
        <YearConflictAlertListener endDate={new Date("2023-06-15")}>
          <span>Content</span>
        </YearConflictAlertListener>
      </AppContext.Provider>,
    );

    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("shows warning toast and updates selectedYear when accepted for available year", () => {
    const closeToast = jest.fn();
    let toastContent: React.ReactNode = null;

    jest.spyOn(toast, "warn").mockImplementation((content) => {
      if (typeof content === "function") {
        toastContent = content(createToastContentProps(closeToast));
      }
      return "warn-id";
    });

    const setSelectedYear = jest.fn();
    const ctx = createAppContextValue({
      selectedYear: "2023",
      setSelectedYear,
      availableYears: ["2022", "2023"],
    });

    render(
      <AppContext.Provider value={ctx}>
        <YearConflictAlertListener endDate={new Date("2022-06-15")}>
          <span>Content</span>
        </YearConflictAlertListener>
      </AppContext.Provider>,
    );

    expect(toastContent).not.toBeNull();
    render(<>{toastContent}</>);

    fireEvent.click(screen.getByRole("button", { name: "Zmień" }));

    expect(setSelectedYear).toHaveBeenCalledWith("2022");
    expect(closeToast).toHaveBeenCalledTimes(1);
  });

  it("shows error toast when accepting a year not present in availableYears", () => {
    const closeToast = jest.fn();
    let toastContent: React.ReactNode = null;

    jest.spyOn(toast, "warn").mockImplementation((content) => {
      if (typeof content === "function") {
        toastContent = content(createToastContentProps(closeToast));
      }
      return "warn-id";
    });
    const errorSpy = jest.spyOn(toast, "error").mockImplementation(() => "");

    const setSelectedYear = jest.fn();
    const ctx = createAppContextValue({
      selectedYear: "2023",
      setSelectedYear,
      availableYears: ["2022", "2023"],
    });

    render(
      <AppContext.Provider value={ctx}>
        <YearConflictAlertListener endDate={new Date("2018-06-15")}>
          <span>Content</span>
        </YearConflictAlertListener>
      </AppContext.Provider>,
    );

    render(<>{toastContent}</>);
    fireEvent.click(screen.getByRole("button", { name: "Zmień" }));

    expect(setSelectedYear).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(closeToast).toHaveBeenCalledTimes(1);
  });

  it("closes toast without changing year when rejected", () => {
    const closeToast = jest.fn();
    let toastContent: React.ReactNode = null;

    jest.spyOn(toast, "warn").mockImplementation((content) => {
      if (typeof content === "function") {
        toastContent = content(createToastContentProps(closeToast));
      }
      return "warn-id";
    });

    const setSelectedYear = jest.fn();
    const ctx = createAppContextValue({
      selectedYear: "2023",
      setSelectedYear,
    });

    render(
      <AppContext.Provider value={ctx}>
        <YearConflictAlertListener endDate={new Date("2022-06-15")}>
          <span>Content</span>
        </YearConflictAlertListener>
      </AppContext.Provider>,
    );

    render(<>{toastContent}</>);
    fireEvent.click(screen.getByRole("button", { name: "Zostaw" }));

    expect(setSelectedYear).not.toHaveBeenCalled();
    expect(closeToast).toHaveBeenCalledTimes(1);
  });
});
