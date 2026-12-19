# Module 3 • Sunday morning teaching guide

Open the Day 2 deck and the Chapter 5 and 6 folders under `week3/day2/`. Use the Week 3 Python environment. Run one demo at a time. The arrow keys advance slides and N opens notes.

## 9:00 AM to 10:15 AM • From a fitted line to a fitted pipeline

- **9:00–9:04** Show the day’s schedule, then spend one minute distinguishing the learned rate and intercept from the new order’s distance.
- **9:04–9:17** Reopen Day 1’s Student Score Predictor. Point to the split above the median calculation. Have students predict which values change when the imputer sees a blank and a recorded value, then run the example.
- **9:17–9:22** Invite a city coding suggestion before showing the trial weight. Preserve the distinction between invented codes and fitted coefficients.
- **9:22–9:30** Ask for the closest match to shopper A on each measure separately. Switch spending units. With no browser, write the totals 5,001 versus 1,020 and then 6 versus 21. Ask what changed about the purchases. Use Demo 2 for both scalers.
- **9:30–9:35** Follow the two preparation paths in `02_pipeline_and_tuning.py`. A missing city uses the training mode. An unseen city gets zero flags.
- **9:35–9:45** Give pairs five minutes to trace row 10. Inspect the model inside Demo 1 using the imports and LOANS table in that file. The whole-table fit illustrates the coefficients only. Refit inside each fold to evaluate.
- **9:45–9:55** Rotate the held-out group. Ask which rows set the median before running the search. If the tree scores 0.90, check for an old copy where the missing city became a fourth category.
- **9:55–10:15** Protect Lab 5. If time is tight, move the optional weight inspection to independent review.

## 10:30 AM to 11:25 AM • K-Means

- **10:30–10:40** Remove the answer column. Ask pairs to move the centres for 1, 3, 8 and 10 orders on a number line.
- **10:40–10:55** Run the first two demos in `01_kmeans_basics.py`. The shopper comparison used sums of absolute gaps. K-Means uses squared straight-line distances. Scaling can change distances even when membership stays fixed.
- **10:55–11:05** Toggle k from 2 to 5. The chart replays the seeded outputs on standardized features in original units. If the interaction is unavailable, compare the inertia and silhouette table. Run Demo 3 to describe each group.
- **11:05–11:25** Protect Lab 6. Ask for the evidence behind a proposed group name before transitioning to inference and responsible ML.
