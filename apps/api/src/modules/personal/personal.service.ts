import { Injectable, NotFoundException } from "@nestjs/common";
import { InvoiceStatus, TaskStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CheckInHabitInput,
	CreateEventInput,
	CreateHabitInput,
	CreateNoteInput,
	CreateTaskInput,
	UpdateNoteInput,
	UpdateTaskInput,
	UpsertPreferenceInput,
} from "./personal.schemas.js";

@Injectable()
export class PersonalService {
	constructor(private readonly prisma: PrismaService) {}

	async getOverview(userId: string) {
		const startOfDay = new Date();
		startOfDay.setHours(0, 0, 0, 0);
		const endOfDay = new Date();
		endOfDay.setHours(23, 59, 59, 999);

		const [pendingTasks, todayEvents, activeHabits, pinnedNotes] =
			await Promise.all([
				this.prisma.task.findMany({
					where: { userId, status: { not: TaskStatus.DONE } },
					orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
					take: 10,
				}),
				this.prisma.calendarEvent.findMany({
					where: { userId, startAt: { gte: startOfDay, lte: endOfDay } },
					orderBy: { startAt: "asc" },
				}),
				this.prisma.habit.findMany({
					where: { userId, isActive: true },
					orderBy: { createdAt: "asc" },
				}),
				this.prisma.note.findMany({
					where: { userId, isPinned: true },
					orderBy: { updatedAt: "desc" },
					take: 5,
				}),
			]);

		return {
			pendingTasks,
			todayEvents,
			activeHabits,
			pinnedNotes,
		};
	}

	// Tasks
	listTasks(userId: string) {
		return this.prisma.task.findMany({
			where: { userId },
			orderBy: [{ status: "asc" }, { priority: "asc" }, { createdAt: "desc" }],
		});
	}

	createTask(userId: string, input: CreateTaskInput) {
		return this.prisma.task.create({
			data: {
				userId,
				title: input.title,
				description: input.description ?? null,
				project: input.project ?? null,
				priority: input.priority,
				dueDate: input.dueDate ?? null,
			},
		});
	}

