import { useQuery, UseQueryResult } from "@tanstack/react-query";
import {
  CurrencyDTO,
  ExchangeRatesError,
  getExchangeRates,
} from "infrastructure/services/nbp/api/getExchangeRates";

interface UseExchangeRatesParams {
  startDate: string;
  endDate: string;
  currency: string;
}

export const exchangeRatesQueryKey = (
  currency: string,
  startDate: string,
  endDate: string,
): readonly ["exchangeRates", string, string, string] =>
  ["exchangeRates", currency.toUpperCase(), startDate, endDate] as const;

export const useExchangeRates = ({
  startDate,
  endDate,
  currency,
}: UseExchangeRatesParams): UseQueryResult<CurrencyDTO> => {
  return useQuery({
    queryKey: exchangeRatesQueryKey(currency, startDate, endDate),
    queryFn: async ({ signal }) =>
      await getExchangeRates({ startDate, endDate, currency, signal }),
    enabled: Boolean(startDate && endDate && currency),
    staleTime: Infinity,
    retry: (failureCount, error) => {
      if (
        error instanceof ExchangeRatesError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
};
