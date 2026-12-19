import type { Slide } from "../src/types.ts";

export const chapterFive: Slide[] = [];
let topic = "Yesterday’s model";
function page(id:string, title:string, question:string, panelHtml:string, conclusion:string, notes:string) {
  chapterFive.push({ id, part:"class-3a", layout:"workshop", title, question, panelHtml, conclusion, notes,
    eyebrow:"Module 03  /  Day 02   •   " + topic });
}
const table = (...rows:string[]) => "<table>" + rows.map((row,i) => {
  const tag = i ? "td" : "th";
  return "<tr>" + row.split("|").map(cell => `<${tag}>${cell}</${tag}>`).join("") + "</tr>";
}).join("") + "</table>";
const flow = (...pairs:string[][]) => '<div class="flow">' + pairs.map(([label,text]) =>
  `<div><b>${label}</b>${text}</div>`).join("") + "</div>";
const math = (expression:string, detail:string) => `<div class="formula">${expression}<small>${detail}</small></div>`;
const code = (source:string, result:string) =>
  `<pre>${source.replaceAll("&","&amp;").replaceAll("<","&lt;")}</pre><div class="result"><b>WHAT TO CHECK</b>${result}</div>`;

page("fit-bridge","What did yesterday’s model learn?",
  "For a 4 km pizza delivery, the model predicted 2 × 4 + 10 = 18 minutes. Only the distance came from the new order.",
  table("Learned parameter|What it does|Where Python stores it",
    "Weight (coefficient)|Adds 2 minutes per kilometre|model.coef_[0]",
    "Bias (intercept)|Adds 10 minutes to every wait|model.intercept_"),
  "A **parameter** is a value the model learns during fitting. This line has one weight and two parameters. What else needs to be learned before we can predict?",
  "9:03 AM. Keep this to one minute. If asked, 12 to 16 minutes over 1 to 3 km gives 2 min/km. Subtract 2 from 12 for the intercept. Open the Chapter 5 folder.");

topic = "From cleaning to prediction";
page("clean-again","Didn’t we clean our data yesterday?",
  "Yes. In ETL we extract, transform and load data. Our Student Score Predictor already did two kinds of preparation.",
  table("Yesterday’s input|What we did|Where the rule came from",
    "Attendance “90%”|Removed % and read 90|We chose a format",
    "Attendance 150%|Rejected an impossible value|We set a valid range",
    "Missing study hours|Filled with the training median|We learned a value from rows"),
  "A format rule works on one row. A median depends on the rows you use. What should happen when tomorrow’s first student leaves study hours blank?",
  "9:04 AM. Recall clean_student_data and train_and_compare. An ETL job can perform both kinds of preparation if it respects the training boundary.");

page("missing-hours","How did we fill a missing study time?",
  "Suppose the training students studied 2, 5 and 8 hours. The middle value, or median, is 5. We used that estimate wherever study time was missing.",
  code(`# Learn from training rows only
medians = X_train.median()

# Apply the same rule to both tables
X_train = X_train.fillna(medians)
X_test = X_test.fillna(medians)`,
    "Study hours\n[blank, 9] → [5, 9]"),
  "**Imputation** fills in missing values. When a new student arrives, we need the same training median. How can we keep it with the model?",
  "Recall the Student Score Predictor. Pandas already stores a median for each column. The next step is to package that rule for reuse.");

page("prep-bridge","What does a transformer learn?",
  "A scikit-learn **transformer** prepares inputs. For example, a median imputer learns a value to use whenever a field is blank.",
  math("Yesterday, our model learned how to predict.<br>Today, our transformer learns how to prepare data.",
    "The imputer fills in study hours. The model predicts the exam score."),
  "Both use `fit` to learn. Then `transform` returns prepared inputs and `predict` returns an estimate.",
  "Keep the distinction between a preprocessing object and the deep learning Transformer architecture in reserve if students ask.");

