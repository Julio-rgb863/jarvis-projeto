import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { FinanceModule } from "./modules/finance/finance.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
	imports: [PrismaModule, AuthModule, FinanceModule],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
