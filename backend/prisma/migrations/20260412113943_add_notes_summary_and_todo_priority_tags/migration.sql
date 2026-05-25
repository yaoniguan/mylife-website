-- AlterTable
ALTER TABLE `notes` ADD COLUMN `summary` VARCHAR(500) NULL;

-- AlterTable
ALTER TABLE `todos` ADD COLUMN `priority` ENUM('P1', 'P2', 'P3', 'P4') NOT NULL DEFAULT 'P3',
    ADD COLUMN `tags` TEXT NULL;