page("imputer-code","Fit once, then reuse the same object",
  "SimpleImputer packages the median calculation and the filling rule. Each inner list is one student with one feature.",
  code(`from sklearn.impute import SimpleImputer
from math import nan  # missing number
fill = SimpleImputer(strategy="median")
fill.fit([[2], [5], [8]])
print(fill.statistics_)
print(fill.transform([[nan], [9]]))`,
  "Stored median  [5.]\n\nPrepared rows\n[[5.]\n [9.]]"),
  "`fit_transform` combines learning and applying on training rows. On validation, test and new rows, call only `transform` with the fitted object.",
  "Ask why 9 survived. In the employee demo, the same operation learns age 31 and salary PKR 140,000 on the example table.");

topic = "Making categories usable";
page("impute-encode","Clean data can still stop a model",
  "Consider a fictional employee record with a valid age, monthly salary and city. We want a linear score that uses all three inputs.",
  math("w₁ × 25 + w₂ × 80,000 + w₃ × Karachi + b","Age 25 years · Monthly salary PKR 80,000 · City Karachi<br>What would it mean to multiply Karachi by a number?"),
  "The city is spelled correctly. Scikit-learn’s logistic regression needs numbers to calculate its score, even before it can learn the weights.",
  "9:17 AM. These symbols are places for weights. No model has been fitted to this example. Ask students to propose a numeric representation.");

page("city-codes","Would numbering the cities work?",
  "Try an invented code for each city. Keep age and salary fixed. Use 0.3 as a trial weight so we can see the effect of the codes.",
  table("City|Assigned code|Contribution to the score",
    "Karachi|1|0.3 × 1 = 0.3","Lahore|2|0.3 × 2 = 0.6","Islamabad|3|0.3 × 3 = 0.9"),
  "One weight forces equal steps between the cities. Why should Lahore always fall exactly halfway between Karachi and Islamabad?",
  "Stress that 0.3 is a thought experiment. Any weight still forces equal gaps, including zero. Ask how to represent membership instead.");

page("city-flags","Ask a yes-or-no question for each city",
  "A category is a named group, like a city. Give each city its own column. Enter 1 for yes and 0 for no.",
  table("Original city|Islamabad?|Karachi?|Lahore?","Karachi|0|1|0","Lahore|0|0|1","Islamabad|1|0|0"),
  "This is **one-hot encoding**. The model can now learn a weight for each column. A Karachi row uses the Karachi weight because the other two multiply by zero.",
  "Ask the class to read across the first row. The headings follow the actual encoder order.");
page("city-python","Which column means Karachi?",
  "OneHotEncoder learns the category names during fit. Print the column order before interpreting a row.",
  code(`from sklearn.preprocessing import OneHotEncoder
cities = [["Karachi"], ["Lahore"], ["Islamabad"]]
enc = OneHotEncoder(handle_unknown="ignore",
                    sparse_output=False)
enc.fit(cities)
print(enc.categories_[0])
print(enc.transform([["Karachi"], ["Quetta"]]))`,
  "Islamabad, Karachi, Lahore\n\nKarachi  [0. 1. 0.]\nQuetta   [0. 0. 0.]"),
  "Quetta was absent during training. With `ignore`, all three city flags stay at zero. The model has no separate weight for Quetta.",
  "The output is dense for readability. Run Demo 1 of 01_imputing_encoding_scaling.py to compare the ten employee rows.");

topic = "Chapter 6 preview";
page("kmeans-index","K-Means clustering",
  "K-Means groups similar shoppers using their shopping habits. The letter **k** stands for the number of groups we ask it to find.",
  '<div class="menu">' + [
    ["unit-question", "01　Compare shopping habits"],
    ["unit-switch", "02　See why units matter"],
    ["shopper-question", "03　Group shoppers without labels"],
    ["means-trace", "04　Move group centres by hand"],
    ["kmeans-choose-k", "05　Explore different values of k"],
    ["lab-6", "06　Describe the groups in Lab 6"],
  ].map(([id,label]) => `<button data-go="${id}">${label}</button>`).join("") + "</div>",
  "We’ll compare three shoppers now to see why scaling matters. At **10:30 AM**, we’ll use K-Means to group 15 shoppers.",
  "Advance once for the three-shopper example. The first two links cover scaling in Chapter 5. The remaining links jump to Chapter 6 after the break.");

