import { DEMO_SNAPSHOT } from "../lib/jarvis-client";

export function DashboardView() {
	return (
		<div className="page-scroll">
			<div className="page-inner">
				<div>
					<h1 className="page-title">Visão Geral</h1>
					<p className="page-subtitle">
						Consolidado de contas, fluxo mensal e patrimônio investido
					</p>
				</div>

				<div className="cards-grid">
					<div className="panel">
						<div className="metric-label">Saldo consolidado</div>
						<div className="metric-value accent">
							R$ {DEMO_SNAPSHOT.totalAccountBalance}
						</div>
					</div>
					<div className="panel">
						<div className="metric-label">Patrimônio investido</div>
						<div className="metric-value green">
							R$ {DEMO_SNAPSHOT.totalInvested}
						</div>
					</div>
					<div className="panel">
						<div className="metric-label">Receitas do mês</div>
						<div className="metric-value">R$ {DEMO_SNAPSHOT.monthlyIncome}</div>
					</div>
					<div className="panel">
						<div className="metric-label">Despesas do mês</div>
						<div className="metric-value">
							R$ {DEMO_SNAPSHOT.monthlyExpenses}
						</div>
					</div>
				</div>

				<div className="panel">
					<div className="metric-label" style={{ marginBottom: 12 }}>
						Contas conectadas
					</div>
					<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
						{DEMO_SNAPSHOT.accounts.map((acc) => (
							<div
								key={acc.id}
								className="row-between"
								style={{
									padding: "10px 12px",
									borderRadius: 10,
									background: "var(--bg-main)",
									border: "1px solid var(--border)",
								}}
							>
								<div>
									<div style={{ fontWeight: 600, fontSize: 14 }}>
										{acc.name}
									</div>
									<div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
										{acc.institution} · {acc.type}
									</div>
								</div>
								<div style={{ fontWeight: 700, color: "var(--green)" }}>
									R$ {acc.balance}
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
