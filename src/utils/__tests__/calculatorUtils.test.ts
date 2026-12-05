import {
  calculateDailyDiet,
  calculateIncomePLN,
  calculateTaxPLN,
  calculateWorkDays,
} from "utils/calculatorUtils";

describe("calculatorUtils", () => {
  describe("calculateIncomePLN", () => {
    it("calculates income in PLN with additional income, diets, and monthly cost", () => {
      const result = calculateIncomePLN({
        income: 5000,
        additionalIncome: 500,
        workDays: 30,
        dailyDiet: 14.7,
        currencyValue: 4.5,
        workMonths: 1,
        monthlyIncomeCost: 250,
      });

      // (5000 + 500 - 30 * 14.7) * 4.5 - 1 * 250 = 5059 * 4.5 - 250 = 22515.5
      expect(result).toBe(22515.5);
    });

    it("treats null additionalIncome as 0", () => {
      const result = calculateIncomePLN({
        income: 1000,
        additionalIncome: null,
        workDays: 10,
        dailyDiet: 10,
        currencyValue: 4,
        workMonths: 1,
        monthlyIncomeCost: 250,
      });

      // (1000 - 100) * 4 - 250 = 3350
      expect(result).toBe(3350);
    });

    it("clamps negative calculated income to 0", () => {
      const result = calculateIncomePLN({
        income: 100,
        additionalIncome: null,
        workDays: 30,
        dailyDiet: 50,
        currencyValue: 4.5,
        workMonths: 1,
        monthlyIncomeCost: 250,
      });

      expect(result).toBe(0);
    });

    it("rounds result to two decimal places", () => {
      const result = calculateIncomePLN({
        income: 1000,
        additionalIncome: 0,
        workDays: 0,
        dailyDiet: 0,
        currencyValue: 4.3333,
        workMonths: 0,
        monthlyIncomeCost: 0,
      });

      expect(result).toBe(4333.3);
    });
  });

  describe("calculateDailyDiet", () => {
    it("multiplies diet by dietFactor", () => {
      expect(calculateDailyDiet({ diet: 49, dietFactor: 0.3 })).toBeCloseTo(
        14.7,
      );
      expect(calculateDailyDiet({ diet: 50, dietFactor: 0 })).toBe(0);
    });
  });

  describe("calculateTaxPLN", () => {
    it("calculates tax in PLN rounded to two decimal places", () => {
      expect(calculateTaxPLN({ paidTax: 300, currencyValue: 4.5123 })).toBe(
        1353.69,
      );
    });
  });

  describe("calculateWorkDays", () => {
    it("calculates inclusive work days and subtracts daysInPoland", () => {
      expect(
        calculateWorkDays({
          startDate: new Date("2023-05-01"),
          endDate: new Date("2023-05-10"),
        }),
      ).toBe(10);

      expect(
        calculateWorkDays({
          startDate: new Date("2023-05-01"),
          endDate: new Date("2023-05-10"),
          daysInPoland: 3,
        }),
      ).toBe(7);
    });
  });
});