topic = "Comparing shopping habits";
page("unit-question","Which shoppers buy in similar ways?",
  "An online shop wants to group customers by how often they order and how much they spend. Its analyst starts with three shoppers from the same month.",
  table("Shopper|Orders this month|Total spent this month",
    "A|5|PKR 10,000","B|6|PKR 15,000","C|25|PKR 11,000"),
  "Which shopper is closer to A in order count? Which is closer in spending? Does either shopper come closest on both measures?",
  "9:22 AM. Pause for two separate answers. B is closer in frequency and C in spending. These are illustrative rows, separate from the later 15-shopper file.");

page("compare-gaps","Two measures point to different shoppers",
  "B placed just one more order than A. C spent only PKR 1,000 more than A. To compare both habits at once, the analyst tries a simple scoring rule.",
  table("Compared with A|Extra orders|Extra spending",
    "B|6 − 5 = 1|15,000 − 10,000 = PKR 5,000",
    "C|25 − 5 = 20|11,000 − 10,000 = PKR 1,000"),
  "The first draft counts one point for each extra order and one for each extra rupee. Fewer points means a closer match. Should one rupee count as much as one order?",
  "The rule is deliberately flawed. Here both shoppers exceed A on both measures. In general use the absolute size of each gap.");

page("unit-switch","Why we need scaling: units changed the match!",
  "The accounts team writes PKR 5,000 as 5 thousand rupees. Switch the report units below. Without **scaling**, big rupee numbers bully small order counts.",
  `<div><div style="display:flex;gap:12px;justify-content:center">
    <button data-unit="1" aria-pressed="true">Rupees</button>
    <button data-unit="1000" aria-pressed="false">Thousands of rupees</button></div>
    <div data-gaps>${table("Compared with A|Order gap + spending gap|Points",
    "B|1 + 5,000|5,001","C|20 + 1,000|1,020")}</div>
    <strong aria-live="polite" data-nearest>Shopper C is closer using rupees.</strong></div>`,
  "The purchases stayed the same, yet changing units flipped the winner! **Feature scaling** fixes this by putting every numeric column on the same ruler.",
  "Toggle both ways. In thousands, B scores 6 and C scores 21. If a learner asks which shopper is objectively closer, ask what the shop values.");

page("minmax","Measure each gap as a share of its range",
  "In this sample, orders run from 5 to 25, a range of 20. Spending runs from PKR 10,000 to 15,000, a range of PKR 5,000. A has the lowest value in both columns.",
  table("Shopper|Order gap ÷ 20|Spending gap ÷ 5,000|Total points",
    "A|0|0|0","B|1 ÷ 20 = 0.05|5,000 ÷ 5,000 = 1|1.05",
    "C|20 ÷ 20 = 1|1,000 ÷ 5,000 = 0.2|1.20"),
  "**Min–max scaling** (normalization) subtracts the minimum and divides by the range. B stays closer in either unit. For C, 1,000 ÷ 5,000 and 1 ÷ 5 both give 0.2.",
  "This form of normalization gives both observed ranges equal influence. It does not tell us what the shop should value. New values can lie outside 0 to 1.");

page("standard","How far is a value from the average?",
  "The shop used the smallest and largest values as reference points. Another approach, **standardization**, uses the average. Try four monthly order counts of 20, 20, 40 and 40.",
  flow(["Find the mean","Add the counts and divide by four. 120 ÷ 4 = 30 orders."],
    ["Find the spread","Every count is 10 orders from 30. Here the standard deviation is 10 orders."],
    ["Standardize 40","Subtract the mean and divide by the spread. (40 − 30) ÷ 10 = +1."]),
  "**Standard deviation** is the square root of the average squared gap from the mean here. All four squared gaps are 100, so the result is 10.",
  "Ask what 20 becomes. It is −1. A negative scaled value means below average. StandardScaler uses the population calculation shown here.");

