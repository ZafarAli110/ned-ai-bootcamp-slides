"""Recreate Saturday's fictional practice orders, cars and exit task."""
from pathlib import Path
from random import Random
import csv

rng = Random(42)
folder = Path(__file__).with_name("lab")


def save(name, columns, rows):
    with (folder / name).open("w", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(columns.split())
        writer.writerows(rows)


orders = []
for number in range(1, 301):
    distance = round(rng.uniform(1, 8), 1)
    items = rng.randint(1, 6)
    rain = int(rng.random() < 0.2)
    peak = int(rng.random() < 0.35)
    estimate = 6 + items + rng.randint(0, 3)
    actual = max(3, round(estimate + rng.gauss(0, 2)))
    minutes = max(actual + 1, round(actual + 2 * distance + 6 * rain + 5 * peak + rng.gauss(0, 4)))
    orders.append([number, distance, items, estimate, rain, peak, actual, minutes, int(minutes > 30)])
save("delivery_late.csv", "order_id distance_km item_count estimated_prep_mins is_rainy is_peak_hour actual_prep_mins delivery_mins is_late", orders)

cars = []
for _ in range(150):
    year = rng.randint(2010, 2025)
    km = rng.randrange(5000, 150000, 100)
    engine = rng.choice([800, 1000, 1300, 1600, 1800])
    price = 15 + (year - 2010) * 1.2 - km / 14000 + engine / 100 + rng.gauss(0, 3)
    cars.append([year, km, engine, round(price, 2)])
save("cars.csv", "year km_driven engine_cc price_lakh", cars)

jobs = []
for job in range(1, 101):
    pages = rng.randint(5, 200)
    queue = rng.randint(0, 10)
    minutes = round(2 + pages / 10 + queue * 2 + rng.uniform(-2, 2))
    jobs.append([job, pages, queue, minutes * 60, minutes])
save("print_jobs.csv", "job_id pages jobs_ahead elapsed_seconds wait_mins", jobs)
