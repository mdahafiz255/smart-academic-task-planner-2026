-- AlterTable
ALTER TABLE `users` ADD COLUMN `weeklyCapacityHours` DOUBLE NULL DEFAULT 20;

-- AlterTable
ALTER TABLE `subtasks` ADD COLUMN `suggestedDueDate` DATETIME(3) NULL;