page("scale-code","Compare both scalers on the same orders",
  "Both methods learn their own reference values. Fit them on the four monthly order counts, then compare the outputs.",
  code(`from sklearn.preprocessing import (
    MinMaxScaler, StandardScaler
)
orders = [[20], [20], [40], [40]]
for scaler in [MinMaxScaler(), StandardScaler()]:
    print(scaler.fit_transform(orders).ravel())`,
    "Min–max\n[0. 0. 1. 1.]\n\nStandardized\n[−1. −1. 1. 1.]"),
  "Min–max uses the ends of the training range. Standardization puts the average at zero. Here `ravel()` just prints one row of values.",
  "Try transforming 30 orders without fitting again. Expect 0.5 and 0 respectively. Demo 2 repeats the comparison on the employee data.");

page("scaling-families","Does every model need scaling?",
  "Ask how the algorithm uses a number. Adding gaps across columns is different from checking a single value against a cutoff.",
  table("Method|Does scale matter?|Reason",
    "Comparing distances|Usually a lot|Spending units changed the closest shopper",
    "Logistic regression|Often|Similar scales can help training find weights",
    "Ordinary linear regression|Usually less|A change of units can be offset by the weight",
    "Trees and forests|Usually little|An order count below 30 stays below the rescaled cutoff"),
  "If a comparison depends on distances, changing units can change the result. Fit the scaler on training rows and reuse it on new rows.",
  "Connect to the morning’s first coefficient. Defer naming clustering algorithms until the next chapter.");

topic = "Designing inputs";
page("feature-choice","How much does each shopper spend per order?",
  "The shop already records monthly spending and order count. Dividing them gives a new clue about buying habits.",
  table("Shopper|Monthly spending|Orders|Average per order",
    "A|PKR 10,000|5|PKR 2,000","B|PKR 15,000|6|PKR 2,500","C|PKR 11,000|25|PKR 440"),
  "**Feature engineering** creates a new input. **Feature selection** decides whether to keep it. A and C spend similar totals, but their typical orders differ.",
  "Ask what happens with zero orders. Leave the average undefined. Check the new feature on held-out rows for a prediction task.");

topic = "Preparing a loan application";
page("loan-input","Different columns need different rules",
  "Return to yesterday’s loan example. Today’s 20 fictional rows include a city. We predict the recorded decision, with 1 for approved and 0 for declined.",
  table("Income in thousands of PKR|Credit score|City|Recorded decision",
    "45|540|Karachi|0","50|Missing|Lahore|0","58|605|Missing|0","85|680|Karachi|1"),
  "A middle credit score can fill a blank. What would a middle city mean? Use the most frequent training city instead.",
  "9:30 AM. We are reproducing toy labels. A city can act as a proxy for sensitive traits. This exercise does not justify using location in real lending.");

page("branches","Which preparation steps go together?",
  "A **pipeline** runs steps in order. Build one short pipeline for numbers and another for text. The output of each step becomes the next step’s input.",
  table("Inputs|First step|Second step|Output",
    "Income and credit|Fill with column medians|Standardize each column|Two numbers",
    "City|Fill with most common city|Create one flag per city|Three flags here"),
  "A **ColumnTransformer** sends each column to its chosen pipeline and joins the results into one table. The recorded decision stays separate.",
  "Ask how many model inputs three original columns produced. Five here, assuming all three cities appeared during fitting.");

page("branch-code","Build the two preparation paths",
  "Inside make_preprocessor() in the second demo file, each pair gives a step a name and specifies the object that does the work.",
  code(`num_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="median")),
    ("scale", StandardScaler()),
])
cat_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="most_frequent")),
    ("encode", OneHotEncoder(handle_unknown="ignore")),
])`, "The same step name can appear in different paths. Neither path has learned anything yet."),
  "Read down each list. Filling a blank city before encoding it prevents a missing value from becoming a fourth city.",
  "Use the imports at the top of 02_pipeline_and_tuning.py. Both paths are local to make_preprocessor().");

