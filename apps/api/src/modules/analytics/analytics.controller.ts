import { Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import { AnalyticsService } from "./analytics.service.js";

@Controller("analytics")
export class AnalyticsController {
	constructor(private readonly analyticsService: AnalyticsService) {}

	@Get("summary")
	getSummary(@CurrentUser() user: AuthenticatedUser) {
		return this.analyticsService.getMonthlySummary(user.id);
	}

	@Get("alerts")
	listAlerts(@CurrentUser() user: AuthenticatedUser) {
		return this.analyticsService.listAlerts(user.id);
	}

	@Post("alerts/generate")
	generateAlerts(@CurrentUser() user: AuthenticatedUser) {
		return this.analyticsService.generateSmartAlerts(user.id);
	}

	@Patch("alerts/:id/read")
	markRead(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.analyticsService.markAlertRead(user.id, id);
	}
}
