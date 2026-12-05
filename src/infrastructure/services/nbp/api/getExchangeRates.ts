import { formatDateToISO } from "utils/dateUtils";

export interface CurrencyDTO {
  effectiveDate: string;
  mid: number;
  no: string;
}

export interface NBPFetchDTO {
  rates: CurrencyDTO[];
}

export interface GetExchangeRatesParams {
  startDate: string;
  endDate: string;
  currency?: string;
  signal?: AbortSignal;
}

export class ExchangeRatesError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ExchangeRatesError";
    this.status = status;
    Object.setPrototypeOf(this, ExchangeRatesError.prototype);
  }
}

export const getExchangeRates = async ({
  startDate,
  endDate,
  currency = "EUR",
  signal,
}: GetExchangeRatesParams): Promise<CurrencyDTO> => {
  const todayISO = formatDateToISO(new Date());

  // Range queries ending today or in the future could silently return an older rate
  // instead of rejecting an invalid future date (or an unpublished current-day table).
  if (endDate >= todayISO) {
    throw new ExchangeRatesError(
      `Exchange rate end date (${endDate}) must be before today (${todayISO})`,
      400,
    );
  }

  if (startDate > endDate) {
    throw new ExchangeRatesError(
      `Start date (${startDate}) cannot be after end date (${endDate})`,
      400,
    );
  }

  const currencyFormatted = currency.toLowerCase();
  const API_URL = `https://api.nbp.pl/api/exchangerates/rates/a/${currencyFormatted}/${startDate}/${endDate}/?format=json`;

  const response = await fetch(API_URL, { signal });

  if (!response.ok) {
    throw new ExchangeRatesError(
      `Failed to fetch exchange rates (${response.status} ${response.statusText})`,
      response.status,
    );
  }

  const data = (await response.json()) as NBPFetchDTO;

  if (!data.rates || data.rates.length === 0) {
    throw new ExchangeRatesError(
      `No exchange rates found for range ${startDate} to ${endDate}`,
      404,
    );
  }

  return data.rates.reduce((latest, current) =>
    current.effectiveDate > latest.effectiveDate ? current : latest,
  );
};
