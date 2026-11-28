ALTER TABLE `tasks` ADD `pinned` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `tasks` ADD `recurrence` text DEFAULT 'none' NOT NULL;