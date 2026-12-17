import argparse
import duckdb

RELEASE_PATH = "s3://overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/*"

# Bounding boxes: (min_lon, min_lat, max_lon, max_lat)
BBOXES = {
    "vadodara": (72.95, 22.10, 73.45, 22.55),
    "gujarat": (68.10, 20.10, 74.50, 24.75),
}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--area", choices=["vadodara", "gujarat"], default="vadodara")
    parser.add_argument("--min-confidence", type=float, default=0.5)
    parser.add_argument("--out", default=None)
    args = parser.parse_args()

    min_lon, min_lat, max_lon, max_lat = BBOXES[args.area]
    out_csv = args.out or f"overture_{args.area}_places.csv"
    sample_csv = f"overture_{args.area}_sample50.csv"

    con = duckdb.connect()
    con.execute("INSTALL spatial; LOAD spatial;")
    con.execute("INSTALL httpfs; LOAD httpfs;")
    con.execute("SET s3_region='us-west-2';")

    query = f"""
    WITH raw AS (
        SELECT
            id,
            names.primary AS name,
            taxonomy.primary AS type,
            ST_Y(geometry) AS lat,
            ST_X(geometry) AS lon,
            confidence,
            sources[1].dataset AS source,
            operating_status
        FROM read_parquet('{RELEASE_PATH}', filename=true, hive_partitioning=1)
        WHERE bbox.xmin <= {max_lon}
          AND bbox.xmax >= {min_lon}
          AND bbox.ymin <= {max_lat}
          AND bbox.ymax >= {min_lat}
          AND confidence >= {args.min_confidence}
          AND names.primary IS NOT NULL
          AND (operating_status IS NULL OR operating_status != 'permanently_closed')
    ),
    deduped AS (
        SELECT
            id, name, type, lat, lon, confidence, source,
            ROW_NUMBER() OVER (
                PARTITION BY LOWER(TRIM(name)), ROUND(lat, 4), ROUND(lon, 4)
                ORDER BY confidence DESC
            ) AS rn
        FROM raw
    )
    SELECT id, name, type, lat, lon, confidence, source
    FROM deduped
    WHERE rn = 1
    """

    con.execute(f"COPY ({query}) TO '{out_csv}' (HEADER, DELIMITER ',');")
    con.execute(f"""
        COPY (
            SELECT * FROM read_csv_auto('{out_csv}')
            USING SAMPLE 50 ROWS
        ) TO '{sample_csv}' (HEADER, DELIMITER ',');
    """)

    count = con.execute(f"SELECT COUNT(*) FROM read_csv_auto('{out_csv}')").fetchone()[0]
    print(f"Wrote {count} rows to {out_csv}")
    print(f"Wrote 50-row manual review sample to {sample_csv}")

if __name__ == "__main__":
    main()
