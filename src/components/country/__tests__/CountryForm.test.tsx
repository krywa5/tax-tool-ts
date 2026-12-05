import React from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CountryForm } from "components/country/CountryForm";
import { AppProvider } from "contexts/AppContext";
import { CountryProvider } from "contexts/CountryContext";
import { IncomesTableProvider } from "contexts/IncomesTableContext";
import { ThemeProvider } from "theme/ThemeProvider";

const renderCountryForm = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppProvider>
          <CountryProvider>
            <IncomesTableProvider>
              <CountryForm selectedCountry="germany" />
            </IncomesTableProvider>
          </CountryProvider>
        </AppProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
};

describe("CountryForm", () => {
  const originalFetch = global.fetch;
  const originalScroll = window.scroll;

  beforeEach(() => {
    window.scroll = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    window.scroll = originalScroll;
    jest.restoreAllMocks();
  });

  it("enables submit once required data is filled and adds income to the list", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () =>
        await Promise.resolve({
          rates: [
            {
              effectiveDate: "2023-05-09",
              mid: 4.5,
              no: "088/A/NBP/2023",
            },
          ],
        }),
    });

    renderCountryForm();

    const submitButton = screen.getByRole("button", { name: "Dodaj do listy" });
    expect(submitButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Przychód"), {
      target: { value: "5000" },
    });
    fireEvent.blur(screen.getByLabelText("Dzień rozpoczęcia pracy"), {
      target: { value: "2023-05-01" },
    });
    fireEvent.blur(screen.getByLabelText("Dzień zakończenia pracy"), {
      target: { value: "2023-05-10" },
    });

    await waitFor(() => expect(submitButton).toBeEnabled());

    fireEvent.click(submitButton);

    expect(await screen.findByText("Lista przychodów")).toBeInTheDocument();
    expect(screen.getByText("088/A/NBP/2023")).toBeInTheDocument();
    expect(screen.getByLabelText("Przychód")).toHaveValue(null);
    expect(window.scroll).toHaveBeenCalled();
  });
});
