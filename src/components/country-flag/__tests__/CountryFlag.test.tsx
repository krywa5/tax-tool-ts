import React from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { render, screen } from "@testing-library/react";
import { CountryFlag } from "components/country-flag/CountryFlag";
import { PATHS } from "routing/paths";

const renderFlag = (
  initialEntry: string,
  country: string,
  countryLabel: string,
) =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/"
          element={
            <CountryFlag country={country} countryLabel={countryLabel} />
          }
        />
        <Route
          path="/:countryId"
          element={
            <CountryFlag country={country} countryLabel={countryLabel} />
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe("CountryFlag", () => {
  it("links to the country route when not currently selected", () => {
    renderFlag("/", "germany", "Niemcy");

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/germany");
    expect(screen.getByRole("listitem")).toHaveAttribute(
      "data-selected",
      "false",
    );
    expect(screen.getByAltText("country flag")).toBeInTheDocument();
  });

  it("marks flag as selected and links back to home when active", () => {
    renderFlag("/germany", "germany", "Niemcy");

    expect(screen.getByRole("link")).toHaveAttribute("href", PATHS.home);
    expect(screen.getByRole("listitem")).toHaveAttribute(
      "data-selected",
      "true",
    );
  });

  it("renders fallback flag image for unknown country id", () => {
    renderFlag("/", "unknown-country", "Nieznany");

    expect(screen.getByAltText("country flag")).toBeInTheDocument();
  });
});
