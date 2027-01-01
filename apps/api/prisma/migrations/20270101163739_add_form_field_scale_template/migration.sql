-- CreateEnum
CREATE TYPE "FormFieldScaleTemplate" AS ENUM ('satisfaction', 'numeric', 'evaluation', 'alphabetic');

-- AlterTable
ALTER TABLE "form_fields" ADD COLUMN     "scaleTemplate" "FormFieldScaleTemplate";

-- CheckConstraint
ALTER TABLE form_fields
  ADD CONSTRAINT chk_form_fields_scale_template_only_for_scale
    CHECK (type = 'scale' OR "scaleTemplate" IS NULL);
