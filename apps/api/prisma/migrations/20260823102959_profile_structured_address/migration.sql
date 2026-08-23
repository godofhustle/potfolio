-- Структурированный адрес для vCard.
--
-- `location` остаётся витринной строкой («Краснодар · удалённо»), а ADR внутри
-- .vcf собирается из отдельных полей: разбирать строку регуляркой ради города —
-- ровно тот хак, который потом ломается на первом же нестандартном значении.
--
-- Колонки обязательные, а строки в таблице уже есть, поэтому добавляем их в три
-- шага: с временным DEFAULT, затем засеваем существующие строки осмысленными
-- значениями, затем снимаем DEFAULT. Так миграция проходит без простоя и без
-- потери данных.

-- 1. Добавляем с временным значением по умолчанию
ALTER TABLE "public"."profile_translations"
  ADD COLUMN "city"    TEXT NOT NULL DEFAULT '',
  ADD COLUMN "country" TEXT NOT NULL DEFAULT '';

-- 2. Засеваем то, что уже лежит в базе
UPDATE "public"."profile_translations"
   SET "city"    = CASE WHEN "locale" = 'EN' THEN 'Krasnodar' ELSE 'Краснодар' END,
       "country" = CASE WHEN "locale" = 'EN' THEN 'Russia'    ELSE 'Россия'    END
 WHERE "city" = '' OR "country" = '';

-- 3. Снимаем временный DEFAULT: новые строки обязаны приходить с адресом
ALTER TABLE "public"."profile_translations"
  ALTER COLUMN "city"    DROP DEFAULT,
  ALTER COLUMN "country" DROP DEFAULT;
