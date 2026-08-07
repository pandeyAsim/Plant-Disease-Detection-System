-- Fixes the diseases table's uniqueness constraint.
--
-- BEFORE: disease_name was globally unique (unique=True, index=True on the
--         column), but disease names like "healthy" or "Bacterial spot"
--         are legitimately shared across multiple plants. That constraint
--         made it impossible to store more than one plant's version of a
--         shared disease name, and caused the seed script's bulk insert to
--         fail with a unique_violation (rolling back the entire seed).
--
-- AFTER:  disease_name is a plain (non-unique) index for fast lookup, and
--         the real uniqueness rule is on the (plant_name, disease_name)
--         pair, matching the corrected SQLAlchemy model
--         (app/models/disease.py).
--
-- Run this once against your existing database, then run
-- `python fix_disease_data.py` to repair/backfill the data itself.

BEGIN;

-- 1. Drop whatever form the old unique constraint took. SQLAlchemy's
--    Column(unique=True, index=True) is typically emitted as a unique
--    index on Postgres, but cover the constraint form too in case your
--    DB has it that way instead. Both are no-ops if not present.
DROP INDEX IF EXISTS ix_diseases_disease_name;
ALTER TABLE diseases DROP CONSTRAINT IF EXISTS diseases_disease_name_key;

-- 2. Recreate disease_name as a plain lookup index (no uniqueness).
CREATE INDEX IF NOT EXISTS ix_diseases_disease_name ON diseases (disease_name);

-- 3. plant_name is now also queried directly (see app/routers/predict.py),
--    so index it too.
CREATE INDEX IF NOT EXISTS ix_diseases_plant_name ON diseases (plant_name);

-- 4. Add the real constraint: unique per (plant_name, disease_name) pair.
ALTER TABLE diseases
  ADD CONSTRAINT uq_diseases_plant_disease_name UNIQUE (plant_name, disease_name);

COMMIT;
