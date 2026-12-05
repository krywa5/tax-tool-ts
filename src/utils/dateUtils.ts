const DEFAULT_EXCHANGE_RATE_LOOKBACK_DAYS = 10;

// Avoids Date.prototype.toISOString() because timezone/DST shifts can produce the wrong calendar date
export const formatDateToISO = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const subtractDays = (date: Date, days: number): Date => {
  const result = new Date(date.getTime());
  result.setDate(date.getDate() - days);
  return result;
};

export interface DateRangeISO {
  startDate: string;
  endDate: string;
}

export const getExchangeRateDateRange = (
  referenceDate: Date,
  lookbackDays = DEFAULT_EXCHANGE_RATE_LOOKBACK_DAYS,
): DateRangeISO => {
  const endDate = subtractDays(referenceDate, 1);
  const startDate = subtractDays(endDate, lookbackDays);

  return {
    startDate: formatDateToISO(startDate),
    endDate: formatDateToISO(endDate),
  };
};

export const daysBetweenDates = (
  startDate: Date,
  endDate: Date,
  daysToSubtract = 0,
): number => {
  return Math.abs(
    // @ts-expect-error
    Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) -
      daysToSubtract +
      1,
  ); // +1 because we include end date
};

export const daysToMonths = (days: number): number => {
  return Math.max(Math.round(days / 30), 1); // 1 month is the minimum value
};

export const isValidDate = (date: Date): boolean => !isNaN(date.getTime());
