# Saturday instructor guide

Start with AI features students already use, map AI / Classical ML / Deep Learning / LLMs, and pose the 4B parameter question as an open hook. Then switch to one QuickBite pizza shop: compare a written fee rule against completed orders, recover both numbers (2 min/km and 10 min) from data, define **parameter** inside the pizza example, graph and train the two-parameter line, and finally scale back up to explain 4B parameters.

## Before class

Run `bun run build:all` in the slides repository. Open `dist/module-03-day-1/index.html`. Press O for chapters and repository links. Before class, make sure students have the [lab folder](lab) from the slides repository. The browser examples work offline with local font fallbacks. The repository links require internet access.

For the notebook, use a Jupyter kernel with pandas and scikit-learn. Reference results were checked with pandas 2.3.3 and scikit-learn 1.10.0. Use `python generate.py` from this directory to regenerate the CSVs with seed 42. Rebuild the deck after changing any files. If the split, data or model changes, rerun the notebook and update the displayed examples and validation probabilities in interactions.ts together.

Press N for teaching notes, T for the theme, A for the full course outline and O for the chapter menu. When a slider has focus, the arrow keys adjust it. Press Esc to return to slide navigation. Notes are visible on the presentation screen when open.

## Pacing and checkpoints

| Time | Teaching move | Protected student time |
| --- | --- | --- |
| 9:00 AM–9:05 AM | Introduce Module 3, the five classes and both timetables. | Weekend overview |
| 9:05 AM–9:30 AM | Familiar AI → AI/ML/DL/LLM map → 4B hook → pizza pricing rule vs completed orders → recover 2 and 10 → define parameter. | Predict a 4 km delivery |
| 9:30 AM–10:00 AM | Graph the two parameters (w and b), tune sliders, connect to 4B LLM, then run fit and predict in Python. | 9:50 AM–10:00 AM fit and predict |
| 10:00 AM–11:00 AM | Break the perfect line, freeze the checkout clock and build a baseline. | 10:50 AM–11:00 AM split and score |
| 11:00 AM–11:15 AM | Morning break | |
| 11:15 AM–11:45 AM | Leakage Detective | 30 minutes |
| 11:45 AM–1:00 PM | Transfer the line to cars. Compare the four scores on three sales. | 12:40 PM–1:00 PM CarPrice |
| 1:00 PM–2:00 PM | Lunch and prayer break | |
| 2:00 PM–3:00 PM | Move from minutes to late warnings. Read the matrix by row and by column. | 2:40 PM–3:00 PM DeliveryCheck |
| 3:00 PM–3:15 PM | Afternoon break | |
| 3:15 PM–4:25 PM | Trace a tree, vary depth, average tree probabilities and compare models. | 4:05 PM–4:25 PM DecisionLab |
| 4:25 PM–5:00 PM | Review the notebook in pairs, then work alone. Debrief at 4:55 PM. | 20 minutes review and 10 minutes independent work |

Keep both 15-minute breaks and the lunch hour. The 390 instructional minutes include 140 minutes of practice. If time is tight, leave the notation reference, gradient descent illustration and metric code for independent review. Protect the model fit, matrix walkthrough and blank-file challenge.

## Answer checks and offline alternatives

- With no projector, draw the three clean points (1, 12), (3, 16), (5, 20). The fitted weight is 2 min/km and the bias is 10 min. Add (3, 19) and (5, 18). The original rule now has MSE 2.60. The fitted rule has MSE about 2.21 and predicts 17.96 minutes at 4 km.
- Leakage Detective rejects actual prep, the late flag and the target from the inputs. The ID is a record key. The median baseline gives MAE 5.37 minutes. A line on the five safe features scores about 3.67 minutes.
- CarPrice validation MAE in lakh goes from 5.89 for the median to 3.52 for the two-feature line and 2.03 after adding engine size. Ask which individual miss still concerns the student.
- DeliveryCheck counts in TN, FP, FN, TP order are 51, 2, 4, 3 at 0.50 and 51, 2, 1, 6 at 0.35. Draw both tables on paper. With seven positive examples a single catch changes recall substantially.
- DecisionLab training and validation F1 pairs are 0 and 0 at depth one, 0.65 and 0.46 at depth three, and 1 and 0.42 without a depth cap. The default logistic model leads this comparison at 0.50 validation F1. The threshold experiment is a separate policy comparison.
- Exit check requires a submission-time question, pages and queue size, exclusion of elapsed seconds, a shared split, a baseline, two candidate scores in minutes and one inspected error. Keep the test rows sealed.
