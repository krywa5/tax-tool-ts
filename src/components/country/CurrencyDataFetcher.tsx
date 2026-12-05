import React, {
  FunctionComponent,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { toast } from "react-toastify";

import { CountryContext } from "contexts/CountryContext";
import { useCountryData } from "hooks/useCountryData";
import { useExchangeRates } from "hooks/useExchangeRates";
import { CountryId } from "types/Country";
import { getExchangeRateDateRange } from "utils/dateUtils";

interface CurrencyDataFetcherProps {
  selectedCountry: CountryId;
}

export const CurrencyDataFetcher: FunctionComponent<
  PropsWithChildren<CurrencyDataFetcherProps>
> = ({ selectedCountry, children }) => {
  const {
    endDate,
    paymentDate,
    setCurrencyValue,
    setCurrencyValueDate,
    setCurrencyTable,
    setIsCurrencyDataFetching,
    resetCurrencyData,
  } = useContext(CountryContext);
  const { countryData } = useCountryData(selectedCountry);
  const { currency: countryCurrency } = countryData;

  const calculationsEndDate = paymentDate ?? endDate;
  const dateRange = useMemo(
    () =>
      calculationsEndDate
        ? getExchangeRateDateRange(calculationsEndDate)
        : { startDate: "", endDate: "" },
    [calculationsEndDate],
  );

  const { data, isFetching, isError, error, errorUpdatedAt } = useExchangeRates(
    {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      currency: countryCurrency,
    },
  );

  useEffect(() => {
    setIsCurrencyDataFetching(isFetching);
  }, [isFetching, setIsCurrencyDataFetching]);

  useEffect(() => {
    if (!calculationsEndDate) return;

    if (!data) {
      resetCurrencyData();
      return;
    }

    const {
      effectiveDate: currencyValueDate,
      mid: currencyValueApi,
      no: currencyTable,
    } = data;

    setCurrencyValue(Number(currencyValueApi.toFixed(4)));
    setCurrencyValueDate(new Date(currencyValueDate));
    setCurrencyTable(currencyTable);
  }, [
    calculationsEndDate,
    data,
    resetCurrencyData,
    setCurrencyTable,
    setCurrencyValue,
    setCurrencyValueDate,
  ]);

  useEffect(() => {
    if (!isError) return;

    toast.error(
      "Wystąpił błąd przy pobieraniu danych waluty. Sprawdź czy masz połączenie z internetem lub czy podane daty są prawidłowe.",
      {
        position: "top-center",
        toastId: "currency-data-error-toast",
      },
    );
    console.error(error);
  }, [isError, error, errorUpdatedAt]);

  return <>{children}</>;
};
