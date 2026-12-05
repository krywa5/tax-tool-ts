import {
  daysBetweenDates,
  daysToMonths,
  formatDateToISO,
  getExchangeRateDateRange,
  isValidDate,
  subtractDays,
} from "utils/dateUtils";

describe("dateUtils", () => {
  describe("formatDateToISO", () => {
    it("formats date as YYYY-MM-DD with zero-padded month and day", () => {
      expect(formatDateToISO(new Date(2023, 0, 5))).toBe("2023-01-05");
      expect(formatDateToISO(new Date(2023, 10, 15))).toBe("2023-11-15");
    });
  });

  describe("subtractDays", () => {
    it("subtracts days without mutating the original date", () => {
      const original = new Date(2023, 4, 10);
      const subtracted = subtractDays(original, 5);

      expect(formatDateToISO(subtracted)).toBe("2023-05-05");
      expect(formatDateToISO(original)).toBe("2023-05-10");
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

  describe("daysBetweenDates", () => {
    it("counts inclusive days between dates", () => {
      expect(
        daysBetweenDates(new Date("2023-05-01"), new Date("2023-05-01")),
      ).toBe(1);
      expect(
        daysBetweenDates(new Date("2023-05-01"), new Date("2023-05-10")),
      ).toBe(10);
    });

    it("subtracts provided daysToSubtract", () => {
      expect(
        daysBetweenDates(new Date("2023-05-01"), new Date("2023-05-10"), 4),
      ).toBe(6);
    });
  });

  describe("daysToMonths", () => {
    it("rounds days to months with a minimum of 1", () => {
      expect(daysToMonths(0)).toBe(1);
      expect(daysToMonths(10)).toBe(1);
      expect(daysToMonths(45)).toBe(2);
      expect(daysToMonths(90)).toBe(3);
    });
  });

  describe("isValidDate", () => {
    it("distinguishes valid and invalid Date instances", () => {
      expect(isValidDate(new Date("2023-05-10"))).toBe(true);
      expect(isValidDate(new Date("not-a-date"))).toBe(false);
    });
  });
});
