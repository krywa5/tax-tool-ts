import { numberToLocaleString } from "utils/numberUtils";

describe("numberUtils", () => {
  describe("numberToLocaleString", () => {
    it("formats number with 2 decimal places by default", () => {
      const result = numberToLocaleString(1234.5);
      expect(result).toBe(
        (1234.5).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      );
    });

    it("defaults to 0 when called without arguments", () => {
      expect(numberToLocaleString()).toBe(
        (0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      );
    });

    it("respects custom decimalPlace parameter", () => {
      expect(numberToLocaleString(4.56789, 4)).toBe(
        (4.56789).toLocaleString(undefined, {
          minimumFractionDigits: 4,
          maximumFractionDigits: 4,
        }),
      );
    });
  });
});
