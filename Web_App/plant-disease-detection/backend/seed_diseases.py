"""
Seed script for the `diseases` table.

Run directly:

    python seed_diseases.py

It populates one row per disease class the model can predict, matching
the class names in app/ml/class_labels.json. If you change your model's
classes, update this list to match.

This is idempotent: re-running it will skip diseases that already exist
(matched by the (plant_name, disease_name) pair -- NOT disease_name alone,
since names like "healthy" are shared across many plants), so it's safe to
run multiple times.

`seed()` is also imported and called automatically from app.main's startup
lifespan (only when the diseases table is empty), so this normally doesn't
need to be run by hand -- it's kept here for manual/CI use and as the single
source of truth for the seed data.
"""

from app.database.base import Base
from app.database.session import engine, SessionLocal
from app.models.disease import Disease
from app.models import user, prediction  # noqa: F401 (ensure all tables are registered)

DISEASES = [
    dict(plant_name="Apple", disease_name="Apple scab", description="A fungal disease caused by Venturia inaequalis affecting apple leaves and fruit.", symptoms="Olive-green to black velvety spots on leaves and fruit; leaves may curl and drop early.", causes="Fungal spores spread by wind and rain, thriving in cool, wet spring weather.", treatment="Apply fungicides (e.g. captan or myclobutanil) starting at bud break; remove infected leaves.", prevention="Rake and destroy fallen leaves in autumn; choose scab-resistant apple varieties; prune for airflow."),
    dict(plant_name="Apple", disease_name="Black rot", description="A fungal disease caused by Botryosphaeria obtusa affecting apple fruit, leaves, and bark.", symptoms="Purple leaf spots, brown 'frogeye' fruit rot, and sunken bark cankers.", causes="Fungus overwinters in dead wood and mummified fruit, spreading during wet weather.", treatment="Remove and destroy infected fruit, cankers, and dead wood; apply fungicide sprays.", prevention="Prune out dead or diseased wood annually; maintain good orchard sanitation."),
    dict(plant_name="Apple", disease_name="Cedar apple rust", description="A fungal disease requiring both apple and cedar/juniper trees to complete its life cycle.", symptoms="Bright orange-yellow spots on leaves, sometimes with raised structures on fruit.", causes="Spores travel between nearby cedar/juniper trees and apple trees.", treatment="Apply fungicide sprays in early spring; remove nearby galls on cedar trees if possible.", prevention="Avoid planting apple trees near cedar/juniper species; choose resistant apple varieties."),
    dict(plant_name="Apple", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Blueberry", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Maintain acidic, well-drained soil and consistent watering."),
    dict(plant_name="Cherry (including sour)", disease_name="Powdery mildew", description="A fungal disease caused by Podosphaera clandestina affecting cherry leaves and shoots.", symptoms="White powdery patches on leaf surfaces; leaves may curl or become distorted.", causes="Fungal spores favored by warm days, cool nights, and high humidity.", treatment="Apply sulfur-based or systemic fungicides; prune affected shoots.", prevention="Improve air circulation through pruning; avoid excess nitrogen fertilization."),
    dict(plant_name="Cherry (including sour)", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Corn (maize)", disease_name="Cercospora leaf spot Gray leaf spot", description="A fungal disease caused by Cercospora zeae-maydis affecting corn leaves.", symptoms="Small tan to gray rectangular lesions that run parallel to leaf veins.", causes="Fungus favors warm, humid conditions and survives in crop residue.", treatment="Apply foliar fungicides when lesions first appear; rotate crops.", prevention="Practice crop rotation and residue management; plant resistant hybrids."),
    dict(plant_name="Corn (maize)", disease_name="Common rust", description="A fungal disease caused by Puccinia sorghi affecting corn leaves.", symptoms="Small, reddish-brown, powdery pustules scattered on both leaf surfaces.", causes="Windborne fungal spores; favored by cool, moist weather.", treatment="Apply fungicide if infection is severe and occurs early in the season.", prevention="Plant rust-resistant hybrids; monitor fields regularly during humid periods."),
    dict(plant_name="Corn (maize)", disease_name="Northern Leaf Blight", description="A fungal disease caused by Exserohilum turcicum affecting corn leaves.", symptoms="Long, elliptical, grayish-green to tan lesions on leaves.", causes="Fungus survives in crop residue and spreads via wind and rain splash.", treatment="Apply foliar fungicides; remove infected residue after harvest.", prevention="Rotate crops, till residue, and plant resistant hybrids."),
    dict(plant_name="Corn (maize)", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Grape", disease_name="Black rot", description="A fungal disease caused by Guignardia bidwellii affecting grape leaves and fruit.", symptoms="Small brown circular leaf spots and shriveled, mummified black berries.", causes="Fungus overwinters in mummified fruit and canes, spreading in warm, wet weather.", treatment="Apply fungicide sprays from bud break through veraison; remove mummified fruit.", prevention="Prune for airflow; remove and destroy infected plant debris."),
    dict(plant_name="Grape", disease_name="Esca (Black Measles)", description="A fungal trunk disease complex affecting grapevines.", symptoms="Tiger-stripe leaf discoloration and dark spotting on berries; vine dieback in severe cases.", causes="Multiple wood-rotting fungi entering through pruning wounds.", treatment="No full cure; remove and destroy severely infected vines; protect pruning wounds.", prevention="Use clean pruning tools; avoid pruning during wet weather; apply wound protectants."),
    dict(plant_name="Grape", disease_name="Leaf blight (Isariopsis Leaf Spot)", description="A fungal disease caused by Pseudocercospora vitis affecting grape leaves.", symptoms="Irregular dark brown to reddish-brown spots on leaves, often merging into larger blighted areas.", causes="Fungus favored by warm, humid conditions and dense canopy.", treatment="Apply fungicide sprays; remove heavily infected leaves.", prevention="Improve canopy airflow through pruning; avoid overhead irrigation."),
    dict(plant_name="Grape", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Orange", disease_name="Haunglongbing (Citrus greening)", description="A serious bacterial disease spread by the Asian citrus psyllid insect.", symptoms="Blotchy mottled yellowing of leaves, misshapen bitter fruit, and twig dieback.", causes="Bacterium (Candidatus Liberibacter) transmitted by psyllid feeding.", treatment="No cure; remove and destroy infected trees to slow spread; control psyllid populations.", prevention="Control psyllid insects with approved treatments; use certified disease-free nursery stock."),
    dict(plant_name="Peach", disease_name="Bacterial spot", description="A bacterial disease caused by Xanthomonas campestris affecting peach leaves and fruit.", symptoms="Small water-soaked spots on leaves that turn brown and may fall out, leaving a 'shot-hole' look; fruit lesions.", causes="Bacteria spread by wind-driven rain and favored by warm, wet weather.", treatment="Apply copper-based bactericide sprays; avoid overhead irrigation.", prevention="Plant resistant varieties; avoid working in wet orchards to limit spread."),
    dict(plant_name="Peach", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Pepper, bell", disease_name="Bacterial spot", description="A bacterial disease caused by Xanthomonas species affecting pepper leaves and fruit.", symptoms="Small, dark, water-soaked spots on leaves that may merge; fruit develops raised scabby lesions.", causes="Bacteria spread via splashing water, contaminated seed, and tools.", treatment="Apply copper-based bactericides; remove severely infected plants.", prevention="Use certified disease-free seed; rotate crops; avoid overhead watering."),
    dict(plant_name="Pepper, bell", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Potato", disease_name="Early blight", description="A fungal disease caused by Alternaria solani affecting potato leaves.", symptoms="Dark brown spots with concentric rings, forming a 'target' pattern; lower leaves affected first.", causes="Fungus favored by warm temperatures and alternating wet/dry conditions.", treatment="Apply fungicide sprays; remove and destroy infected foliage.", prevention="Rotate crops; ensure balanced fertilization; avoid overhead irrigation."),
    dict(plant_name="Potato", disease_name="Late blight", description="A fungal-like disease caused by Phytophthora infestans, historically responsible for the Irish Potato Famine.", symptoms="Large, dark, water-soaked lesions on leaves with white fungal growth on undersides in humid conditions.", causes="Pathogen spreads rapidly in cool, wet weather via wind and rain.", treatment="Apply protective fungicides promptly; remove and destroy infected plants immediately.", prevention="Plant certified disease-free seed potatoes; avoid overhead irrigation; monitor closely during wet seasons."),
    dict(plant_name="Potato", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Raspberry", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Soybean", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Squash", disease_name="Powdery mildew", description="A common fungal disease affecting squash and other cucurbits.", symptoms="White powdery spots on leaves and stems that spread to cover the whole leaf surface.", causes="Fungus favored by high humidity, moderate temperatures, and poor air circulation.", treatment="Apply sulfur or potassium bicarbonate-based fungicides; remove heavily infected leaves.", prevention="Space plants for good airflow; water at the base rather than overhead."),
    dict(plant_name="Strawberry", disease_name="Leaf scorch", description="A fungal disease caused by Diplocarpon earlianum affecting strawberry leaves.", symptoms="Small purple spots that enlarge and merge, giving leaves a scorched appearance.", causes="Fungus spreads via water splash and is favored by wet, humid weather.", treatment="Apply fungicide sprays; remove infected leaves after harvest.", prevention="Use resistant varieties; avoid overhead irrigation; ensure good plant spacing."),
    dict(plant_name="Strawberry", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
    dict(plant_name="Tomato", disease_name="Bacterial spot", description="A bacterial disease caused by Xanthomonas species affecting tomato leaves and fruit.", symptoms="Small, dark, greasy-looking spots on leaves and fruit that may have a yellow halo.", causes="Bacteria spread by splashing water, contaminated tools, and infected seed.", treatment="Apply copper-based bactericides; remove severely infected plants.", prevention="Use disease-free seed and transplants; avoid working with wet plants."),
    dict(plant_name="Tomato", disease_name="Early blight", description="A fungal disease caused by Alternaria solani affecting tomato leaves, stems, and fruit.", symptoms="Brown spots with concentric rings forming a target pattern, usually starting on older leaves.", causes="Fungus favored by warm temperatures and periods of high humidity.", treatment="Apply fungicide sprays; remove and destroy infected lower leaves.", prevention="Rotate crops; mulch to reduce soil splash; stake plants for airflow."),
    dict(plant_name="Tomato", disease_name="Late blight", description="A fast-spreading disease caused by Phytophthora infestans affecting tomato leaves, stems, and fruit.", symptoms="Large, irregular, water-soaked greenish-black lesions; white mold may appear in humid conditions.", causes="Pathogen spreads rapidly in cool, wet weather.", treatment="Apply protective fungicides at first sign; remove and destroy infected plants immediately.", prevention="Avoid overhead watering; ensure good spacing and airflow; monitor during wet seasons."),
    dict(plant_name="Tomato", disease_name="Leaf Mold", description="A fungal disease caused by Passalora fulva, common in humid greenhouse conditions.", symptoms="Pale yellow spots on upper leaf surfaces with olive-green to grayish mold on the undersides.", causes="Fungus favored by high humidity and poor ventilation.", treatment="Apply fungicide sprays; improve ventilation to reduce humidity.", prevention="Increase air circulation; avoid wetting foliage when watering; use resistant varieties."),
    dict(plant_name="Tomato", disease_name="Septoria leaf spot", description="A fungal disease caused by Septoria lycopersici affecting tomato leaves.", symptoms="Numerous small, circular spots with dark borders and grayish centers, mainly on lower leaves.", causes="Fungus spreads via water splash and survives in plant debris.", treatment="Apply fungicide sprays; remove and destroy infected lower leaves.", prevention="Rotate crops; mulch soil; avoid overhead irrigation."),
    dict(plant_name="Tomato", disease_name="Spider mites Two-spotted spider mite", description="A pest infestation caused by Tetranychus urticae, not a disease, but a common cause of leaf damage.", symptoms="Fine yellow stippling on leaves, fine webbing, and eventual leaf bronzing or drop.", causes="Mites thrive in hot, dry conditions and reproduce rapidly.", treatment="Apply miticides or insecticidal soap; increase humidity around plants.", prevention="Regularly inspect plants; avoid drought stress; introduce natural predators like ladybugs."),
    dict(plant_name="Tomato", disease_name="Target Spot", description="A fungal disease caused by Corynespora cassiicola affecting tomato leaves, stems, and fruit.", symptoms="Brown lesions with concentric target-like rings on leaves and sunken spots on fruit.", causes="Fungus favored by warm, humid conditions and dense plant canopy.", treatment="Apply fungicide sprays; remove infected plant material.", prevention="Improve airflow through pruning and spacing; avoid overhead irrigation."),
    dict(plant_name="Tomato", disease_name="Tomato Yellow Leaf Curl Virus", description="A viral disease transmitted by whiteflies, causing significant yield loss.", symptoms="Upward curling and yellowing of leaves, stunted growth, and reduced fruit set.", causes="Virus transmitted by whitefly feeding; no cure once infected.", treatment="Remove and destroy infected plants; control whitefly populations to limit spread.", prevention="Use virus-resistant varieties; use insect netting or reflective mulch to deter whiteflies."),
    dict(plant_name="Tomato", disease_name="Tomato mosaic virus", description="A viral disease affecting tomato plants, spread mechanically and through seed.", symptoms="Mottled light and dark green mosaic pattern on leaves, leaf curling, and stunted growth.", causes="Virus spread by contaminated hands, tools, and infected seed.", treatment="No cure; remove and destroy infected plants to prevent spread.", prevention="Use certified virus-free seed; disinfect tools; wash hands before handling plants."),
    dict(plant_name="Tomato", disease_name="healthy", description="The leaf shows no visible signs of disease.", symptoms="None; leaf tissue is uniformly green with no lesions or discoloration.", causes="Not applicable.", treatment="No treatment necessary.", prevention="Continue regular watering, fertilization, and pest monitoring."),
]


def seed(db=None):
    """
    Insert any DISEASES entries not already present, matched on the
    (plant_name, disease_name) pair. Safe to call repeatedly.

    Accepts an optional existing session (used by app.main's startup
    lifespan); opens and closes its own session otherwise.
    """
    Base.metadata.create_all(bind=engine)

    owns_session = db is None
    if owns_session:
        db = SessionLocal()
    try:
        added = 0
        for entry in DISEASES:
            exists = (
                db.query(Disease)
                .filter(
                    Disease.plant_name == entry["plant_name"],
                    Disease.disease_name == entry["disease_name"],
                )
                .first()
            )
            if exists:
                continue
            db.add(Disease(**entry))
            added += 1
        db.commit()
        print(f"Seed complete. Added {added} new disease record(s) (skipped {len(DISEASES) - added} already present).")
        return added
    finally:
        if owns_session:
            db.close()


if __name__ == "__main__":
    seed()
