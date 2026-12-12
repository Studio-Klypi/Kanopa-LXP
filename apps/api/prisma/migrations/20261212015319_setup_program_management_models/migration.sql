-- CreateEnum
CREATE TYPE "FormFieldType" AS ENUM ('shortText', 'longText', 'singleChoice', 'multipleChoice', 'dropdown', 'scale', 'yesNo', 'number', 'date');

-- CreateEnum
CREATE TYPE "LinkDisplay" AS ENUM ('button', 'card');

-- CreateEnum
CREATE TYPE "LinkTarget" AS ENUM ('self', 'blank');

-- CreateEnum
CREATE TYPE "QuizQuestionType" AS ENUM ('singleChoice', 'multipleChoice', 'trueFalse');

-- CreateEnum
CREATE TYPE "TimelineOrientation" AS ENUM ('horizontal', 'vertical');

-- CreateEnum
CREATE TYPE "FileCategory" AS ENUM ('pdf', 'image', 'document', 'spreadsheet', 'presentation', 'archive', 'video', 'audio');

-- CreateEnum
CREATE TYPE "VideoProvider" AS ENUM ('vimeo', 'youtube');

-- CreateEnum
CREATE TYPE "UnlockConditionType" AS ENUM ('relativeDays', 'completion');

-- CreateEnum
CREATE TYPE "ProgramStatus" AS ENUM ('active', 'archived');

-- CreateEnum
CREATE TYPE "ProgramVersionState" AS ENUM ('draft', 'published');

-- CreateEnum
CREATE TYPE "SectionType" AS ENUM ('text', 'image', 'video', 'quiz', 'form', 'tasklist', 'timeline', 'carousel', 'file', 'upload', 'link');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('pending', 'ready');

-- CreateTable
CREATE TABLE "carousel_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "loop" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "carousel_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "carousel_slides" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "assetId" TEXT,
    "alt" JSONB,
    "decorative" BOOLEAN NOT NULL DEFAULT false,
    "title" JSONB,
    "body" JSONB,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "carousel_slides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "file_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "assetIdByLang" JSONB,
    "label" JSONB,
    "description" JSONB,
    "allowDownload" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "file_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "form_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "intro" JSONB,
    "allowEdit" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "form_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "form_pages" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "title" JSONB,
    "description" JSONB,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "form_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_fields" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "type" "FormFieldType" NOT NULL,
    "label" JSONB NOT NULL,
    "help" JSONB,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "scaleMin" INTEGER,
    "scaleMax" INTEGER,
    "scaleMinLabel" JSONB,
    "scaleMaxLabel" JSONB,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "form_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_field_options" (
    "id" TEXT NOT NULL,
    "fieldId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "label" JSONB NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "form_field_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "image_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "alt" JSONB,
    "caption" JSONB,
    "decorative" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "image_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "link_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "urlByLang" JSONB,
    "label" JSONB,
    "description" JSONB,
    "display" "LinkDisplay" NOT NULL DEFAULT 'card',
    "target" "LinkTarget" NOT NULL DEFAULT 'blank',
    "ogTitle" TEXT,
    "ogTitleByLang" JSONB,
    "ogDescription" TEXT,
    "ogDescriptionByLang" JSONB,
    "ogSiteName" TEXT,
    "ogSiteNameByLang" JSONB,
    "ogImageAssetId" TEXT,
    "fetchedAt" TIMESTAMPTZ(3),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "link_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "quiz_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "intro" JSONB,
    "shuffleQuestions" BOOLEAN NOT NULL DEFAULT false,
    "shuffleOptions" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quiz_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "quiz_questions" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "type" "QuizQuestionType" NOT NULL,
    "prompt" JSONB NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "explanation" JSONB,
    "assetId" TEXT,
    "imageAlt" JSONB,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_question_options" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "label" JSONB NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quiz_question_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasklist_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tasklist_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "task_items" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "label" JSONB NOT NULL,
    "description" JSONB,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "task_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "text_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "wordCount" JSONB NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "text_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "timeline_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "orientation" "TimelineOrientation" NOT NULL DEFAULT 'vertical',
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "timeline_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "timeline_items" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "label" JSONB NOT NULL,
    "title" JSONB NOT NULL,
    "body" JSONB,
    "assetId" TEXT,
    "imageAlt" JSONB,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "timeline_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "upload_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "instructions" JSONB NOT NULL,
    "acceptedTypes" "FileCategory"[],
    "maxFiles" INTEGER NOT NULL DEFAULT 1,
    "maxSizeMb" INTEGER NOT NULL DEFAULT 10,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "upload_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "video_sections" (
    "sectionId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "provider" "VideoProvider" NOT NULL,
    "externalId" TEXT NOT NULL,
    "externalHash" TEXT,
    "externalIdByLang" JSONB,
    "startSeconds" INTEGER,
    "endSeconds" INTEGER,
    "transcript" JSONB,
    "title" TEXT,
    "thumbnailUrl" TEXT,
    "durationSeconds" INTEGER,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "video_sections_pkey" PRIMARY KEY ("sectionId","versionId","organizationId")
);

