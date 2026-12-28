import { useMemo, useState } from "react";
import { simulateCompoundLocal } from "../lib/jarvis-client";

export function SimulatorView() {
	const [initialAmount, setInitialAmount] = useState("2000");
	const [monthlyContribution, setMonthlyContribution] = useState("1000");
	const [months, setMonths] = useState("24");
	const [annualRatePercent, setAnnualRatePercent] = useState("11.5");
	const [inflationAnnualPercent, setInflationAnnualPercent] = useState("4.5");

	const scenarios = useMemo(
		() =>
			simulateCompoundLocal({
				initialAmount: Number(initialAmount) || 0,
				monthlyContribution: Number(monthlyContribution) || 0,
				months: Math.max(1, Math.min(600, Number(months) || 12)),
				annualRatePercent: Number(annualRatePercent) || 0,
				inflationAnnualPercent: Number(inflationAnnualPercent) || 0,
			}),
		[
			initialAmount,
			monthlyContribution,
			months,
			annualRatePercent,
			inflationAnnualPercent,
		],
	);

	return (
		<div className="page-scroll">
			<div className="page-inner">
				<div>
					<h1 className="page-title">Simulador de Investimentos</h1>
					<p className="page-subtitle">
						Projeção de juros compostos com cenários conservador, neutro e
						otimista
					</p>
				</div>

				<div className="panel">
					<div className="form-grid">
						<div className="field">
							<label htmlFor="sim-init">Valor inicial (R$)</label>
							<input
								id="sim-init"
								type="number"
								value={initialAmount}
								onChange={(e) => setInitialAmount(e.target.value)}
							/>
						</div>
						<div className="field">
							<label htmlFor="sim-monthly">Aporte mensal (R$)</label>
							<input
								id="sim-monthly"
								type="number"
								value={monthlyContribution}
								onChange={(e) => setMonthlyContribution(e.target.value)}
							/>
						</div>
						<div className="field">
							<label htmlFor="sim-months">Prazo (meses)</label>
							<input
								id="sim-months"
								type="number"
								value={months}
								onChange={(e) => setMonths(e.target.value)}
							/>
						</div>
						<div className="field">
							<label htmlFor="sim-rate">Taxa anual (%)</label>
							<input
								id="sim-rate"
								type="number"
								step="0.1"
								value={annualRatePercent}
								onChange={(e) => setAnnualRatePercent(e.target.value)}
							/>
						</div>
						<div className="field">
							<label htmlFor="sim-inf">Inflação anual (%)</label>
							<input
								id="sim-inf"
								type="number"
								step="0.1"
								value={inflationAnnualPercent}
								onChange={(e) => setInflationAnnualPercent(e.target.value)}
							/>
						</div>
					</div>
				</div>

				<div className="cards-grid">
					{scenarios.map((s) => (
						<div key={s.label} className="panel">
							<div className="metric-label">
								{s.label} ({s.annualRate}% a.a.)
							</div>
							<div className="metric-value accent">
								R${" "}
								{s.grossFinal.toLocaleString("pt-BR", {
									minimumFractionDigits: 2,
								})}
							</div>
							<div
								style={{
									marginTop: 8,
									fontSize: 12.5,
									color: "var(--text-secondary)",
								}}
							>
								Total aportado: R${" "}
								{s.totalInvested.toLocaleString("pt-BR", {
									minimumFractionDigits: 2,
								})}
							</div>
							<div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
								Poder de compra real: R${" "}
								{s.realFinal.toLocaleString("pt-BR", {
									minimumFractionDigits: 2,
								})}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
