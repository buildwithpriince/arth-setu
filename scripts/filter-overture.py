import argparse
import duckdb

CATEGORY_MAP = {
    # --- Businesses ---
    "retail": [
        "shopping", "grocery_store", "bakery", "food_and_beverage_store",
        "indian_grocery_store", "department_store", "convenience_store",
        "ethical_grocery_store", "organic_grocery_store", "supermarket",
        "general_store",
    ],
    "dairy": [
        "dairy_farm", "dairy_store", "ice_cream_shop",
    ],
    "textiles": [
        "clothing_store", "womens_clothing_store", "mens_clothing_store",
        "shoe_store", "fashion_and_apparel_store", "childrens_clothing_store",
        "fashion_boutique", "fabric_store", "textile_manufacturer",
        "designer_clothing", "tailor", "textile_mill",
    ],
    "mill": [
        "agricultural_service", "farm", "farm_equipment_and_supply",
        "agricultural_cooperative", "grain_production", "farming_service",
        "mill", "urban_farm", "flour_mill", "oil_mill", "rice_mill",
    ],
    "repair": [
        "mobile_phone_store", "electronics_store", "automotive_repair",
        "hardware_store", "it_service_and_computer_repair", "motorcycle_repair",
        "tire_shop", "tire_dealer_and_repair", "appliance_repair_service",
        "computer_hardware_company", "electronics_repair_shop", "bicycle_repair_shop",
    ],
    # --- Demand Anchors ---
    "anchor_school": [
        "school", "college_university", "preschool", "elementary_school",
        "high_school", "specialty_school", "vocational_and_technical_school",
        "day_care_preschool", "private_school", "language_school",
        "music_school", "middle_school",
    ],
    "anchor_health": [
        "hospital", "pharmacy", "dental_clinic", "health_care",
        "doctors_office", "home_health_care", "medical_supply_store",
        "medical_service_organization", "vision_or_eye_care_clinic",
        "pediatric_clinic",
    ],
    "anchor_market": [
        "shopping_mall", "farmers_market", "night_market", "market", "flea_market",
    ],
}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--in-csv", default="overture_vadodara_places.csv")
    parser.add_argument("--out-csv", default="overture_vadodara_filtered.csv")
    args = parser.parse_args()

    cases = []
    allowed = []
    for cat, types in CATEGORY_MAP.items():
        quoted = ", ".join(f"'{t}'" for t in types)
        cases.append(f"WHEN type IN ({quoted}) THEN '{cat}'")
        allowed.extend(f"'{t}'" for t in types)

    case_sql = "CASE " + " ".join(cases) + " END"
    in_sql = ", ".join(allowed)

    con = duckdb.connect()
    con.execute(f"""
        COPY (
            SELECT
                id,
                name,
                type,
                {case_sql} AS category,
                lat,
                lon,
                confidence,
                source
            FROM read_csv_auto('{args.in_csv}')
            WHERE type IN ({in_sql})
        ) TO '{args.out_csv}' (HEADER, DELIMITER ',');
    """)

    rows = con.execute(f"""
        SELECT category, COUNT(*) AS cnt
        FROM read_csv_auto('{args.out_csv}')
        GROUP BY 1 ORDER BY 2 DESC
    """).fetchall()

    total = sum(r[1] for r in rows)
    print(f"=== FILTERED TOTAL: {total} rows -> {args.out_csv} ===")
    for cat, cnt in rows:
        print(f"  {cnt:>6}  {cat}")

if __name__ == "__main__":
    main()