-- CreateTable
CREATE TABLE "unlock_conditions" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "stageId" TEXT,
    "contentId" TEXT,
    "type" "UnlockConditionType" NOT NULL,
    "days" INTEGER,
    "requiredContentId" TEXT,
    "requiredStageId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "unlock_conditions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programs" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "duplicatedFromId" TEXT,
    "createdById" TEXT,
    "status" "ProgramStatus" NOT NULL DEFAULT 'active',
    "slug" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "description" JSONB NOT NULL,
    "draftVersionId" TEXT,
    "coverId" TEXT,
    "nextVersionNumber" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_versions" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "state" "ProgramVersionState" NOT NULL DEFAULT 'draft',
    "number" INTEGER,
    "languages" "Language"[] DEFAULT ARRAY[]::"Language"[],
    "changelog" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMPTZ(3),
    "publishedById" TEXT,
    "lastEditedById" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "program_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stages" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "title" JSONB NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contents" (
    "id" TEXT NOT NULL,
    "stageId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "title" JSONB NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sections" (
    "id" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "lineageId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "type" "SectionType" NOT NULL,
    "title" JSONB,
    "displayTitle" BOOLEAN NOT NULL DEFAULT false,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assets" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "status" "AssetStatus" NOT NULL DEFAULT 'pending',
    "width" INTEGER,
    "height" INTEGER,
    "size" BIGINT NOT NULL,
    "durationSeconds" INTEGER,
    "uploadedById" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "carousel_slides_sectionId_position_idx" ON "carousel_slides"("sectionId", "position");

-- CreateIndex
CREATE INDEX "carousel_slides_assetId_idx" ON "carousel_slides"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "carousel_slides_id_versionId_organizationId_key" ON "carousel_slides"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "carousel_slides_versionId_lineageId_key" ON "carousel_slides"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "file_sections_assetId_idx" ON "file_sections"("assetId");

-- CreateIndex
CREATE INDEX "form_pages_sectionId_position_idx" ON "form_pages"("sectionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "form_pages_id_versionId_organizationId_key" ON "form_pages"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "form_pages_versionId_lineageId_key" ON "form_pages"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "form_fields_pageId_position_idx" ON "form_fields"("pageId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "form_fields_id_versionId_organizationId_key" ON "form_fields"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "form_fields_versionId_lineageId_key" ON "form_fields"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "form_field_options_fieldId_position_idx" ON "form_field_options"("fieldId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "form_field_options_id_versionId_organizationId_key" ON "form_field_options"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "form_field_options_versionId_lineageId_key" ON "form_field_options"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "image_sections_assetId_idx" ON "image_sections"("assetId");

-- CreateIndex
CREATE INDEX "link_sections_ogImageAssetId_idx" ON "link_sections"("ogImageAssetId");

-- CreateIndex
CREATE INDEX "quiz_questions_sectionId_position_idx" ON "quiz_questions"("sectionId", "position");

-- CreateIndex
CREATE INDEX "quiz_questions_assetId_idx" ON "quiz_questions"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_questions_id_versionId_organizationId_key" ON "quiz_questions"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_questions_versionId_lineageId_key" ON "quiz_questions"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "quiz_question_options_questionId_position_idx" ON "quiz_question_options"("questionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_question_options_id_versionId_organizationId_key" ON "quiz_question_options"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_question_options_versionId_lineageId_key" ON "quiz_question_options"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "task_items_sectionId_position_idx" ON "task_items"("sectionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "task_items_id_versionId_organizationId_key" ON "task_items"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "task_items_versionId_lineageId_key" ON "task_items"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "timeline_items_sectionId_position_idx" ON "timeline_items"("sectionId", "position");

-- CreateIndex
CREATE INDEX "timeline_items_assetId_idx" ON "timeline_items"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "timeline_items_id_versionId_organizationId_key" ON "timeline_items"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "timeline_items_versionId_lineageId_key" ON "timeline_items"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "unlock_conditions_versionId_idx" ON "unlock_conditions"("versionId");

-- CreateIndex
CREATE INDEX "unlock_conditions_stageId_idx" ON "unlock_conditions"("stageId");

-- CreateIndex
CREATE INDEX "unlock_conditions_contentId_idx" ON "unlock_conditions"("contentId");

-- CreateIndex
CREATE INDEX "unlock_conditions_requiredContentId_idx" ON "unlock_conditions"("requiredContentId");

-- CreateIndex
CREATE INDEX "unlock_conditions_requiredStageId_idx" ON "unlock_conditions"("requiredStageId");

-- CreateIndex
CREATE UNIQUE INDEX "programs_draftVersionId_key" ON "programs"("draftVersionId");

-- CreateIndex
CREATE INDEX "programs_coverId_idx" ON "programs"("coverId");

-- CreateIndex
CREATE INDEX "programs_duplicatedFromId_idx" ON "programs"("duplicatedFromId");

-- CreateIndex
CREATE INDEX "programs_createdById_idx" ON "programs"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "programs_id_organizationId_key" ON "programs"("id", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "programs_organizationId_slug_key" ON "programs"("organizationId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "programs_id_draftVersionId_key" ON "programs"("id", "draftVersionId");

-- CreateIndex
CREATE INDEX "program_versions_publishedById_idx" ON "program_versions"("publishedById");

-- CreateIndex
CREATE INDEX "program_versions_lastEditedById_idx" ON "program_versions"("lastEditedById");

-- CreateIndex
CREATE UNIQUE INDEX "program_versions_programId_id_key" ON "program_versions"("programId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "program_versions_programId_number_key" ON "program_versions"("programId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "program_versions_id_organizationId_key" ON "program_versions"("id", "organizationId");

-- CreateIndex
CREATE INDEX "stages_versionId_position_idx" ON "stages"("versionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "stages_id_versionId_organizationId_key" ON "stages"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "stages_versionId_lineageId_key" ON "stages"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "contents_stageId_position_idx" ON "contents"("stageId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "contents_id_versionId_organizationId_key" ON "contents"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "contents_versionId_lineageId_key" ON "contents"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "sections_contentId_position_idx" ON "sections"("contentId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "sections_id_versionId_organizationId_key" ON "sections"("id", "versionId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "sections_versionId_lineageId_key" ON "sections"("versionId", "lineageId");

-- CreateIndex
CREATE INDEX "assets_uploadedById_idx" ON "assets"("uploadedById");

-- CreateIndex
CREATE UNIQUE INDEX "assets_id_organizationId_key" ON "assets"("id", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "assets_organizationId_key_key" ON "assets"("organizationId", "key");

-- AddForeignKey
ALTER TABLE "carousel_sections" ADD CONSTRAINT "carousel_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "carousel_slides" ADD CONSTRAINT "carousel_slides_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "carousel_sections"("sectionId", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "carousel_slides" ADD CONSTRAINT "carousel_slides_assetId_organizationId_fkey" FOREIGN KEY ("assetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "file_sections" ADD CONSTRAINT "file_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_sections" ADD CONSTRAINT "file_sections_assetId_organizationId_fkey" FOREIGN KEY ("assetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "form_sections" ADD CONSTRAINT "form_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_pages" ADD CONSTRAINT "form_pages_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "form_sections"("sectionId", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_fields" ADD CONSTRAINT "form_fields_pageId_versionId_organizationId_fkey" FOREIGN KEY ("pageId", "versionId", "organizationId") REFERENCES "form_pages"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_field_options" ADD CONSTRAINT "form_field_options_fieldId_versionId_organizationId_fkey" FOREIGN KEY ("fieldId", "versionId", "organizationId") REFERENCES "form_fields"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "image_sections" ADD CONSTRAINT "image_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "image_sections" ADD CONSTRAINT "image_sections_assetId_organizationId_fkey" FOREIGN KEY ("assetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "link_sections" ADD CONSTRAINT "link_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "link_sections" ADD CONSTRAINT "link_sections_ogImageAssetId_organizationId_fkey" FOREIGN KEY ("ogImageAssetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "quiz_sections" ADD CONSTRAINT "quiz_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "quiz_sections"("sectionId", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_questions" ADD CONSTRAINT "quiz_questions_assetId_organizationId_fkey" FOREIGN KEY ("assetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "quiz_question_options" ADD CONSTRAINT "quiz_question_options_questionId_versionId_organizationId_fkey" FOREIGN KEY ("questionId", "versionId", "organizationId") REFERENCES "quiz_questions"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tasklist_sections" ADD CONSTRAINT "tasklist_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_items" ADD CONSTRAINT "task_items_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "tasklist_sections"("sectionId", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "text_sections" ADD CONSTRAINT "text_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_sections" ADD CONSTRAINT "timeline_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_items" ADD CONSTRAINT "timeline_items_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "timeline_sections"("sectionId", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timeline_items" ADD CONSTRAINT "timeline_items_assetId_organizationId_fkey" FOREIGN KEY ("assetId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "upload_sections" ADD CONSTRAINT "upload_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_sections" ADD CONSTRAINT "video_sections_sectionId_versionId_organizationId_fkey" FOREIGN KEY ("sectionId", "versionId", "organizationId") REFERENCES "sections"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlock_conditions" ADD CONSTRAINT "unlock_conditions_versionId_organizationId_fkey" FOREIGN KEY ("versionId", "organizationId") REFERENCES "program_versions"("id", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlock_conditions" ADD CONSTRAINT "unlock_conditions_contentId_versionId_organizationId_fkey" FOREIGN KEY ("contentId", "versionId", "organizationId") REFERENCES "contents"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlock_conditions" ADD CONSTRAINT "unlock_conditions_stageId_versionId_organizationId_fkey" FOREIGN KEY ("stageId", "versionId", "organizationId") REFERENCES "stages"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlock_conditions" ADD CONSTRAINT "unlock_conditions_requiredContentId_versionId_organization_fkey" FOREIGN KEY ("requiredContentId", "versionId", "organizationId") REFERENCES "contents"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlock_conditions" ADD CONSTRAINT "unlock_conditions_requiredStageId_versionId_organizationId_fkey" FOREIGN KEY ("requiredStageId", "versionId", "organizationId") REFERENCES "stages"("id", "versionId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_duplicatedFromId_fkey" FOREIGN KEY ("duplicatedFromId") REFERENCES "programs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_id_draftVersionId_fkey" FOREIGN KEY ("id", "draftVersionId") REFERENCES "program_versions"("programId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_coverId_organizationId_fkey" FOREIGN KEY ("coverId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "program_versions" ADD CONSTRAINT "program_versions_programId_organizationId_fkey" FOREIGN KEY ("programId", "organizationId") REFERENCES "programs"("id", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_versions" ADD CONSTRAINT "program_versions_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_versions" ADD CONSTRAINT "program_versions_lastEditedById_fkey" FOREIGN KEY ("lastEditedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stages" ADD CONSTRAINT "stages_versionId_organizationId_fkey" FOREIGN KEY ("versionId", "organizationId") REFERENCES "program_versions"("id", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contents" ADD CONSTRAINT "contents_stageId_versionId_organizationId_fkey" FOREIGN KEY ("stageId", "versionId", "organizationId") REFERENCES "stages"("id", "versionId", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sections" ADD CONSTRAINT "sections_contentId_versionId_organizationId_fkey" FOREIGN KEY ("contentId", "versionId", "organizationId") REFERENCES "contents"("id", "versionId", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Setup checks
-- =====================================================================
-- Contraintes métier non exprimables en Prisma
-- À placer dans une migration créée avec :
--   npx prisma migrate dev --create-only --name add_check_constraints
-- Toutes les contraintes sont nommées (préfixe chk_ / uq_) pour pouvoir
-- vérifier leur présence automatiquement (voir verify_constraints.sql).
-- =====================================================================

-- ---------------------------------------------------------------------
-- programs
-- ---------------------------------------------------------------------
ALTER TABLE programs
    ADD CONSTRAINT chk_programs_next_version_number
        CHECK ("nextVersionNumber" >= 1),
  ADD CONSTRAINT chk_programs_archived_at
    CHECK ((status = 'archived') = ("archivedAt" IS NOT NULL));

-- ---------------------------------------------------------------------
-- program_versions
-- ---------------------------------------------------------------------
ALTER TABLE program_versions
    -- un brouillon n'a pas de numéro, une version publiée en a un
    ADD CONSTRAINT chk_program_versions_number_state
        CHECK ((state = 'draft') = (number IS NULL)),
  ADD CONSTRAINT chk_program_versions_number_positive
    CHECK (number IS NULL OR number >= 1),
  -- publishedAt renseigné si et seulement si la version est publiée
  ADD CONSTRAINT chk_program_versions_published_at
    CHECK ((state = 'published') = ("publishedAt" IS NOT NULL)),
  ADD CONSTRAINT chk_program_versions_revision
    CHECK (revision >= 0);

-- un seul brouillon par programme
CREATE UNIQUE INDEX uq_program_versions_one_draft
    ON program_versions ("programId")
    WHERE state = 'draft';

-- ---------------------------------------------------------------------
-- unlock_conditions
-- ---------------------------------------------------------------------
ALTER TABLE unlock_conditions
    -- cible : exactement une étape OU un contenu
    ADD CONSTRAINT chk_unlock_conditions_one_target
        CHECK (num_nonnulls("stageId", "contentId") = 1),
  -- relativeDays : days obligatoire, aucun prérequis
  ADD CONSTRAINT chk_unlock_conditions_relative_days
    CHECK (type <> 'relativeDays'
           OR (days IS NOT NULL AND days >= 0
               AND num_nulls("requiredContentId", "requiredStageId") = 2)),
  -- completion : exactement un prérequis, pas de days
  ADD CONSTRAINT chk_unlock_conditions_completion
    CHECK (type <> 'completion'
           OR (days IS NULL
               AND num_nonnulls("requiredContentId", "requiredStageId") = 1)),
  -- pas d'auto-dépendance directe
  ADD CONSTRAINT chk_unlock_conditions_no_self_content
    CHECK ("contentId" IS DISTINCT FROM "requiredContentId"),
  ADD CONSTRAINT chk_unlock_conditions_no_self_stage
    CHECK ("stageId" IS DISTINCT FROM "requiredStageId");

-- ---------------------------------------------------------------------
-- positions >= 0 sur toutes les tables ordonnées
-- ---------------------------------------------------------------------
ALTER TABLE stages                ADD CONSTRAINT chk_stages_position                CHECK (position >= 0);
ALTER TABLE contents              ADD CONSTRAINT chk_contents_position              CHECK (position >= 0);
ALTER TABLE sections              ADD CONSTRAINT chk_sections_position              CHECK (position >= 0);
ALTER TABLE carousel_slides       ADD CONSTRAINT chk_carousel_slides_position       CHECK (position >= 0);
ALTER TABLE form_pages            ADD CONSTRAINT chk_form_pages_position            CHECK (position >= 0);
ALTER TABLE form_fields           ADD CONSTRAINT chk_form_fields_position           CHECK (position >= 0);
ALTER TABLE form_field_options    ADD CONSTRAINT chk_form_field_options_position    CHECK (position >= 0);
ALTER TABLE quiz_questions        ADD CONSTRAINT chk_quiz_questions_position        CHECK (position >= 0);
ALTER TABLE quiz_question_options ADD CONSTRAINT chk_quiz_question_options_position CHECK (position >= 0);
ALTER TABLE task_items            ADD CONSTRAINT chk_task_items_position            CHECK (position >= 0);
ALTER TABLE timeline_items        ADD CONSTRAINT chk_timeline_items_position        CHECK (position >= 0);

-- ---------------------------------------------------------------------
-- form_fields : champs d'échelle
-- ---------------------------------------------------------------------
ALTER TABLE form_fields
    -- type scale : min et max obligatoires, min < max
    ADD CONSTRAINT chk_form_fields_scale_bounds
        CHECK (type <> 'scale'
            OR ("scaleMin" IS NOT NULL AND "scaleMax" IS NOT NULL
                AND "scaleMin" < "scaleMax")),
  -- autres types : aucun champ d'échelle
  ADD CONSTRAINT chk_form_fields_scale_only_for_scale
    CHECK (type = 'scale'
           OR num_nonnulls("scaleMin", "scaleMax", "scaleMinLabel", "scaleMaxLabel") = 0);

-- ---------------------------------------------------------------------
-- video_sections
-- ---------------------------------------------------------------------
ALTER TABLE video_sections
    ADD CONSTRAINT chk_video_sections_start
        CHECK ("startSeconds" IS NULL OR "startSeconds" >= 0),
  ADD CONSTRAINT chk_video_sections_range
    CHECK ("startSeconds" IS NULL OR "endSeconds" IS NULL
           OR "startSeconds" < "endSeconds"),
  ADD CONSTRAINT chk_video_sections_end
    CHECK ("endSeconds" IS NULL OR "endSeconds" > 0),
  ADD CONSTRAINT chk_video_sections_duration
    CHECK ("durationSeconds" IS NULL OR "durationSeconds" >= 0);

-- ---------------------------------------------------------------------
-- upload_sections
-- ---------------------------------------------------------------------
ALTER TABLE upload_sections
    ADD CONSTRAINT chk_upload_sections_max_files
        CHECK ("maxFiles" >= 1),
  ADD CONSTRAINT chk_upload_sections_max_size
    CHECK ("maxSizeMb" >= 1),
  -- à retirer si un tableau vide doit signifier "tous types acceptés"
  ADD CONSTRAINT chk_upload_sections_accepted_types
    CHECK (cardinality("acceptedTypes") >= 1);

-- ---------------------------------------------------------------------
-- assets
-- ---------------------------------------------------------------------
ALTER TABLE assets
    ADD CONSTRAINT chk_assets_size
        CHECK (size >= 0),
    ADD CONSTRAINT chk_assets_dimensions
    CHECK ((width IS NULL OR width > 0) AND (height IS NULL OR height > 0)),
    ADD CONSTRAINT chk_assets_duration
    CHECK ("durationSeconds" IS NULL OR "durationSeconds" >= 0);
