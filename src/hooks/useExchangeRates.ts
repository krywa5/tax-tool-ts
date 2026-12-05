import { useQuery, UseQueryResult } from "@tanstack/react-query";
import {
  ExchangeRatesError,
  getExchangeRates,
  NBPFetchDTO,
} from "infrastructure/services/nbp/api/getExchangeRates";

interface UseExchangeRatesParams {
  currencyValueDate: string;
  currency: string;
}

export const exchangeRatesQueryKey = (
  currency: string,
  currencyValueDate: string,
): readonly ["exchangeRates", string, string] =>
  ["exchangeRates", currency.toUpperCase(), currencyValueDate] as const;

export const useExchangeRates = ({
  currencyValueDate,
  currency,
}: UseExchangeRatesParams): UseQueryResult<NBPFetchDTO> => {
  return useQuery({
    queryKey: exchangeRatesQueryKey(currency, currencyValueDate),
    queryFn: async ({ signal }) =>
      await getExchangeRates(currencyValueDate, currency, signal),
    enabled: Boolean(currencyValueDate && currency),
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
