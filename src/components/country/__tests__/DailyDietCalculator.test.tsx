import React, { FunctionComponent, useContext } from "react";

import { render, screen } from "@testing-library/react";
import { DailyDietCalculator } from "components/country/DailyDietCalculator";
import { AppProvider } from "contexts/AppContext";
import { CountryContext, CountryProvider } from "contexts/CountryContext";

const DietConsumer: FunctionComponent = () => {
  const { dailyDiet } = useContext(CountryContext);
  return <div data-testid="daily-diet">{dailyDiet}</div>;
};

describe("DailyDietCalculator", () => {
  it("calculates and updates dailyDiet in CountryContext for selected country", () => {
    render(
      <AppProvider>
        <CountryProvider>
          <DailyDietCalculator selectedCountry="germany">
            <DietConsumer />
          </DailyDietCalculator>
        </CountryProvider>
      </AppProvider>,
    );

    // Germany: diet 49 * dietFactor 0.3 = 14.7
    expect(screen.getByTestId("daily-diet")).toHaveTextContent("14.7");
  });
});
