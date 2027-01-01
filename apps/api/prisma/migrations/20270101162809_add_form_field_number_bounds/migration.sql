-- AlterTable
ALTER TABLE "form_fields" ADD COLUMN     "numberMax" INTEGER,
ADD COLUMN     "numberMin" INTEGER;

-- Backfill existing "number" fields created before bounds were mandatory
UPDATE form_fields SET "numberMin" = 0, "numberMax" = 100
WHERE type = 'number' AND ("numberMin" IS NULL OR "numberMax" IS NULL);

-- CheckConstraint
ALTER TABLE form_fields
    ADD CONSTRAINT chk_form_fields_number_bounds
        CHECK (type <> 'number'
            OR ("numberMin" IS NOT NULL AND "numberMax" IS NOT NULL
                AND "numberMin" < "numberMax")),
  -- autres types : aucun champ de nombre
  ADD CONSTRAINT chk_form_fields_number_only_for_number
    CHECK (type = 'number'
           OR num_nonnulls("numberMin", "numberMax") = 0);