	async updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
		const existing = await this.prisma.task.findFirst({
			where: { id: taskId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Task not found");
		}
		return this.prisma.task.update({
			where: { id: taskId },
			data: {
				...input,
				...(input.status === TaskStatus.DONE
					? { completedAt: new Date() }
					: input.status
						? { completedAt: null }
						: {}),
			},
		});
	}

	async removeTask(userId: string, taskId: string) {
		const existing = await this.prisma.task.findFirst({
			where: { id: taskId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Task not found");
		}
		await this.prisma.task.delete({ where: { id: taskId } });
		return { deleted: true };
	}

	// Calendar events & reminders
	listEvents(userId: string) {
		return this.prisma.calendarEvent.findMany({
			where: { userId },
			orderBy: { startAt: "asc" },
			take: 50,
		});
	}

	createEvent(userId: string, input: CreateEventInput) {
		return this.prisma.calendarEvent.create({
			data: {
				userId,
				title: input.title,
				description: input.description ?? null,
				location: input.location ?? null,
				startAt: input.startAt,
				endAt: input.endAt ?? null,
				reminderAt: input.reminderAt ?? null,
				isAllDay: input.isAllDay,
			},
		});
	}

	async removeEvent(userId: string, eventId: string) {
		const existing = await this.prisma.calendarEvent.findFirst({
			where: { id: eventId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Event not found");
		}
		await this.prisma.calendarEvent.delete({ where: { id: eventId } });
		return { deleted: true };
	}

	// Habits & routines
	listHabits(userId: string) {
		return this.prisma.habit.findMany({
			where: { userId, isActive: true },
			orderBy: { createdAt: "asc" },
		});
	}

	createHabit(userId: string, input: CreateHabitInput) {
		return this.prisma.habit.create({
			data: {
				userId,
				name: input.name,
				frequency: input.frequency,
				targetCount: input.targetCount,
			},
		});
	}

	async checkInHabit(
		userId: string,
		habitId: string,
		input: CheckInHabitInput,
	) {
		return this.prisma.$transaction(async (tx) => {
			const habit = await tx.habit.findFirst({
				where: { id: habitId, userId },
			});
			if (!habit) {
				throw new NotFoundException("Habit not found");
			}

			const log = await tx.habitLog.create({
				data: {
					habitId,
					date: input.date,
					notes: input.notes ?? null,
				},
			});

			const updatedHabit = await tx.habit.update({
				where: { id: habitId },
				data: { streak: { increment: 1 } },
			});

			return { habit: updatedHabit, log };
		});
	}

	// Notes
	listNotes(userId: string) {
		return this.prisma.note.findMany({
			where: { userId },
			orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
		});
	}

	createNote(userId: string, input: CreateNoteInput) {
		return this.prisma.note.create({
			data: {
				userId,
				title: input.title,
				content: input.content,
				category: input.category,
				isPinned: input.isPinned,
			},
		});
	}

	async updateNote(userId: string, noteId: string, input: UpdateNoteInput) {
		const existing = await this.prisma.note.findFirst({
			where: { id: noteId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Note not found");
		}
		return this.prisma.note.update({
			where: { id: noteId },
			data: input,
		});
	}

	async removeNote(userId: string, noteId: string) {
		const existing = await this.prisma.note.findFirst({
			where: { id: noteId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Note not found");
		}
		await this.prisma.note.delete({ where: { id: noteId } });
		return { deleted: true };
	}

	// User Preferences
	listPreferences(userId: string) {
		return this.prisma.userPreference.findMany({
			where: { userId },
			orderBy: { key: "asc" },
		});
	}

	upsertPreference(userId: string, input: UpsertPreferenceInput) {
		return this.prisma.userPreference.upsert({
			where: { userId_key: { userId, key: input.key } },
			update: { value: input.value },
			create: { userId, key: input.key, value: input.value },
		});
	}

	async getDailyBriefing(userId: string) {
		const [overview, accounts, unreadAlerts, upcomingInvoices, activeGoals] =
			await Promise.all([
				this.getOverview(userId),
				this.prisma.account.findMany({
					where: { userId, isArchived: false },
					select: { balance: true },
				}),
				this.prisma.alert.findMany({
					where: { userId, isRead: false },
					orderBy: { createdAt: "desc" },
					take: 5,
				}),
				this.prisma.cardInvoice.findMany({
					where: {
						creditCard: { userId },
						status: { in: [InvoiceStatus.OPEN, InvoiceStatus.CLOSED] },
					},
					include: { creditCard: { select: { name: true } } },
					orderBy: { dueDate: "asc" },
					take: 3,
				}),
				this.prisma.goal.findMany({
					where: { userId, status: "ACTIVE" },
					orderBy: { priority: "asc" },
					take: 3,
				}),
			]);

		const totalAccountBalance = accounts.reduce(
			(sum, acc) => sum + Number(acc.balance),
			0,
		);

		return {
			personal: overview,
			financial: {
				totalAccountBalance: Number(totalAccountBalance.toFixed(2)),
				unreadAlerts,
				upcomingInvoices,
				activeGoals,
			},
		};
	}

	async syncFinancialReminders(userId: string) {
		const horizon = new Date();
		horizon.setDate(horizon.getDate() + 10);

		const upcomingInvoices = await this.prisma.cardInvoice.findMany({
			where: {
				creditCard: { userId },
				status: { in: [InvoiceStatus.OPEN, InvoiceStatus.CLOSED] },
				dueDate: { lte: horizon },
			},
			include: { creditCard: { select: { name: true } } },
		});

		let createdTasks = 0;
		let createdEvents = 0;

		for (const invoice of upcomingInvoices) {
			const title = `Pagar fatura ${invoice.creditCard.name} (${invoice.referenceMonth}/${invoice.referenceYear})`;
			const existingTask = await this.prisma.task.findFirst({
				where: { userId, title, status: { not: TaskStatus.DONE } },
			});
			if (!existingTask) {
				await this.prisma.task.create({
					data: {
						userId,
						title,
						project: "Finanças",
						priority: 1,
						dueDate: invoice.dueDate,
					},
				});
				createdTasks += 1;
			}

			const existingEvent = await this.prisma.calendarEvent.findFirst({
				where: { userId, title, startAt: invoice.dueDate },
			});
			if (!existingEvent) {
				await this.prisma.calendarEvent.create({
					data: {
						userId,
						title,
						description: `Valor da fatura: R$ ${Number(invoice.totalAmount).toFixed(2)}`,
						startAt: invoice.dueDate,
						reminderAt: invoice.dueDate,
						isAllDay: true,
					},
				});
				createdEvents += 1;
			}
		}

		return {
			syncedInvoices: upcomingInvoices.length,
			createdTasks,
			createdEvents,
		};
	}
}
