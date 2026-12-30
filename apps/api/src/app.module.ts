import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AiModule } from "./modules/ai/ai.module.js";
import { AnalyticsModule } from "./modules/analytics/analytics.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { FinanceModule } from "./modules/finance/finance.module.js";
import { InvestmentsModule } from "./modules/investments/investments.module.js";
import { PersonalModule } from "./modules/personal/personal.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
	imports: [
		PrismaModule,
		AuthModule,
		FinanceModule,
		InvestmentsModule,
		AnalyticsModule,
		PersonalModule,
		AiModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
