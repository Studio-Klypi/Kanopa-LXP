-- The original constraints used IS DISTINCT FROM, which is false (and so
-- violates the CHECK) when both sides are NULL — meaning every content- or
-- stage-targeted row (which always has the *other* pair fully null) was
-- rejected, not just genuine self-references.
ALTER TABLE unlock_conditions
    DROP CONSTRAINT chk_unlock_conditions_no_self_content,
  DROP CONSTRAINT chk_unlock_conditions_no_self_stage;

ALTER TABLE unlock_conditions
    ADD CONSTRAINT chk_unlock_conditions_no_self_content
        CHECK ("contentId" IS NULL OR "requiredContentId" IS NULL OR "contentId" <> "requiredContentId"),
  ADD CONSTRAINT chk_unlock_conditions_no_self_stage
    CHECK ("stageId" IS NULL OR "requiredStageId" IS NULL OR "stageId" <> "requiredStageId");
