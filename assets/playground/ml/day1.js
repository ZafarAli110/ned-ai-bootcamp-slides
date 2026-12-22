{
  const first = "01_first_model_and_parameters.py",
    split = "02_splits_baselines_and_leakage.py",
    leak = "03_mini_leakage_detective.py";
  topic(1, "foundations", "ML foundations", first);
  quiz(
    "Start",
    "When will the pizza arrive?",
    "Three customers ordered from the same pizza shop on a quiet afternoon. Their waits include kitchen time and the ride. A fourth customer lives 4 km away.",
    "<b>Machine learning</b> uses examples to learn a pattern and apply it to a new case. See if you can spot one before reading the code.",
    "Assume the kitchen takes the same time for each pizza and the rider travels at a steady speed. Predict the total wait.",
    "Completed orders",
    table(
      "Order|Distance|Wait",
      [
        ["A", "1 km", "12 min"],
        ["B", "3 km", "16 min"],
        ["C", "5 km", "20 min"],
        ["D", "4 km", "?"],
      ],
      3,
    ),
    ["8 min", "18 min", "20 min"],
    [
      "That covers travel alone. The 1 km order took 12 minutes. How much time did the kitchen need?",
      "Exactly! Four km is halfway between 3 and 5. The wait is halfway between 16 and 20. You used a pattern to predict a new order.",
      "The 5 km order took 20 minutes. One less kilometre should take 2 fewer minutes.",
    ],
    "# Learn from the three completed orders.\nfrom sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit([[1], [3], [5]], [12, 16, 20])\nprint(model.predict([[4]]))",
  );
  lesson(
    "Rules",
    "Who chose the numbers?",
    "An online pizza shop sets its delivery charge at PKR 50 per kilometre. It can write that policy in Python. Arrival times depend on the kitchen and the trip.",
    "Artificial intelligence (AI) includes systems that make decisions. Machine learning learns patterns from examples. Deep learning is a type of machine learning that uses layers of connected calculations.",
    "Compare the shop’s three tasks. Which one needs completed orders?",
    "One shop · different methods",
    [pick("Task", ["Delivery fee", "Wait time", "Read a photo"])],
    ([i]) =>
      output(
        [
          flow("4 km", "× PKR 50", "PKR 200"),
          flow("Completed orders", "Fit a line", "Estimate minutes"),
          flow("Labelled photos", "Train layers", "Identify a dish"),
        ][i],
        [
          "A person set the rate. The fee needs only arithmetic.",
          "Here the model learns its own rate and starting wait from completed orders.",
          "A photo classifier could use deep learning. The Week 3 code uses tables.",
        ][i],
        "# Compare a written fee with a fitted wait.\nfrom sklearn.linear_model import LinearRegression\nprint(4 * 50)  # PKR\nline = LinearRegression().fit([[1],[3],[5]], [12,16,20])\nprint(line.predict([[4]]))  # minutes",
      ),
  );
  lesson(
    "Fit a line",
    "Where did the two numbers come from?",
    "Between 1 and 3 km the wait grows by 4 minutes. That gives a <b>weight</b> of 2 minutes per km. Subtract 2 from the first wait of 12 and the <b>intercept</b> is 10 minutes.",
    "<b>Linear regression</b> fits a straight line by making the sum of squared misses as small as possible. These learned numbers are <b>parameters</b>. Here the weight multiplies distance and the intercept is added once.",
    'Move the line through the three dots. Then <a href="delivery.html">open the delivery lab</a> to fit the five noisy orders.',
    "Distance and total wait",
    [
      range("Minutes per km", 0, 5, 1, 0.5),
      range("Starting wait (min)", 0, 15, 5, 0.5),
    ],
    ([w, b]) => {
      const orders = [
          [1, 12],
          [3, 16],
          [5, 20],
        ],
        mse = mean(orders.map(([d, t]) => (w * d + b - t) ** 2));
      return output(
        chart(
          8,
          56,
          "Distance (km)",
          "Wait (min)",
          (x, y) =>
            '<path class="curve" d="M' +
            x(0) +
            " " +
            y(b) +
            " L" +
            x(8) +
            " " +
            y(w * 8 + b) +
            '"/>' +
            orders.map(([d, t]) => dot(x(d), y(t))).join("") +
            dot(x(4), y(w * 4 + b), 7, "--orange"),
        ) + legend("Green • actual　 Purple line • estimate　 Orange • 4 km"),
        "<b>" +
          w +
          " × 4 + " +
          b +
          " = " +
          (w * 4 + b) +
          " min.</b> Mean squared error (MSE) = " +
          fmt(mse) +
          ". " +
          (mse ? "Smaller is better." : "Every dot touches the line!"),
        "# Test your chosen line on the three orders.\nw, b = " +
          w +
          ", " +
          b +
          "\nmiss = [(w*x+b-y)**2 for x,y in [(1,12),(3,16),(5,20)]]\nprint(sum(miss)/3)",
      );
    },
  );
  quiz(
    "Inputs",
    "What can we know before the exam?",
    "Now use the same idea to predict a student’s mark. A <b>feature</b> is an input we can use at prediction time. The <b>target</b> is the answer we want to learn.",
    "One row of the Python table describes student 4. We know the hours and practice tests before the exam. We only learn the result after grading.",
    "Choose the target for a model that estimates marks.",
    "One completed record",
    table("Study hours|Practice tests|Exam score", [[4, 2, 65]]),
    ["Hours", "Practice tests", "Exam score"],
    [
      "Study hours are a clue we already know.",
      "Practice tests are another input.",
      "Correct. We train on known marks, then estimate an unseen mark. A pass flag would give away part of the answer.",
    ],
    demo(
      split,
      '# Keep the exam score separate.\nrows = lab["STUDENTS"]\nprint(rows[lab["SAFE_FEATURES"]].head())\nprint(rows["exam_score"].head())',
    ),
    split,
  );
  lesson(
    "Split",
    "Why save some students for later?",
    "Training rows teach the rule. Validation rows help choose between rules. Test rows give the final choice one independent check.",
    "Both examples start with the same ten students. Python shuffles them with a fixed seed of 42 so the split is repeatable.",
    "Switch the split. Which two student IDs stay in the test group?",
    "Student IDs · ten rows",
    [pick("Split", ["80 / 20", "60 / 20 / 20"])],
    ([three]) => {
      const [a, b, c] = D.splits;
      return output(
        table("Group|Student IDs|Rows", [
          ["Train", (three ? a : a.concat(b)).join(", "), three ? 6 : 8],
          ...(three ? [["Validation", b.join(", "), 2]] : []),
          ["Test", c.join(", "), 2],
        ]),
        three
          ? "Two of the eight remaining students move to validation. That is 25% of eight and 20% of ten."
          : "Eight students teach the rule. Keep the other two out of training.",
        demo(
          split,
          '# Compare both splits using the same seed.\nlab["demo_1_80_20_and_60_20_20_splits"]()',
        ),
      );
    },
    split,
  );
  lesson(
    "Baseline",
    "Can a model beat a simple guess?",
    "A <b>baseline</b> is a simple rule to beat. With the 80 / 20 split, the middle training score (median) is 68.5. The baseline predicts that for both test students.",
    "An absolute error is the size of a miss. Average those sizes to get <b>mean absolute error</b> (MAE), measured in marks.",
    "Compare both rules on exactly the same two students.",
    "Two unseen scores",
    [pick("Prediction rule", ["Median", "Linear regression"])],
    ([i]) => {
      const [mid, y, p] = D.baseline,
        guesses = i ? p : y.map(() => mid),
        err = guesses.map((v, k) => Math.abs(v - y[k]));
      return output(
        table(
          "Actual|Estimate|Miss",
          y.map((v, k) => [v, fmt(guesses[k]), fmt(err[k])]),
        ) + stat(fmt(mean(err)) + " marks", "Mean absolute error"),
        i
          ? "The line uses study hours and practice tests. It beats the median on this small example."
          : "One guess ignores the difference in study habits.",
        demo(
          split,
          '# Compare misses on held-out students.\nlab["demo_2_baseline_vs_linear"]()',
        ),
      );
    },
    split,
  );
  lesson(
    "Leakage",
    "Which delivery estimate can we use?",
    "QuickBite wants to predict total minutes at checkout. The kitchen gives an estimate then, but its actual prep time is recorded later.",
    "Using future information is <b>data leakage</b>. It can make a model look accurate on completed orders and fail on new ones.",
    "Compare the three rules on 60 validation orders. Look for the lowest error you can achieve using only checkout information.",
    "Leakage Detective · minutes",
    [pick("Inputs", ["Median", "5 checkout clues", "Add actual prep"])],
    ([i]) =>
      output(
        D.checkout[0]
          .map((v, k) =>
            bar(
              ["Median", "Checkout", "Future info"][k],
              v / 6,
              v.toFixed(2) + " min",
            ),
          )
          .join("") +
          stat(D.checkout[0][i].toFixed(2) + " min", "Average miss"),
        [
          "The middle training wait is our benchmark.",
          "Use this one. Distance, items, estimated prep, rain and peak hour are all available.",
          "The miss is smaller, but the kitchen has not finished yet. Drop actual prep time.",
        ][i],
        demo(
          leak,
          '# Compare all three rules on one split.\nlab["run_demo"]()',
        ),
      ),
    leak,
  );
  lesson(
    "Project",
    "Estimate a new order at checkout",
    "The mini project fits a line on 180 orders and reserves 60 for validation and 60 for a final test. Each input now has its own weight.",
    "Keep two items, ten minutes of estimated prep and a busy hour fixed. Change the trip and the weather to see what the five-input model learned.",
    "Try 4.5 km in rain and compare with the demo. A learned association alone cannot prove what caused a delay.",
    "QuickBite · checkout",
    [
      range("Distance (km)", 1, 8, 4.5, 0.5),
      pick("Weather", ["Dry", "Rain"], 1),
    ],
    ([x, r]) =>
      output(
        stat(
          linear(D.checkout[1], [x, 2, 10, r, 1]).toFixed(1) + " min",
          "Estimated total wait",
        ) + flow(x + " km", r ? "Rain" : "Dry", "Peak hour"),
        "Actual preparation time stays hidden, just as it would at checkout.",
        demo(
          leak,
          'import pandas as pd\nrows = pd.read_csv(lab["DATA_PATH"])\na,b,_ = lab["split_orders"](rows)\n_,model,_ = lab["run_audit"](a,b)\n# Supply only the five checkout fields.\nrow = pd.DataFrame([[' +
            x +
            ",2,10," +
            r +
            ',1]], columns=lab["SAFE_FEATURES"])\nprint(model.predict(row))',
        ),
      ),
    leak,
  );

  const student = "03_mini_student_score.py",
    errors = "02_regression_metrics_and_errors.py";
  topic(2, "regression", "Student scores", student);
  lesson(
    "First fit",
    "Why use more than one input?",
    "Two students can put in the same hours but attend different numbers of classes. The first demo learns a weight for each of three inputs. Together they predict the exam score.",
    "With 12 students, a 20% test share rounds up to 3 rows. Demo 1 learns from 9 rows. Demo 2 uses all 12 to illustrate a new prediction. The next exercise opens a separate messy CSV.",
    "Switch between the two fits. Do the weights stay identical?",
    "Linear regression · 12 students",
    [pick("Fit on", ["9 training rows", "All 12 rows"])],
    ([i]) =>
      output(
        table(
          "Parameter|Fitted value",
          ["Hours", "Attendance", "Prior mark", "Intercept"].map((v, j) => [
            v,
            fmt(D.firstFit[i][j], 3),
          ]),
        ),
        i
          ? "This fit includes every row. You need new examples to evaluate it."
          : "Keep the three remaining students separate until you evaluate the model.",
        demo(
          "01_linear_regression_basics.py",
          i
            ? '# Fit on all rows for the second demonstration.\nlab["demo_2_predict_new_student"]()'
            : '# Inspect the weights from the training rows.\nlab["demo_1_fit_and_inspect_weights"]()',
        ),
      ),
    "01_linear_regression_basics.py",
  );
  lesson(
    "Clean",
    "What can we fix before training?",
    "The student CSV mixes numbers with text. For example, 2 hrs means 2 hours and 55% means 55 out of 100. We can read these formats without consulting another student.",
    "We also remove duplicates, impossible values and rows with no exam score. A missing input is different. Its replacement must come from training rows alone.",
    "Follow the counts from the raw file to the test set.",
    "Student Score Predictor",
    [pick("Stage", ["CSV", "Clean", "Split"])],
    ([i]) =>
      output(
        flow(
          ...[
            D.clean[0] + " raw rows",
            D.clean[1] + " usable rows",
            D.clean[2] + " train + " + D.clean[3] + " test",
          ].slice(0, i + 1),
        ) +
          table("Study hours|Attendance|Previous score", [
            i ? [2, 55, 48] : ["2 hrs", "55%", "48/100"],
          ]),
        [
          "Read the first student’s record.",
          "All three fields now contain numbers.",
          "Use the 12 training students to calculate medians. Apply them to both sets.",
        ][i],
        demo(
          student,
          '# The project cleans before the split and fills after it.\nraw,clean,_,_,sizes = lab["train_and_compare"]()\nprint(len(raw),len(clean),sizes)',
        ),
      ),
  );
  lesson(
    "Weights",
    "How do three inputs become one mark?",
    "Two students can study for the same number of hours and have different attendance. A multiple linear regression model learns a separate weight for each input.",
    "Multiply each input by its weight, then add the intercept. These are the fitted values from the cleaned CSV. The calculation keeps more digits than the table shows.",
    "Change one value at a time. Does the model always stay within 0 to 100?",
    "Predict an exam score",
    [
      range("Daily study hours", 0, 10, 6, 0.5),
      range("Attendance (%)", 40, 100, 90),
      range("Previous score", 30, 100, 75),
    ],
    (v) => {
      const w = D.marks,
        p = linear(w, v);
      return output(
        table(
          "Input|Value × weight|Marks",
          ["Hours", "Attendance", "Prior score"]
            .map((k, i) => [k, v[i] + " × " + fmt(w[i], 3), fmt(w[i] * v[i])])
            .concat([["Intercept", "Added once", fmt(w[3])]]),
        ) + stat(p.toFixed(1), "Predicted marks out of 100"),
        p > 100 || p < 0
          ? "A straight line can predict outside the valid range. Flag this estimate for review."
          : "The small negative weight on prior score reflects this tiny dataset. It does not mean doing well causes a lower score.",
        demo(
          student,
          'import pandas as pd\n_,_,_,models,_ = lab["train_and_compare"]()\n# Keep the same column order.\nrow = pd.DataFrame([' +
            JSON.stringify(v) +
            '], columns=lab["FEATURES"])\nprint(models["LinearRegression"].predict(row))',
        ),
      );
    },
  );
  lesson(
    "Errors",
    "Why can’t we just average mistakes?",
    "The metrics demo uses three actual scores of 60, 70 and 80. Predictions of 62 and 78 miss in opposite directions. Adding the signed errors hides them.",
    "MAE counts every miss as positive. Mean squared error (MSE) squares each miss first, so a large mistake matters more. Its square root (RMSE) returns to marks.",
    "Move the first prediction and compare the three measures.",
    "Three students · marks",
    [range("First estimate", 40, 90, 62)],
    ([p]) => {
      const guess = [p, 70, 78],
        e = [p - 60, 0, -2],
        mse = mean(e.map((x) => x * x));
      return output(
        table(
          "Actual|Estimate|Error|Squared",
          e.map((x, i) => [60 + i * 10, guess[i], x, x * x]),
        ),
        "MAE <b>" +
          fmt(mean(e.map(Math.abs))) +
          " marks</b> · MSE " +
          fmt(mse) +
          " marks² · RMSE " +
          fmt(Math.sqrt(mse)) +
          " marks.",
        "# Compare each guess with its actual mark.\nfrom sklearn.metrics import mean_absolute_error, mean_squared_error\ny = [60,70,80]\np = " +
          JSON.stringify(guess) +
          "\nprint(mean_absolute_error(y,p), mean_squared_error(y,p))",
      );
    },
    errors,
  );
  lesson(
    "Big misses",
    "Can the same average hide a problem?",
    "Two delivery apps miss by an average of two minutes. App A misses by two on every order. App B makes two perfect estimates and misses the third by six.",
    "Squaring gives a six-minute miss nine times the weight of a two-minute miss. The right metric depends on how costly a large error is.",
    "Switch apps. Compare the average miss with the average squared miss.",
    "Regression metrics · delivery example",
    [pick("Misses in minutes", ["App A", "App B"])],
    ([i]) => {
      const e = i ? [0, 0, 6] : [2, 2, 2];
      return output(
        table(
          "Miss|Squared miss",
          e.map((v) => [v + " min", v * v + " min²"]),
        ),
        "MAE = 2 minutes. MSE = " + mean(e.map((v) => v * v)) + " minutes².",
        "# Compare absolute and squared misses.\nfrom statistics import mean\nmisses = " +
          JSON.stringify(e) +
          "\nprint(mean(misses),mean(x*x for x in misses))",
      );
    },
    errors,
  );
  lesson(
    "R²",
    "How much better than the average?",
    "The three actual scores average 70. Always guessing 70 gives a squared error total of 100 + 0 + 100 = 200.",
    "<b>R²</b> compares a model with that benchmark. Divide its squared error total by 200, then subtract the result from 1. A negative value means the benchmark did better.",
    "Try a perfect model and a poor one. R² is a comparison, not the percentage of correct guesses.",
    "Score comparison",
    [pick("Predictions", ["Mean", "Model", "Perfect", "Poor"], 1)],
    ([i]) => {
      const p = [
          [70, 70, 70],
          [62, 70, 78],
          [60, 70, 80],
          [50, 60, 90],
        ][i],
        s = p.reduce((n, v, j) => n + (v - 60 - j * 10) ** 2, 0);
      return output(
        flow(...p) + stat(fmt(1 - s / 200), "R² = 1 − " + s + " ÷ 200"),
        "In the separate CSV project, the median misses by " +
          D.clean[4] +
          " marks on average. The fitted line misses by " +
          D.clean[5] +
          " marks on the four test rows.",
        "# The baseline for R² is the mean of these actual scores.\nfrom sklearn.metrics import r2_score\nprint(r2_score([60,70,80], " +
          JSON.stringify(p) +
          "))",
      );
    },
    errors,
  );
  const logistic = "01_logistic_and_metrics.py",
    pass = "02_mini_student_pass_fail.py";
  topic(3, "logistic", "Pass or fail", logistic);
  quiz(
    "Target",
    "Are we predicting a mark or a result?",
    "The previous project estimated marks. This new file records only study hours, attendance and whether each student passed.",
    "Predicting a number is <b>regression</b>. Choosing a category is <b>classification</b>. Here 1 means pass and 0 means fail.",
    "Which column should the model predict?",
    "Student Pass/Fail · example rows",
    table(
      "Hours|Attendance|Passed",
      D.exam.map((r) => [r[0], r[1] + "%", r[2]]),
    ),
    ["Hours", "Attendance", "Passed"],
    [
      "We supply hours before the exam.",
      "Attendance is the other input.",
      "Yes. The column named passed holds the correct category.",
    ],
    demo(
      logistic,
      '# Inspect the target labels.\nprint(lab["STUDENTS"].head())',
    ),
  );
  lesson(
    "Limits",
    "Why change the model?",
    "Suppose we used a straight line to predict pass probability. Try an illustrative line that adds 0.15 per study hour and starts at −0.15.",
    "A chance must stay between zero and one. A straight line can continue past either limit. We need a way to keep every answer in range.",
    "Compare 0, 3 and 10 hours. Which predictions are impossible?",
    "A trial line · before fitting",
    [range("Study hours", 0, 10, 10)],
    ([x]) => {
      const v = fmt(0.15 * x - 0.15);
      return output(
        stat(pct(v), "0.15 × " + x + " − 0.15"),
        v < 0 || v > 1
          ? "This cannot be a probability. The next step shows how logistic regression handles it."
          : "This value is possible. Try the ends of the slider.",
        "# These are example numbers, not fitted weights.\nhours = " +
          x +
          "\nprint(0.15 * hours - 0.15)",
      );
    },
  );
  lesson(
    "Curve",
    "How do we get a chance between 0 and 1?",
    "A straight line can produce a score below zero or above one. We need a way to turn any score into a valid probability.",
    "<b>Logistic regression</b> learns weights and a bias, then passes the score through an S-shaped curve called the sigmoid. A score of zero maps to a 50% chance.",
    "Keep study hours at 5 and lower attendance from 78% to 70%. Watch the point move along the curve.",
    "Pass chance · fitted on 12 students",
    [range("Study hours", 1, 10, 5), range("Attendance (%)", 50, 100, 78)],
    (v) => {
      const z = linear(D.pass, v),
        p = sigmoid(z),
        lim = Math.max(8, Math.ceil(Math.abs(z) / 2) * 2);
      return output(
        chart(
          lim * 2,
          100,
          "Weighted score",
          "Pass chance (%)",
          (x, y) =>
            '<path class="curve" d="' +
            Array.from({ length: 161 }, (_, i) => {
              const a = (lim * i) / 80;
              return (i ? "L" : "M") + x(a) + " " + y(100 * sigmoid(a - lim));
            }).join(" ") +
            '"/>' +
            dot(x(z + lim), y(100 * p), 8, "--orange"),
          1,
          -lim,
        ) + stat(pct(p, 1), "Score " + fmt(z) + " → pass probability"),
        "The model stores classes [0, 1]. The first probability is fail (" +
          pct(1 - p, 1) +
          "), the second is pass (" +
          pct(p, 1) +
          ").",
        demo(
          pass,
          'import pandas as pd\n_,_,model,*_ = lab["train_and_compare"]()\nrow = pd.DataFrame([' +
            JSON.stringify(v) +
            '], columns=lab["FEATURES"])\nprint(model.classes_, model.predict_proba(row))',
        ),
      );
    },
    pass,
  );
  lesson(
    "Cutoff",
    "When does a probability become a decision?",
    "A <b>cutoff</b> is the minimum probability needed to predict pass. We reserve four students for validation. A stratified split keeps the same pass/fail proportions in training and validation.",
    "The Python demo rounds each chance to two decimals first. Student 3 has a 0.21 chance of passing. Changing the rule can change the decision without retraining.",
    "Try 0.50, then 0.20. Which new prediction is wrong?",
    "Four validation students",
    [range("Pass cutoff", 0.01, 1, 0.5, 0.01)],
    ([t]) => {
      const p = D.exam.map((r) => fmt(r[3])),
        y = D.exam.map((r) => r[2]),
        m = metrics(
          y,
          p.map((v) => v >= t),
        );
      return output(
        table(
          "Student|Chance|Predict|Actual",
          p.map((v, i) => [
            i + 1,
            v.toFixed(2),
            v >= t ? "Pass" : "Fail",
            y[i] ? "Pass" : "Fail",
          ]),
          2,
        ),
        m.tp +
          m.tn +
          " of 4 correct. Student 3 " +
          (p[2] >= t
            ? "was predicted to pass but failed."
            : "was correctly predicted to fail."),
        "# Compare the same four rounded probabilities.\np = " +
          JSON.stringify(p) +
          "\nprint([int(x >= " +
          t +
          ") for x in p])",
      );
    },
  );
  topic(3, "evaluation", "Evaluate a classifier", logistic);
  const truth = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1],
    filter = [0, 0, 0, 0, 0, 0, 0, 1, 1, 0];
  const inbox = (pred) =>
    '<div class="grid">' +
    truth
      .map(
        (x, i) =>
          '<i class="' +
          (x === pred[i] ? "yes" : "no") +
          '">' +
          (i + 1) +
          "</i>",
      )
      .join("") +
    "</div>" +
    legend("Green = correct · Orange = mistake · Emails 9 and 10 are spam");
  lesson(
    "Accuracy",
    "Can a filter be 80% right and catch no spam?",
    "Eight of ten emails are normal. Two are spam. <b>Accuracy</b> counts all correct predictions and divides by all messages.",
    "The first rule always predicts normal. The second flags emails 8 and 9. Both make two mistakes, but they affect the inbox differently.",
    "Switch filters. Count the spam messages that slip through.",
    "Ten emails · Demo 2",
    [pick("Filter", ["Always normal", "Flag 8 and 9"])],
    ([i]) => {
      const p = i ? filter : truth.map(() => 0),
        m = metrics(truth, p);
      return output(
        inbox(p) + stat(pct(m.accuracy), "Accuracy"),
        m.tp +
          " of 2 spam messages caught. " +
          "Normal messages wrongly flagged · " +
          m.fp,
        demo(
          logistic,
          '# Count correct predictions and missed spam.\nlab["demo_2_accuracy_trap_and_confusion_matrix"]()',
        ),
      );
    },
  );
  lesson(
    "Matrix",
    "What kinds of mistakes did we make?",
    "A <b>confusion matrix</b> puts actual answers in rows and predictions in columns. In this example Yes means spam. Read a row from left to right.",
    "Flagging a normal email is a false positive. Missing real spam is a false negative. Correct answers are true negatives or true positives.",
    "Inspect each email. Where does email 8 belong? What about 10?",
    "Filter flags emails 8 and 9",
    [range("Email number", 1, 10, 8)],
    ([i]) => {
      const j = i - 1,
        a = truth[j],
        b = filter[j];
      return output(
        inbox(filter) + matrix(metrics(truth, filter)),
        "Email " +
          i +
          " was " +
          (a ? "spam" : "normal") +
          " and " +
          (b ? "flagged" : "allowed") +
          " → <b>" +
          (a === b ? "true " : "false ") +
          (b ? "positive" : "negative") +
          "</b>.",
        "# Labels are ordered normal (0), then spam (1).\nfrom sklearn.metrics import confusion_matrix\nprint(confusion_matrix(" +
          JSON.stringify(truth) +
          ", " +
          JSON.stringify(filter) +
          "))",
      );
    },
  );
  lesson(
    "Trade-offs",
    "How good are the warnings?",
    "<b>Precision</b> asks how many flagged emails really are spam. <b>Recall</b> asks how much of the actual spam we caught.",
    "<b>F1</b> combines both. Twice their product divided by their sum gives a high score only when both are high. We show zero when the denominator is zero.",
    "Start with the Python filter. Flag email 10 as well. Then remove the false alarm on email 8.",
    "Edit the filter · emails 1–7 stay normal",
    [8, 9, 10].map((n) =>
      pick(
        "Email " + n + " · " + (n === 8 ? "normal" : "spam"),
        ["Allow", "Flag"],
        filter[n - 1],
      ),
    ),
    (v) => {
      const p = [0, 0, 0, 0, 0, 0, 0, ...v],
        m = metrics(truth, p);
      return output(
        matrix(m) + scores(m),
        (m.tp + m.fp
          ? m.tp + " real spam among " + (m.tp + m.fp) + " flagged."
          : "No messages flagged. Precision is undefined here, displayed as 0.") +
          " Caught " +
          m.tp +
          " of 2 spam messages.",
        "# Try changing the last three predictions.\nfrom sklearn.metrics import precision_recall_fscore_support\ny = " +
          JSON.stringify(truth) +
          "\npred = " +
          JSON.stringify(p) +
          '\nprint(precision_recall_fscore_support(y,pred,average="binary",zero_division=0)[:3])',
      );
    },
  );

  const trees = "01_trees_and_forests.py";
  const loanInputs = [
    range("Income (thousands of PKR)", 35, 135, 85),
    range("Credit score", 500, 800, 710, 5),
  ];
  const rules = (tree, row, trace = []) => {
    while (Array.isArray(tree)) {
      const [feature, limit, left, right] = tree,
        yes = row[feature] <= limit;
      trace.push(
        (feature ? "Credit " : "Income ") +
          row[feature] +
          (yes ? " ≤ " : " > ") +
          limit,
      );
      tree = yes ? left : right;
    }
    return tree;
  };
  topic(4, "trees", "Decision trees", trees);
  lesson(
    "Split",
    "How can one question separate applications?",
    "A fictional loan dataset contains past decisions. A <b>decision tree</b> learns yes-or-no questions from 12 training rows. Four rows stay aside for validation.",
    "The first question uses credit score. A useful split creates groups that mostly share a decision. A group with only approvals or only declines is called pure.",
    "Try a boundary of 635. One group contains only declined applications. Which group still needs a second question?",
    "Past decisions · training rows",
    [range("Credit score boundary", 520, 760, 635, 5)],
    ([t]) => {
      const groups = [
        D.applicants.filter((r) => r[1] <= t),
        D.applicants.filter((r) => r[1] > t),
      ];
      const rows = groups.map((g, i) => {
        const n = g.filter((r) => r[2]).length,
          p = n / g.length;
        return [
          (i ? "> " : "≤ ") + t,
          n,
          g.length - n,
          g.length ? fmt(2 * p * (1 - p)) : "—",
        ];
      });
      return output(
        table("Credit|Approved|Declined|Gini", rows),
        "Gini measures how mixed a group is. Multiply the approved share by the declined share and double it. Zero means all decisions agree. A 50/50 split gives 0.5. An empty group has no score.",
        "# Calculate Gini from the share approved.\nfor yes,no in " +
          JSON.stringify(rows.map((r) => r.slice(1, 3))) +
          ":\n    if yes+no:\n        p = yes/(yes+no)\n        print(2*p*(1-p))",
      );
    },
  );
  lesson(
    "Path",
    "Follow one application through the tree",
    "The fitted tree first compares credit with 635. Above that boundary it asks whether income exceeds 57.5 thousand PKR.",
    "Each final group is a <b>leaf</b>. Its training decisions determine the predicted class. These rules describe fictional records and are unsuitable for lending decisions.",
    "Keep credit at 710. Lower income to 55. Then drop the credit score below 635. Which question disappears?",
    "One applicant · depth 2",
    loanInputs,
    (v) => {
      const trace = [],
        p = rules(D.depths[1][0], v, trace);
      return output(
        flow(...trace) +
          stat(p >= 0.5 ? "Approved" : "Declined", "Toy model prediction"),
        "The tree used " +
          trace.length +
          (trace.length === 1 ? " question." : " questions.") +
          " It learned the thresholds during fit.",
        demo(
          trees,
          '# Show the learned questions for this split.\nlab["demo_1_decision_tree_flowchart"]()',
        ),
      );
    },
  );
  lesson(
    "Depth",
    "Would more questions help?",
    "Maximum depth limits how many questions a tree can ask along one path. Too few can miss a pattern (underfitting). Too many can memorize exceptions (overfitting).",
    "Compare training and validation F1. A higher training score with a falling validation score would warn us about overfitting.",
    "Select unlimited depth. Do these four validation rows actually show overfitting?",
    "Depth experiment · F1",
    [pick("Maximum depth", ["1", "2", "3", "Unlimited"], 1)],
    ([i]) => {
      const [, tr, va] = D.depths[i];
      return output(
        bar("Training", tr, tr.toFixed(2)) +
          bar("Validation", va, va.toFixed(2)),
        i
          ? "No evidence of overfitting here. The training groups are already pure after two questions."
          : "One question misses a training case. The four held-out rows happen to be easy.",
        demo(
          trees,
          '# Compare training and validation F1.\nlab["demo_2_max_depth_check"]()',
        ),
      );
    },
  );
  topic(4, "forest", "Random forest", trees);
  lesson(
    "Samples",
    "Why do trees ask different questions?",
    "A single tree can change when the training rows change. A <b>random forest</b> fits many trees and combines their opinions.",
    "Each tree draws 12 training rows with replacement, called a bootstrap sample. That means one row can appear more than once. Each split also considers a random selection of inputs.",
    "Inspect the first three trees. Compare their row numbers and first questions.",
    "Training draws · 50 trees",
    [range("Tree number", 1, 50, 1)],
    ([n]) => {
      const ids = D.samples[n - 1].map((i) => i + 1),
        [f, t] = D.forest[n - 1];
      return output(
        table("Draws|Training row numbers", [
          [1 + "–6", ids.slice(0, 6).join(", ")],
          ["7–12", ids.slice(6).join(", ")],
        ]) +
          stat((f ? "Credit" : "Income") + " ≤ " + t + "?", "First question"),
        new Set(ids).size +
          " distinct rows in 12 draws. All draws come from the training set.",
        "# Count unique rows in the selected sample.\nrows = " +
          JSON.stringify(ids) +
          "\nprint(len(set(rows)))",
      );
    },
  );
  lesson(
    "Votes",
    "How do 50 trees decide?",
    "Each tree supplies the fraction approved in its final leaf. Scikit-learn averages these probabilities. At 50% or more the demo predicts approval.",
    "The same applicant goes through every tree. The boxes show each tree’s contribution. These trees have pure leaves, so each contribution is 0 or 1.",
    "Try income 85 and credit 710. Move the income slider and watch individual trees change.",
    "Random forest · fictional application",
    loanInputs,
    (v) => {
      const p = D.forest.map((t) => rules(t, v)),
        score = mean(p);
      return output(
        '<div class="grid">' +
          p
            .map((x) => '<i class="' + (x ? "yes" : "") + '">' + x + "</i>")
            .join("") +
          "</div>" +
          stat(pct(score), score >= 0.5 ? "Approved" : "Declined"),
        "The 50 probabilities add up to " +
          fmt(score * 50) +
          ". Divide by 50 to get " +
          pct(score) +
          ".",
        "# Average the individual tree outputs for this row.\nprobs = " +
          JSON.stringify(p) +
          "\nprint(sum(probs)/len(probs))",
      );
    },
  );
  lesson(
    "Compare",
    "Can four examples pick a winner?",
    "Compare a majority-class baseline, logistic regression, a decision tree and a forest on the same four validation applications.",
    "F1 measures how well each identifies approvals. The baseline always predicts the most frequent class. Here the training classes tie, so it chooses class 0.",
    "Select a model to inspect its score. What extra evidence would you want before trusting the result?",
    "Same split · four classifiers",
    [pick("Inspect", ["Baseline", "Logistic", "Tree", "Forest"], 3)],
    ([i]) =>
      output(
        table(
          "Model|Validation F1",
          [
            "Majority",
            "Logistic regression",
            "Decision tree",
            "Random forest",
          ].map((x, j) => [x, D.arena[j].toFixed(2)]),
          i,
        ),
        i
          ? "Three models tie. Four validation rows are too few to establish which works best on new data."
          : "It misses both approved examples. Recall and F1 are zero.",
        demo(
          trees,
          '# Compare all four on the same rows.\nlab["demo_3_random_forest_and_model_comparison"]()',
        ),
      ),
  );
}
