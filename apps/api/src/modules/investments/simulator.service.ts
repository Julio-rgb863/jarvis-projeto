import type {
	CompareFixedIncomeInput,
	CompareVariableIncomeInput,
	CompoundSimulationInput,
} from "@jarvis/types";
import { Injectable } from "@nestjs/common";

export interface SimulationScenario {
	label: "conservative" | "neutral" | "optimistic";
	annualRatePercent: number;
	totalInvested: number;
	grossFinalAmount: number;
	totalInterest: number;
	realFinalAmount: number;
}

@Injectable()
export class SimulatorService {
	simulateCompoundInterest(input: CompoundSimulationInput) {
		const scenarios: Array<{
			label: SimulationScenario["label"];
			multiplier: number;
		}> = [
			{ label: "conservative", multiplier: 0.8 },
			{ label: "neutral", multiplier: 1.0 },
			{ label: "optimistic", multiplier: 1.2 },
		];

		const results: SimulationScenario[] = scenarios.map(
			({ label, multiplier }) => {
				const annualRate = Number(
					(input.annualRatePercent * multiplier).toFixed(2),
				);
				const projection = this.projectMonthly(
					input.initialAmount,
					input.monthlyContribution,
					input.months,
					annualRate,
				);
				const inflationFactor =
					(1 + input.inflationAnnualPercent / 100) ** (input.months / 12);
				const realFinalAmount = this.round2(
					projection.finalAmount / inflationFactor,
				);

				return {
					label,
					annualRatePercent: annualRate,
					totalInvested: projection.totalInvested,
					grossFinalAmount: projection.finalAmount,
					totalInterest: this.round2(
						projection.finalAmount - projection.totalInvested,
					),
					realFinalAmount,
				};
			},
		);

		return {
			months: input.months,
			initialAmount: input.initialAmount,
			monthlyContribution: input.monthlyContribution,
			scenarios: results,
		};
	}

	compareTesouroVsCdb(input: CompareFixedIncomeInput) {
		const taxRate = this.regressiveIrRate(input.months * 30);

		const tesouro = this.projectMonthly(
			input.initialAmount,
			input.monthlyContribution,
			input.months,
			input.tesouroRatePercent,
		);
		const tesouroGain = Math.max(
			0,
			tesouro.finalAmount - tesouro.totalInvested,
		);
		const tesouroTax = this.round2(tesouroGain * taxRate);
		const tesouroNet = this.round2(tesouro.finalAmount - tesouroTax);

		const cdbEffectiveAnnual =
			(input.cdiAnnualPercent * input.cdbPercentOfCdi) / 100;
		const cdb = this.projectMonthly(
			input.initialAmount,
			input.monthlyContribution,
			input.months,
			cdbEffectiveAnnual,
		);
		const cdbGain = Math.max(0, cdb.finalAmount - cdb.totalInvested);
		const cdbTax = this.round2(cdbGain * taxRate);
		const cdbNet = this.round2(cdb.finalAmount - cdbTax);

		const winner =
			Math.abs(tesouroNet - cdbNet) < 0.01
				? "TIE"
				: tesouroNet > cdbNet
					? "TESOURO"
					: "CDB";

		return {
			months: input.months,
			irRatePercent: this.round2(taxRate * 100),
			winner,
			tesouro: {
				annualRatePercent: input.tesouroRatePercent,
				totalInvested: tesouro.totalInvested,
				grossFinalAmount: tesouro.finalAmount,
				estimatedTax: tesouroTax,
				netFinalAmount: tesouroNet,
			},
			cdb: {
				annualRatePercent: this.round2(cdbEffectiveAnnual),
				percentOfCdi: input.cdbPercentOfCdi,
				totalInvested: cdb.totalInvested,
				grossFinalAmount: cdb.finalAmount,
				estimatedTax: cdbTax,
				netFinalAmount: cdbNet,
			},
			notes: [
				"Tesouro Direto conta com garantia soberana do Tesouro Nacional, mas possui taxa de custódia B3 em alguns títulos.",
				"CDBs contam com garantia do FGC até R$ 250 mil por instituição/CPF; verifique a liquidez antes de aplicar.",
			],
		};
	}

	compareEtfVsFii(input: CompareVariableIncomeInput) {
		const etf = this.projectMonthly(
			input.initialAmount,
			input.monthlyContribution,
			input.months,
			input.etfAnnualReturnPercent,
		);
		const etfGain = Math.max(0, etf.finalAmount - etf.totalInvested);
		const etfTax = this.round2(etfGain * 0.15);
		const etfNet = this.round2(etf.finalAmount - etfTax);

		const fiiTotalAnnual =
			input.fiiAnnualDividendYieldPercent + input.fiiAnnualAppreciationPercent;
		const fii = this.projectMonthly(
			input.initialAmount,
			input.monthlyContribution,
			input.months,
			fiiTotalAnnual,
		);
		const monthlyDividendYield =
			(1 + input.fiiAnnualDividendYieldPercent / 100) ** (1 / 12) - 1;
		const monthlyPassiveIncomeAtEnd = this.round2(
			fii.finalAmount * monthlyDividendYield,
		);

		const winner =
			Math.abs(etfNet - fii.finalAmount) < 0.01
				? "TIE"
				: etfNet > fii.finalAmount
					? "ETF"
					: "FII";

		return {
			months: input.months,
			winner,
			etf: {
				annualReturnPercent: input.etfAnnualReturnPercent,
				totalInvested: etf.totalInvested,
				grossFinalAmount: etf.finalAmount,
				estimatedTaxOnSale: etfTax,
				netFinalAmount: etfNet,
			},
			fii: {
				annualDividendYieldPercent: input.fiiAnnualDividendYieldPercent,
				annualAppreciationPercent: input.fiiAnnualAppreciationPercent,
				totalInvested: fii.totalInvested,
				finalAmount: fii.finalAmount,
				monthlyPassiveIncomeAtEnd,
			},
			notes: [
				"ETFs acumulam e reinvestem internamente, mas têm IR de 15% sobre o ganho de capital na venda.",
				"FIIs distribuem rendimentos mensais (atualmente isentos para pessoa física), gerando fluxo de caixa, porém concentram risco no setor imobiliário.",
			],
		};
	}

	private projectMonthly(
		initialAmount: number,
		monthlyContribution: number,
		months: number,
		annualRatePercent: number,
	) {
		const monthlyRate = (1 + annualRatePercent / 100) ** (1 / 12) - 1;
		let balance = initialAmount;
		let totalInvested = initialAmount;

		for (let month = 1; month <= months; month++) {
			balance = balance * (1 + monthlyRate) + monthlyContribution;
			totalInvested += monthlyContribution;
		}

		return {
			totalInvested: this.round2(totalInvested),
			finalAmount: this.round2(balance),
		};
	}

	private regressiveIrRate(days: number): number {
		if (days <= 180) return 0.225;
		if (days <= 360) return 0.2;
		if (days <= 720) return 0.175;
		return 0.15;
	}

	private round2(value: number): number {
		return Number(value.toFixed(2));
	}
}
