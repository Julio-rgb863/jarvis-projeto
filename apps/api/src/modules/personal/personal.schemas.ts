import { HabitFrequency, NoteCategory, TaskStatus } from "@prisma/client";
import { z } from "zod";

export const createTaskSchema = z.object({
	title: z.string().trim().min(1).max(160),
	description: z.string().trim().max(1000).optional(),
	project: z.string().trim().max(80).optional(),
	priority: z.number().int().min(1).max(5).default(2),
	dueDate: z.coerce.date().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
	title: z.string().trim().min(1).max(160).optional(),
	description: z.string().trim().max(1000).nullable().optional(),
	project: z.string().trim().max(80).nullable().optional(),
	priority: z.number().int().min(1).max(5).optional(),
	status: z.enum(TaskStatus).optional(),
	dueDate: z.coerce.date().nullable().optional(),
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const createEventSchema = z.object({
	title: z.string().trim().min(1).max(160),
	description: z.string().trim().max(1000).optional(),
	location: z.string().trim().max(160).optional(),
	startAt: z.coerce.date(),
	endAt: z.coerce.date().optional(),
	reminderAt: z.coerce.date().optional(),
	isAllDay: z.boolean().default(false),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const createHabitSchema = z.object({
	name: z.string().trim().min(1).max(100),
	frequency: z.enum(HabitFrequency).default(HabitFrequency.DAILY),
	targetCount: z.number().int().min(1).max(30).default(1),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;

export const checkInHabitSchema = z.object({
	notes: z.string().trim().max(300).optional(),
	date: z.coerce.date().default(() => new Date()),
});

export type CheckInHabitInput = z.infer<typeof checkInHabitSchema>;

export const createNoteSchema = z.object({
	title: z.string().trim().min(1).max(160),
	content: z.string().trim().min(1).max(10000),
	category: z.enum(NoteCategory).default(NoteCategory.PERSONAL),
	isPinned: z.boolean().default(false),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;

export const updateNoteSchema = z.object({
	title: z.string().trim().min(1).max(160).optional(),
	content: z.string().trim().min(1).max(10000).optional(),
	category: z.enum(NoteCategory).optional(),
	isPinned: z.boolean().optional(),
});

export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

export const upsertPreferenceSchema = z.object({
	key: z.string().trim().min(1).max(80),
	value: z.string().trim().min(1).max(500),
});

export type UpsertPreferenceInput = z.infer<typeof upsertPreferenceSchema>;
