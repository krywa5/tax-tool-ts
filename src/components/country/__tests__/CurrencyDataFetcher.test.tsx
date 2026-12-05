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

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    <div>
      <button onClick={() => setEndDate(new Date("2023-04-11"))}>
        Set Easter Tuesday
      </button>
      <button onClick={() => setEndDate(new Date("2023-05-12"))}>
        Set May 12
      </button>
      <button onClick={() => setEndDate(tomorrow)}>Set Tomorrow</button>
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

  it("populates latest published rate before holiday/weekend and caches revisits", async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () =>
          await Promise.resolve({
            rates: [
              {
                effectiveDate: "2023-04-06",
                mid: 4.68,
                no: "068/A/NBP/2023",
              },
              {
                effectiveDate: "2023-04-07",
                mid: 4.69123,
                no: "069/A/NBP/2023",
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

    fireEvent.click(screen.getByText("Set Easter Tuesday"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.6912"),
    );
    expect(screen.getByTestId("currency-table")).toHaveTextContent(
      "069/A/NBP/2023",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("Set May 12"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.6123"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Returning to Easter Tuesday restores cached rate without another network request
    fireEvent.click(screen.getByText("Set Easter Tuesday"));
    await waitFor(() =>
      expect(screen.getByTestId("currency-value")).toHaveTextContent("4.6912"),
    );
    expect(screen.getByTestId("currency-table")).toHaveTextContent(
      "069/A/NBP/2023",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows error toast and skips network call for a future date", async () => {
    const toastErrorSpy = jest
      .spyOn(toast, "error")
      .mockImplementation(() => "");
    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    renderFetcher();

    fireEvent.click(screen.getByText("Set Tomorrow"));

    await waitFor(() => expect(toastErrorSpy).toHaveBeenCalledTimes(1));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByTestId("currency-value")).toHaveTextContent("0");
    expect(screen.getByTestId("currency-table")).toHaveTextContent("");
    expect(screen.getByTestId("is-fetching")).toHaveTextContent("false");
    expect(consoleErrorSpy).toHaveBeenCalled();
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

    fireEvent.click(screen.getByText("Set May 12"));

    await waitFor(() => expect(toastErrorSpy).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("currency-value")).toHaveTextContent("0");
    expect(screen.getByTestId("currency-table")).toHaveTextContent("");
    expect(screen.getByTestId("is-fetching")).toHaveTextContent("false");
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
