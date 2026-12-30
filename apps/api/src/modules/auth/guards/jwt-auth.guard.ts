import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { UNAUTHORIZED_DEVICE_MESSAGE } from "../auth.service.js";
import type { AuthenticatedUser } from "../decorators/current-user.decorator.js";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator.js";

interface JwtPayload {
	sub: string;
	email: string;
	deviceIdHash?: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		private readonly jwtService: JwtService,
		private readonly reflector: Reflector,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			context.getHandler(),
			context.getClass(),
		]);
		if (isPublic) {
			return true;
		}

		const request = context.switchToHttp().getRequest<{
			headers: { authorization?: string; "x-device-id"?: string };
			user?: AuthenticatedUser;
		}>();
		const token = this.extractBearerToken(request.headers.authorization);
		if (!token) {
			throw new UnauthorizedException("Missing authentication token");
		}

		let payload: JwtPayload;
		try {
			payload = await this.jwtService.verifyAsync<JwtPayload>(token);
		} catch {
			throw new UnauthorizedException(
				"Invalid or expired authentication token",
			);
		}

		if (payload.deviceIdHash) {
			const headerDeviceId = request.headers["x-device-id"];
			if (headerDeviceId && headerDeviceId !== payload.deviceIdHash) {
				throw new ForbiddenException(UNAUTHORIZED_DEVICE_MESSAGE);
			}
		}

		request.user = { id: payload.sub, email: payload.email };
		return true;
	}

	private extractBearerToken(authorization?: string): string | null {
		if (!authorization) {
			return null;
		}
		const [scheme, token] = authorization.split(" ");
		if (scheme?.toLowerCase() !== "bearer" || !token) {
			return null;
		}
		return token;
	}
}
