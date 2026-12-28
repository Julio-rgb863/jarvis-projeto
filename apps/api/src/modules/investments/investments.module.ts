import { Module } from "@nestjs/common";
import { InvestmentsController } from "./investments.controller.js";
import { InvestmentsService } from "./investments.service.js";
import { SimulatorService } from "./simulator.service.js";

@Module({
	controllers: [InvestmentsController],
	providers: [InvestmentsService, SimulatorService],
	exports: [InvestmentsService, SimulatorService],
})
export class InvestmentsModule {}
