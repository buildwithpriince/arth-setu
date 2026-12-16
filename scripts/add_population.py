"""Adds "people within 5 km and 10 km" to the village list. Run once, not part of the app.

How to run (Google Colab is easiest):
  pip install rasterio
  python add_population.py villages_vadodara.csv <downloaded>.tif 2026

The .tif is WorldPop's 1 km map of India. Each square holds an estimated number of people.
For each village we add up the squares whose centre is inside the circle.
"""
import csv
import sys

import numpy as np
import rasterio
from rasterio.windows import from_bounds

EARTH_RADIUS_KM = 6371
EDGE = 0.15  # degrees of extra map around the villages, a bit more than 10 km


def distances_km(lat, lon, lats, lons):
    """Haversine distance from one point to many points."""
    lat1, lat2 = np.radians(lat), np.radians(lats)
    half_lat = (lat2 - lat1) / 2
    half_lon = np.radians(lons - lon) / 2
    a = np.sin(half_lat) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin(half_lon) ** 2
    return 2 * EARTH_RADIUS_KM * np.arcsin(np.sqrt(a))


def load_squares(tif_path, villages):
    """Reads only our part of the map. Returns centre lat, centre lon and people per square."""
    lats = [float(v["lat"]) for v in villages]
    lons = [float(v["lon"]) for v in villages]
    with rasterio.open(tif_path) as tif:
        window = from_bounds(min(lons) - EDGE, min(lats) - EDGE,
                             max(lons) + EDGE, max(lats) + EDGE, tif.transform)
        window = window.round_offsets().round_lengths()
        people = tif.read(1, window=window, masked=True).filled(0)
        transform = tif.window_transform(window)
    people = np.where(people > 0, people, 0)
    rows, cols = np.nonzero(people)
    square_lons = transform.c + (cols + 0.5) * transform.a
    square_lats = transform.f + (rows + 0.5) * transform.e
    return square_lats, square_lons, people[rows, cols]


def main(csv_path, tif_path, year):
    with open(csv_path, encoding="utf-8") as f:
        villages = list(csv.DictReader(f))
    square_lats, square_lons, people = load_squares(tif_path, villages)
    if len(people) == 0:
        sys.exit("No people found. Is this the India file?")

    for v in villages:
        d = distances_km(float(v["lat"]), float(v["lon"]), square_lats, square_lons)
        for km in (5, 10):
            v[f"people_{km}km"] = round(float(people[d <= km].sum()))
        v["people_year"] = year

    with open("villages.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=villages[0].keys())
        writer.writeheader()
        writer.writerows(villages)
    print(f"Wrote villages.csv with {len(villages)} villages")
    for v in villages:
        if v["name"] in ("Por", "Itola", "Vaghodia (CT)"):
            print(v["name"], v["people_5km"], v["people_10km"])


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
