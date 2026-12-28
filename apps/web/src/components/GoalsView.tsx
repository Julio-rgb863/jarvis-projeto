import { DEMO_SNAPSHOT } from "../lib/jarvis-client";

export function GoalsView() {
	return (
		<div className="page-scroll">
			<div className="page-inner">
				<div>
					<h1 className="page-title">Metas Financeiras</h1>
					<p className="page-subtitle">
						Acompanhamento de objetivos com aporte mensal e prazo estimado
					</p>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
					{DEMO_SNAPSHOT.goals.map((goal) => {
						const pct = Math.min(
							100,
							Math.round((goal.currentAmount / goal.targetAmount) * 100),
						);
						const remaining = Math.max(
							0,
							goal.targetAmount - goal.currentAmount,
						);
						const monthsLeft =
							remaining === 0
								? 0
								: Math.ceil(remaining / goal.monthlyContribution);

						return (
							<div key={goal.id} className="panel">
								<div className="row-between">
									<div style={{ fontWeight: 600, fontSize: 16 }}>
										{goal.name}
									</div>
									<span className="pill">{pct}%</span>
								</div>
								<div className="progress-track">
									<div className="progress-fill" style={{ width: `${pct}%` }} />
								</div>
								<div
									className="row-between"
									style={{ fontSize: 13, color: "var(--text-secondary)" }}
								>
									<span>
										R$ {goal.currentAmount.toLocaleString("pt-BR")} / R${" "}
										{goal.targetAmount.toLocaleString("pt-BR")}
									</span>
									<span>
										Aporte: R${" "}
										{goal.monthlyContribution.toLocaleString("pt-BR")}
										/mês · ~{monthsLeft} mês(es)
									</span>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
