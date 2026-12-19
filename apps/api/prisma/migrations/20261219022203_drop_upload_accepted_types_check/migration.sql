-- an empty `acceptedTypes` now means "all file types accepted"
ALTER TABLE upload_sections
    DROP CONSTRAINT chk_upload_sections_accepted_types;