page("pipeline-code","Join the paths and add the model",
  "The outer pipeline sends the prepared loan table to logistic regression.",
  code(`X = LOANS[["income_k", "credit", "city"]]
y = LOANS["approved"]
prep = ColumnTransformer([
    ("num", num_pipe, ["income_k", "credit"]),
    ("cat", cat_pipe, ["city"]),
])
pipe = Pipeline([
    ("prep", prep),
    ("model", LogisticRegression(max_iter=1000)),
])`, "Three original columns → five numeric inputs → one prediction per row."),
  "`pipe.fit(X, y)` learns both steps. `pipe.predict(new_rows)` reuses them in order.",
  "9:35 AM. Trace the branch names with a finger. max_iter caps the training iterations. The next worked example uses the same objects.");

page("loan-trace","What reaches the model for row 10?",
  "For this inspection only, fit on all 20 example rows. Row 10 has income 58 thousand PKR, credit 605 and a missing city.",
  flow(["Numeric path","After filling and scaling the columns, 58 becomes −0.969 and 605 becomes −0.752."],
       ["City path","Karachi occurs most often. In Islamabad, Karachi, Lahore order its flags are 0, 1, 0."],
       ["Joined row","[−0.969, −0.752, 0, 1, 0] gives the model five numbers to multiply by five weights."]),
  "We can inspect a model fitted on all 20 rows. To measure how well it predicts new cases, we must hold some rows out.",
  "9:35–9:40 AM. Have pairs sketch the five inputs before revealing the next slide. Negative values mean below the training mean.");

page("loan-weights","Where did the Karachi coefficient come from?",
  "Run these lines inside Demo 1 after building pipe. X contains the loan inputs and y contains the 20 recorded decisions.",
  code(`# Inspection only, no evaluation here
pipe.fit(X, y)
model = pipe.named_steps["model"]
print(model.coef_[0].round(3))
print(model.intercept_.round(3))`,
  "Five weights\n[1.299, 1.480, −0.011, 0.072, −0.061]\n\nBias  [0.177]"),
  "Logistic regression learned **0.072** for the Karachi flag by fitting to the decisions. The earlier 0.3 was a trial number. The encoder only created flags.",
  "Read the columns in order. coef_[0] selects the weight row for this binary classifier. Rounded values may differ slightly by solver version.");

page("loan-score","What does 0.072 mean in a prediction?",
  "For row 10, multiply each prepared input by its learned weight. Then add the bias. These values are rounded.",
  table("Inputs|Calculation|Contribution to the score",
    "Income and credit|−0.969 × 1.299 − 0.752 × 1.480|≈ −2.37",
    "City flags|0 × (−0.011) + 1 × 0.072 + 0 × (−0.061)|+0.072",
    "Bias|Added once|+0.177"),
  "The total is about **−2.12**. Yesterday’s S-shaped curve turns that score into about **11%** for class 1. A weight of 0.072 does not mean a 7.2% chance.",
  "9:43 AM. Check pipe.predict_proba(X.iloc[[9]]). This is a training-row illustration. Do not report it as validation performance.");
topic = "Testing on unseen rows";
page("folds","What if five easy cases made us look good?",
  "One split of our 20 applications gives 15 training rows and 5 validation rows. A different group of five could change our result.",
  table("Round|Group A|Group B|Group C|Group D",
    "1|Validate|Train|Train|Train","2|Train|Validate|Train|Train",
    "3|Train|Train|Validate|Train","4|Train|Train|Train|Validate"),
  "Each group is a **fold** of five rows. In four-fold cross-validation, train a fresh pipeline each round. Each row gets one turn in validation.",
  "9:45 AM. Ask which group never gets used to train the first pipeline. Keep a separate final test set for a real evaluation.");

page("fold-fit","Why fit the preparation steps four times?",
  "The loan demo uses the same four groups every time we compare models. The median credit score changes with the 15 rows in training.",
  table("Validation group|Training median credit score|Rows allowed to set the median",
    "A|657.5|B, C, D","B|680|A, C, D","C|650|A, B, D","D|620|A, B, C"),
  "Using all 20 rows to fill blanks before validation would let held-out data influence training. This is **data leakage**. Put the preparation steps inside the pipeline.",
  "These medians come from the actual seeded StratifiedKFold split. The held-out rows use the training median even when their own median differs.");

