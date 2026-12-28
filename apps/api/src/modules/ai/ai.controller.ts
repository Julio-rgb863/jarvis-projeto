import { type AiChatInput, aiChatSchema } from "@jarvis/types";
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import { AiService } from "./ai.service.js";

@Controller("ai")
export class AiController {
	constructor(private readonly aiService: AiService) {}

	@Get("conversations")
	listConversations(@CurrentUser() user: AuthenticatedUser) {
		return this.aiService.listConversations(user.id);
	}

	@Get("conversations/:id")
	getConversation(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
	) {
		return this.aiService.getConversation(user.id, id);
	}

	@Post("chat")
	chat(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: aiChatSchema }) body: AiChatInput,
	) {
		return this.aiService.chat(user.id, body);
	}
}
