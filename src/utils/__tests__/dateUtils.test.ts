import { formatDateToISO, getExchangeRateDateRange } from "utils/dateUtils";

describe("dateUtils", () => {
  describe("formatDateToISO", () => {
    it("formats date as YYYY-MM-DD with zero-padded month and day", () => {
      expect(formatDateToISO(new Date(2023, 0, 5))).toBe("2023-01-05");
      expect(formatDateToISO(new Date(2023, 10, 15))).toBe("2023-11-15");
    });
  });

  describe("getExchangeRateDateRange", () => {
    it.each`
      inputDate       | expectedStart   | expectedEnd
      ${"2023-05-10"} | ${"2023-04-29"} | ${"2023-05-09"}
      ${"2022-10-31"} | ${"2022-10-20"} | ${"2022-10-30"}
      ${"2024-03-01"} | ${"2024-02-19"} | ${"2024-02-29"}
      ${"2026-01-01"} | ${"2025-12-21"} | ${"2025-12-31"}
    `(
      "returns [$expectedStart, $expectedEnd] for $inputDate",
      ({ inputDate, expectedStart, expectedEnd }) => {
        expect(getExchangeRateDateRange(new Date(inputDate))).toEqual({
          startDate: expectedStart,
          endDate: expectedEnd,
        });
      },
    );

    it("supports custom lookbackDays", () => {
      expect(getExchangeRateDateRange(new Date("2023-05-10"), 7)).toEqual({
        startDate: "2023-05-02",
        endDate: "2023-05-09",
      });
    });
  });
});
