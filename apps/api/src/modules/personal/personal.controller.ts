import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
} from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import {
	type CheckInHabitInput,
	type CreateEventInput,
	type CreateHabitInput,
	type CreateNoteInput,
	type CreateTaskInput,
	checkInHabitSchema,
	createEventSchema,
	createHabitSchema,
	createNoteSchema,
	createTaskSchema,
	type UpdateNoteInput,
	type UpdateTaskInput,
	type UpsertPreferenceInput,
	updateNoteSchema,
	updateTaskSchema,
	upsertPreferenceSchema,
} from "./personal.schemas.js";
import { PersonalService } from "./personal.service.js";

@Controller("personal")
export class PersonalController {
	constructor(private readonly personalService: PersonalService) {}

	@Get("overview")
	getOverview(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.getOverview(user.id);
	}

	@Get("briefing")
	getDailyBriefing(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.getDailyBriefing(user.id);
	}

	@Post("sync-financial")
	syncFinancial(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.syncFinancialReminders(user.id);
	}

	@Get("tasks")
	listTasks(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.listTasks(user.id);
	}

	@Post("tasks")
	createTask(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createTaskSchema }) body: CreateTaskInput,
	) {
		return this.personalService.createTask(user.id, body);
	}

	@Patch("tasks/:id")
	updateTask(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateTaskSchema }) body: UpdateTaskInput,
	) {
		return this.personalService.updateTask(user.id, id, body);
	}

	@Delete("tasks/:id")
	removeTask(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.personalService.removeTask(user.id, id);
	}

	@Get("events")
	listEvents(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.listEvents(user.id);
	}

	@Post("events")
	createEvent(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createEventSchema }) body: CreateEventInput,
	) {
		return this.personalService.createEvent(user.id, body);
	}

	@Delete("events/:id")
	removeEvent(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.personalService.removeEvent(user.id, id);
	}

	@Get("habits")
	listHabits(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.listHabits(user.id);
	}

	@Post("habits")
	createHabit(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createHabitSchema }) body: CreateHabitInput,
	) {
		return this.personalService.createHabit(user.id, body);
	}

	@Post("habits/:id/check-in")
	checkInHabit(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: checkInHabitSchema }) body: CheckInHabitInput,
	) {
		return this.personalService.checkInHabit(user.id, id, body);
	}

	@Get("notes")
	listNotes(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.listNotes(user.id);
	}

	@Post("notes")
	createNote(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createNoteSchema }) body: CreateNoteInput,
	) {
		return this.personalService.createNote(user.id, body);
	}

	@Patch("notes/:id")
	updateNote(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateNoteSchema }) body: UpdateNoteInput,
	) {
		return this.personalService.updateNote(user.id, id, body);
	}

	@Delete("notes/:id")
	removeNote(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.personalService.removeNote(user.id, id);
	}

	@Get("preferences")
	listPreferences(@CurrentUser() user: AuthenticatedUser) {
		return this.personalService.listPreferences(user.id);
	}

	@Post("preferences")
	upsertPreference(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: upsertPreferenceSchema }) body: UpsertPreferenceInput,
	) {
		return this.personalService.upsertPreference(user.id, body);
	}
}
