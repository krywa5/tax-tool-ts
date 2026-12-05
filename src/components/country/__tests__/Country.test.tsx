import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { Country } from "components/country/Country";
import { AppProvider } from "contexts/AppContext";
import { PATHS } from "routing/paths";
import { ThemeProvider } from "theme/ThemeProvider";

const renderCountryRoute = (initialEntry: string) => {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
              <Route path={PATHS.home} element={<div>Home page</div>} />
              <Route path="/:countryId" element={<Country />} />
            </Routes>
          </MemoryRouter>
        </AppProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
};

describe("Country", () => {
  it("redirects to home when selectedCountry does not exist", () => {
    renderCountryRoute("/atlantis");
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("renders CountryForm for a valid countryId", () => {
    renderCountryRoute("/germany");
    expect(
      screen.getByRole("button", { name: "Dodaj do listy" }),
    ).toBeInTheDocument();
  });
});
