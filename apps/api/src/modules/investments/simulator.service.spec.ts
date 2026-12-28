import { describe, expect, it } from "vitest";
import { SimulatorService } from "./simulator.service.js";

describe("SimulatorService", () => {
	const simulator = new SimulatorService();

	it("generates conservative, neutral, and optimistic compound scenarios", () => {
		const result = simulator.simulateCompoundInterest({
			initialAmount: 1000,
			monthlyContribution: 500,
			months: 12,
			annualRatePercent: 12,
			inflationAnnualPercent: 4.5,
		});

		expect(result.scenarios).toHaveLength(3);
		const [conservative, neutral, optimistic] = result.scenarios;
		expect(conservative.grossFinalAmount).toBeLessThan(
			neutral.grossFinalAmount,
		);
		expect(neutral.grossFinalAmount).toBeLessThan(optimistic.grossFinalAmount);
		expect(neutral.totalInvested).toBe(7000);
		expect(neutral.realFinalAmount).toBeLessThan(neutral.grossFinalAmount);
	});

	it("compares Tesouro vs CDB applying regressive IR", () => {
		const result = simulator.compareTesouroVsCdb({
			initialAmount: 10000,
			monthlyContribution: 0,
			months: 24,
			selicAnnualPercent: 11.25,
			tesouroRatePercent: 11.25,
			cdbPercentOfCdi: 120,
			cdiAnnualPercent: 11.15,
		});

		expect(result.irRatePercent).toBe(17.5);
		expect(result.winner).toBe("CDB");
		expect(result.cdb.netFinalAmount).toBeGreaterThan(
			result.tesouro.netFinalAmount,
		);
	});

	it("compares ETF vs FII and computes monthly passive income", () => {
		const result = simulator.compareEtfVsFii({
			initialAmount: 10000,
			monthlyContribution: 500,
			months: 36,
			etfAnnualReturnPercent: 12,
			fiiAnnualDividendYieldPercent: 9.5,
			fiiAnnualAppreciationPercent: 2.5,
		});

		expect(result.etf.estimatedTaxOnSale).toBeGreaterThan(0);
		expect(result.fii.monthlyPassiveIncomeAtEnd).toBeGreaterThan(0);
	});
});
