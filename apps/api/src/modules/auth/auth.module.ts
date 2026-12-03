import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtModule, type JwtModuleOptions } from "@nestjs/jwt";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";

type JwtExpiresIn = NonNullable<JwtModuleOptions["signOptions"]>["expiresIn"];

@Module({
	imports: [
		JwtModule.register({
			global: true,
			secret: process.env.JWT_SECRET ?? "jarvis_dev_jwt_secret",
			signOptions: {
				expiresIn: (process.env.JWT_EXPIRES_IN ?? "7d") as JwtExpiresIn,
			},
		}),
	],
	controllers: [AuthController],
	providers: [
		AuthService,
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
	],
	exports: [AuthService],
})
export class AuthModule {}
