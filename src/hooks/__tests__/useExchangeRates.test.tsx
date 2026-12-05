import React, { FunctionComponent, PropsWithChildren } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useExchangeRates } from "hooks/useExchangeRates";
import { ExchangeRatesError } from "infrastructure/services/nbp/api/getExchangeRates";
import { formatDateToISO } from "utils/dateUtils";

const createWrapper = (): FunctionComponent<PropsWithChildren> => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retryDelay: 0,
      },
    },
  });

  const Wrapper: FunctionComponent<PropsWithChildren> = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return Wrapper;
};

describe("useExchangeRates", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("does not fetch when startDate or endDate is empty", () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    const { result } = renderHook(
      () => useExchangeRates({ startDate: "", endDate: "", currency: "EUR" }),
      { wrapper: createWrapper() },
    );

    expect(result.current.fetchStatus).toBe("idle");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches date range from NBP API, returns the latest rate, and caches it", async () => {
    const olderRate = {
      effectiveDate: "2023-05-05",
      mid: 4.581,
      no: "086/A/NBP/2023",
    };
    const latestRate = {
      effectiveDate: "2023-05-09",
      mid: 4.5512,
      no: "088/A/NBP/2023",
    };

    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () =>
        await Promise.resolve({
          rates: [olderRate, latestRate],
        }),
    });
    global.fetch = fetchMock;

    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      ({ startDate, endDate, currency }) =>
        useExchangeRates({ startDate, endDate, currency }),
      {
        wrapper,
        initialProps: {
          startDate: "2023-04-29",
          endDate: "2023-05-09",
          currency: "EUR",
        },
      },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(latestRate);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.nbp.pl/api/exchangerates/rates/a/eur/2023-04-29/2023-05-09/?format=json",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    // Re-rendering with the same key should serve from cache without another fetch
    rerender({
      startDate: "2023-04-29",
      endDate: "2023-05-09",
      currency: "EUR",
    });
    expect(result.current.data).toEqual(latestRate);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects today or future endDate without calling NBP API and without retrying", async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    const todayISO = formatDateToISO(new Date());

    const { result } = renderHook(
      () =>
        useExchangeRates({
          startDate: "2020-01-01",
          endDate: todayISO,
          currency: "EUR",
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(ExchangeRatesError);
    expect((result.current.error as ExchangeRatesError).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not retry on 404 responses and throws ExchangeRatesError", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
    });
    global.fetch = fetchMock;

    const { result } = renderHook(
      () =>
        useExchangeRates({
          startDate: "2000-01-01",
          endDate: "2000-01-11",
          currency: "EUR",
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(ExchangeRatesError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries once on 500 server errors", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });
    global.fetch = fetchMock;

    const { result } = renderHook(
      () =>
        useExchangeRates({
          startDate: "2023-04-29",
          endDate: "2023-05-09",
          currency: "EUR",
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
