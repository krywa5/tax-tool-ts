import React, { FunctionComponent, useContext } from "react";
import { toast } from "react-toastify";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CurrencyDataFetcher } from "components/country/CurrencyDataFetcher";
import { AppProvider } from "contexts/AppContext";
import { CountryContext, CountryProvider } from "contexts/CountryContext";

const TestConsumer: FunctionComponent = () => {
  const { currencyValue, currencyTable, isCurrencyDataFetching, setEndDate } =
    useContext(CountryContext);

  return (
    <div>
      <button onClick={() => setEndDate(new Date("2023-05-10"))}>
        Set May 10
      </button>
      <button onClick={() => setEndDate(new Date("2023-05-12"))}>
        Set May 12
      </button>
      <div data-testid="currency-value">{currencyValue}</div>
      <div data-testid="currency-table">{currencyTable ?? ""}</div>
      <div data-testid="is-fetching">{String(isCurrencyDataFetching)}</div>
    </div>
  );
};

const renderFetcher = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retryDelay: 0,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <CountryProvider>
          <CurrencyDataFetcher selectedCountry="germany">
            <TestConsumer />
          </CurrencyDataFetcher>
        </CountryProvider>
      </AppProvider>
    </QueryClientProvider>,
  );
};

describe("CurrencyDataFetcher", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("populates currency data from API and uses cache when revisiting a date", async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () =>
          await Promise.resolve({
            rates: [
              {
                effectiveDate: "2023-05-09",
                mid: 4.55123,
                no: "088/A/NBP/2023",
              },
            ],
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () =>
          await Promise.resolve({
            rates: [
              {
                effectiveDate: "2023-05-11",
                mid: 4.61234,
                no: "090/A/NBP/2023",
              },
            ],
          }),
      });
    global.fetch = fetchMock;

    renderFetcher();

    fireEvent.click(screen.getByText("Set May 10"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.5512"),
    );
    expect(screen.getByTestId("currency-table")).toHaveTextContent(
      "088/A/NBP/2023",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("Set May 12"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.6123"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Returning to May 10 should restore cached values without a new network call
    fireEvent.click(screen.getByText("Set May 10"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.5512"),
    );
    expect(screen.getByTestId("currency-table")).toHaveTextContent(
      "088/A/NBP/2023",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows error toast and keeps currency values reset when request fails", async () => {
    const toastErrorSpy = jest
      .spyOn(toast, "error")
      .mockImplementation(() => "");
    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
    });

    renderFetcher();

    fireEvent.click(screen.getByText("Set May 10"));

    await waitFor(() => expect(toastErrorSpy).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("currency-value")).toHaveTextContent("0");
    expect(screen.getByTestId("currency-table")).toHaveTextContent("");
    expect(screen.getByTestId("is-fetching")).toHaveTextContent("false");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
