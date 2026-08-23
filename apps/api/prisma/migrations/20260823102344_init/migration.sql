-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."Availability" AS ENUM ('OPEN', 'CONSIDERING', 'CLOSED');

-- CreateEnum
CREATE TYPE "public"."CardEventType" AS ENUM ('VIEW', 'VCARD_DOWNLOAD', 'QR_RENDER', 'RESUME_DOWNLOAD');

-- CreateEnum
CREATE TYPE "public"."ContactStatus" AS ENUM ('NEW', 'READ', 'ARCHIVED', 'SPAM');

-- CreateEnum
CREATE TYPE "public"."Locale" AS ENUM ('RU', 'EN');

-- CreateEnum
CREATE TYPE "public"."ProjectKind" AS ENUM ('PRODUCT', 'SIDE', 'RESEARCH', 'OSS');

-- CreateEnum
CREATE TYPE "public"."SkillLevel" AS ENUM ('CORE', 'STRONG', 'WORKING', 'FAMILIAR');

-- CreateEnum
CREATE TYPE "public"."SocialKind" AS ENUM ('GITHUB', 'TELEGRAM', 'EMAIL', 'WEBSITE', 'LINKEDIN', 'OTHER');

-- CreateTable
CREATE TABLE "public"."card_events" (
    "id" TEXT NOT NULL,
    "type" "public"."CardEventType" NOT NULL,
    "locale" "public"."Locale" NOT NULL DEFAULT 'RU',
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "card_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contact_messages" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "message" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL DEFAULT 'RU',
    "status" "public"."ContactStatus" NOT NULL DEFAULT 'NEW',
    "senderKey" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."education" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "fromYear" INTEGER,
    "toYear" INTEGER,
    "url" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."education_translations" (
    "id" TEXT NOT NULL,
    "educationId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "org" TEXT NOT NULL,
    "faculty" TEXT,
    "degree" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "education_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."language_skill_translations" (
    "id" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "name" TEXT NOT NULL,
    "note" TEXT,

    CONSTRAINT "language_skill_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."language_skills" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "language_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."profile_stat_translations" (
    "id" TEXT NOT NULL,
    "statId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "profile_stat_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."profile_stats" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "profile_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."profile_translations" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "fullName" TEXT NOT NULL,
    "wordmark" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "seniority" TEXT NOT NULL,
    "availabilityNote" TEXT NOT NULL,

    CONSTRAINT "profile_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."profiles" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "birthDate" DATE NOT NULL,
    "email" TEXT NOT NULL,
    "telegram" TEXT NOT NULL,
    "githubUrl" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "photoFile" TEXT NOT NULL,
    "photoFileVcard" TEXT NOT NULL,
    "resumeFileRu" TEXT NOT NULL,
    "resumeFileEn" TEXT,
    "availability" "public"."Availability" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_translations" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "title" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "highlights" TEXT[],
    "metrics" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "project_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."projects" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "public"."ProjectKind" NOT NULL DEFAULT 'SIDE',
    "year" INTEGER,
    "url" TEXT,
    "repoUrl" TEXT,
    "stack" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."research" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "lead" TEXT,
    "artifact" TEXT,
    "url" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "research_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."research_translations" (
    "id" TEXT NOT NULL,
    "researchId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "abstract" TEXT NOT NULL,
    "contribution" TEXT NOT NULL,
    "outcome" TEXT,
    "highlights" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "research_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."skill_categories" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "skill_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."skill_category_translations" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "locale" "public"."Locale" NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "skill_category_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."skills" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "level" "public"."SkillLevel" NOT NULL DEFAULT 'WORKING',
    "since" INTEGER,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."social_links" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "kind" "public"."SocialKind" NOT NULL,
    "label" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "inVcard" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "social_links_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "card_events_type_createdAt_idx" ON "public"."card_events"("type" ASC, "createdAt" ASC);

-- CreateIndex
CREATE INDEX "contact_messages_senderKey_createdAt_idx" ON "public"."contact_messages"("senderKey" ASC, "createdAt" ASC);

-- CreateIndex
CREATE INDEX "contact_messages_status_createdAt_idx" ON "public"."contact_messages"("status" ASC, "createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "education_key_key" ON "public"."education"("key" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "education_translations_educationId_locale_key" ON "public"."education_translations"("educationId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "language_skill_translations_languageId_locale_key" ON "public"."language_skill_translations"("languageId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "language_skills_code_key" ON "public"."language_skills"("code" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "profile_stat_translations_statId_locale_key" ON "public"."profile_stat_translations"("statId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "profile_stats_profileId_key_key" ON "public"."profile_stats"("profileId" ASC, "key" ASC);

-- CreateIndex
CREATE INDEX "profile_stats_profileId_order_idx" ON "public"."profile_stats"("profileId" ASC, "order" ASC);

-- CreateIndex
CREATE INDEX "profile_translations_locale_idx" ON "public"."profile_translations"("locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "profile_translations_profileId_locale_key" ON "public"."profile_translations"("profileId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "profiles_slug_key" ON "public"."profiles"("slug" ASC);

-- CreateIndex
CREATE INDEX "project_translations_locale_idx" ON "public"."project_translations"("locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "project_translations_projectId_locale_key" ON "public"."project_translations"("projectId" ASC, "locale" ASC);

-- CreateIndex
CREATE INDEX "projects_featured_order_idx" ON "public"."projects"("featured" ASC, "order" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "public"."projects"("slug" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "research_slug_key" ON "public"."research"("slug" ASC);

-- CreateIndex
CREATE INDEX "research_translations_locale_idx" ON "public"."research_translations"("locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "research_translations_researchId_locale_key" ON "public"."research_translations"("researchId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "skill_categories_key_key" ON "public"."skill_categories"("key" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "skill_category_translations_categoryId_locale_key" ON "public"."skill_category_translations"("categoryId" ASC, "locale" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "skills_categoryId_name_key" ON "public"."skills"("categoryId" ASC, "name" ASC);

-- CreateIndex
CREATE INDEX "skills_categoryId_order_idx" ON "public"."skills"("categoryId" ASC, "order" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "social_links_profileId_kind_key" ON "public"."social_links"("profileId" ASC, "kind" ASC);

-- CreateIndex
CREATE INDEX "social_links_profileId_order_idx" ON "public"."social_links"("profileId" ASC, "order" ASC);

-- AddForeignKey
ALTER TABLE "public"."education_translations" ADD CONSTRAINT "education_translations_educationId_fkey" FOREIGN KEY ("educationId") REFERENCES "public"."education"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."language_skill_translations" ADD CONSTRAINT "language_skill_translations_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "public"."language_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."profile_stat_translations" ADD CONSTRAINT "profile_stat_translations_statId_fkey" FOREIGN KEY ("statId") REFERENCES "public"."profile_stats"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."profile_stats" ADD CONSTRAINT "profile_stats_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."profile_translations" ADD CONSTRAINT "profile_translations_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_translations" ADD CONSTRAINT "project_translations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."research_translations" ADD CONSTRAINT "research_translations_researchId_fkey" FOREIGN KEY ("researchId") REFERENCES "public"."research"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."skill_category_translations" ADD CONSTRAINT "skill_category_translations_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."skill_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."skills" ADD CONSTRAINT "skills_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."skill_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."social_links" ADD CONSTRAINT "social_links_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

