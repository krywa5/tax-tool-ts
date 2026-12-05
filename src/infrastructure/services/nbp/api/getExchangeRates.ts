export interface CurrencyDTO {
  effectiveDate: string;
  mid: number;
  no: string;
}

export interface NBPFetchDTO {
  rates: [CurrencyDTO];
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

export const getExchangeRates = async (
  currencyValueDate = "",
  currency = "EUR",
  signal?: AbortSignal,
): Promise<NBPFetchDTO> => {
  const currencyFormatted = currency.toLowerCase();
  const API_URL = `https://api.nbp.pl/api/exchangerates/rates/a/${currencyFormatted}/${currencyValueDate}/?format=json`;

  const response = await fetch(API_URL, { signal });

  if (!response.ok) {
    throw new ExchangeRatesError(
      `Failed to fetch exchange rates (${response.status} ${response.statusText})`,
      response.status,
    );
  }

  return (await response.json()) as NBPFetchDTO;
};
