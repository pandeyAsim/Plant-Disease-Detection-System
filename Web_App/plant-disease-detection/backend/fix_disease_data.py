"""
One-time repair script for the `diseases` table.

Run AFTER applying migrations/fix_diseases_unique_constraint.sql:

    python fix_disease_data.py

Background
----------
Disease.disease_name used to have `unique=True` globally, but many diseases
share a name across plants (e.g. "healthy" applies to 11 plants, "Bacterial
spot" to 3). That meant only ONE row could ever exist per disease_name --
whichever plant happened to trigger it first via the /predict lazy-fallback
path -- and it would have junk placeholder content ("Not available.", etc.)
plus the WRONG plant_name attached to it for every other plant sharing that
disease name.

Existing `predictions.disease_id` rows may point at these junk rows by id,
so we can't just delete and reinsert (that would violate the foreign key
and orphan prediction history). Instead this script:

1. Finds any Disease row whose content still matches the old placeholder
   text and repairs it IN PLACE (same id, same reachable FK), correcting
   plant_name and all info fields using the matching entry in
   seed_diseases.DISEASES (matched by disease_name).
2. Calls seed() to insert any (plant_name, disease_name) combos that don't
   exist yet -- these were previously blocked by the old global unique
   constraint and never got their own row.

Safe to run multiple times.
"""

from app.database.session import SessionLocal
from app.models.disease import Disease
from seed_diseases import DISEASES, seed

OLD_PLACEHOLDER_DESCRIPTION = "Detailed information for this disease has not been added yet."
OLD_PLACEHOLDER_FIELD = "Not available."


def repair():
    db = SessionLocal()
    try:
        junk_rows = (
            db.query(Disease)
            .filter(
                (Disease.description == OLD_PLACEHOLDER_DESCRIPTION)
                | (Disease.symptoms == OLD_PLACEHOLDER_FIELD)
            )
            .all()
        )

        repaired = 0
        unmatched = []
        for row in junk_rows:
            match = next((d for d in DISEASES if d["disease_name"] == row.disease_name), None)
            if match is None:
                # No known seed entry for this disease_name (e.g. a class
                # your model predicts that isn't in DISEASES) -- leave it
                # alone rather than guessing.
                unmatched.append(row.disease_name)
                continue
            row.plant_name = match["plant_name"]
            row.description = match["description"]
            row.symptoms = match["symptoms"]
            row.causes = match["causes"]
            row.treatment = match["treatment"]
            row.prevention = match["prevention"]
            repaired += 1
        db.commit()

        print(f"Repaired {repaired} junk disease row(s) in place.")
        if unmatched:
            print(f"Left {len(unmatched)} unmatched row(s) untouched (no seed entry found): {unmatched}")

        # Now backfill every (plant_name, disease_name) combo that still
        # doesn't have its own row (these were previously blocked by the
        # old global-uniqueness bug).
        added = seed(db=db)
        print(f"Backfilled {added} missing disease row(s).")
    finally:
        db.close()


if __name__ == "__main__":
    repair()