page("cv-code","Measure all four validation scores (StratifiedKFold)",
  "Why `StratifiedKFold`? One tiny split can be lucky. This cuts data into 4 balanced chunks and rotates validation 4 times.",
  code(`# n_splits=4: 4 chunks | shuffle=True: mix rows first | random_state: repeatable
cv = StratifiedKFold(n_splits=4, shuffle=True, random_state=42)
# Train & score a fresh Pipeline on each fold using F1:
scores = cross_val_score(pipe, X, y, cv=cv, scoring="f1")
print(scores, scores.mean())`,
    "Logistic regression\n[1. 1. 1. 1.]\nMean F1 = 1.0"),
  "F1 combines precision and recall. Each group has just five easy examples here. A perfect score on these rows tells us little about future applicants.",
  "Demo 1 uses cross_val_score, which fits a fresh copy per fold even if the original pipeline has been fitted.");

topic = "Choosing model settings";
page("tune-question","Which tree settings work best?",
  "A **hyperparameter** is a setting we choose before fitting. Try four depth limits and two minimum sizes for a leaf, the final group in a tree.",
  table("Minimum leaf size|Depth 1|Depth 2|Depth 3|Unlimited",
    "1 row|Try 1|Try 2|Try 3|Try 4","2 rows|Try 5|Try 6|Try 7|Try 8"),
  "**GridSearchCV** tests every combination on the same folds. Eight combinations × four folds means 32 fits, then one final fit with the selected settings.",
  "The numbers count combinations. The tree learns its own split thresholds. RandomizedSearchCV can sample settings when a grid grows large.");

page("tuning-code","Send the settings to the tree",
  "Inside Demo 2, name the tree step model. Two underscores separate the step name from the setting it owns.",
  code(`pipe = Pipeline([
    ("prep", make_preprocessor()),
    ("model", DecisionTreeClassifier(random_state=42)),
])
grid = {"model__max_depth": [1, 2, 3, None],
        "model__min_samples_leaf": [1, 2]}`,
    "model__max_depth\n\nFind the model step. Set its maximum depth. None removes the limit."),
  "The preparation rules stay in the pipeline. Each fit learns fresh medians, categories and scaling values from its own training rows.",
  "Use the same X, y and cv as Demo 1. The file calls this dictionary param_grid.");

page("grid-result","Run GridSearchCV: automatic hyperparameter loop",
  "Instead of writing nested `for` loops by hand, `GridSearchCV` tests every combo in `grid` across all 4 folds and grades each by F1.",
  code(`# Test all 8 combos x 4 folds = 32 fits, graded by F1:
search = GridSearchCV(pipe, param_grid=grid, cv=cv, scoring="f1")
search.fit(X, y)  # runs all 32 fits, then refits winner once
print(search.best_params_)
print(round(search.best_score_, 2))`,
    "Selected depth 1\nMinimum leaf size 1\n\nMean tree F1 = 0.85\nLogistic F1 = 1.00"),
  "The tuned tree scored lower here. **Best** means best among the settings we tried. Keep the final test separate when selecting a real model.",
  "9:54 AM. Ask whether further tuning guarantees improvement. The lab repeats this comparison with a forest.");

page("lab-5","Lab 5 · Can a forest improve the score?",
  "9:55 AM to 10:15 AM. Open lab5_pipelines.md in the Chapter 5 folder. Copy the second demo file before changing it.",
  flow(["Build a feature","Try income_k ÷ credit. Divide only by positive scores. Keep missing results for the numeric imputer and include the new column."],
    ["Tune a forest","Replace the tree with RandomForestClassifier. Try 20 or 50 trees and depths 2, 4 or unlimited."],
    ["Compare","Use the same four folds. Record the best settings and mean F1. Change one thing at a time to separate feature and model effects."]) ,
  "Explain which settings you chose and which values the pipeline learned. **Break from 10:15 AM to 10:30 AM.**",
  "Use model__n_estimators and model__max_depth. Compare a forest with the original inputs before adding the ratio. This ratio is a hypothesis, not an established lending rule.");
