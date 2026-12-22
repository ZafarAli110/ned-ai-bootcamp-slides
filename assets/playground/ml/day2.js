{
  const emp = "01_imputing_encoding_scaling.py",
    pipeline = "02_pipeline_and_tuning.py",
    loan = "03_mini_loan_pipeline.py";
  topic(5, "features", "Prepare inputs", emp);
  lesson(
    "Missing",
    "Didn’t we clean data yesterday?",
    "Yes. Removing a % sign uses a fixed rule. Filling a blank with the middle value requires looking at other rows. Yesterday we used Pandas to remember the training medians.",
    "A scikit-learn <b>transformer</b> prepares inputs. For these eight employee records, SimpleImputer learns the median age and salary during fit. Transform reuses them without changing recorded values.",
    "Compare rows 3 and 4 before and after filling. The table shows the first four rows.",
    "Employee records · Demo 1",
    [pick("View", ["Raw", "Fill blanks"])],
    ([fill]) =>
      output(
        table(
          "Row|Age|Salary (PKR)|City",
          D.employees
            .slice(0, 4)
            .map(([a, s, c], i) => [
              i + 1,
              a ?? (fill ? D.medians[0] : "?"),
              s ?? (fill ? D.medians[1] : "?"),
              c,
            ]),
        ),
        fill
          ? "Row 3 receives age 31. Row 4 receives PKR 140,000. These estimates come from the seven known values in each column."
          : "A blank does not mean zero. Learn the replacement from training rows only.",
        demo(
          emp,
          '# The demonstration treats the eight rows as training data.\nlab["demo_1_impute_and_encode"]()',
        ),
      ),
  );
  const cities = D.prep[4],
    flags = (name) => cities.map((c) => Number(c === name));
  lesson(
    "City",
    "How can a model multiply by Karachi?",
    "A city name can be perfectly clean and still be unusable in a formula. Numbering cities 1, 2 and 3 would force equal steps between unrelated places.",
    "<b>One-hot encoding</b> asks one yes-or-no question per known city. A 1 means yes. The model can then learn a weight for each column.",
    "Select Karachi. Read the column names in order. Then try Quetta, which the encoder never saw.",
    "City → three numeric columns",
    [pick("City", ["Karachi", "Lahore", "Islamabad", "Quetta"])],
    ([i]) => {
      const name = ["Karachi", "Lahore", "Islamabad", "Quetta"][i],
        row = flags(name);
      return output(
        table(cities.join("|"), [row]) + stat("[" + row.join(", ") + "]", name),
        i === 3
          ? "With handle_unknown set to ignore, an unseen city gives three zeros. It has no dedicated weight."
          : "The 1 selects the " +
              name +
              " weight. The other weights contribute zero.",
        demo(
          emp,
          'import pandas as pd\nfrom sklearn.preprocessing import OneHotEncoder\nenc = OneHotEncoder(handle_unknown="ignore", sparse_output=False)\nenc.fit(lab["EMPLOYEES"][["city"]])\nprint(enc.categories_)\nprint(enc.transform(pd.DataFrame({"city":["' +
            name +
            '"]})))',
        ),
      );
    },
  );
  lesson(
    "Units",
    "Which shoppers buy in similar ways?",
    "An online shop wants to compare order counts and monthly spending. Shopper A made 5 orders and spent PKR 10,000. B made 6 and spent 15,000. C made 25 and spent 11,000.",
    "The shop first adds the two numerical gaps. The smaller total wins. This draft rule lets the units decide how much spending matters.",
    "Change rupees to thousands. Nothing about the purchases changed. Try scaling each gap by its range.",
    "Three-shopper slide example",
    [pick("Units", ["PKR", "PKR thousands", "Scaled"])],
    ([i]) => {
      const x = i === 2 ? 20 : 1,
        y = [1, 1000, 5000][i],
        a = 1 / x + 5000 / y,
        b = 20 / x + 1000 / y;
      return output(
        table(
          "Gap from A|Orders|Spend|Sum",
          [
            ["B", 1 / x, 5000 / y, fmt(a)],
            ["C", 20 / x, 1000 / y, fmt(b)],
          ],
          a < b ? 0 : 1,
        ),
        (a < b ? "B" : "C") +
          " is closer under this rule. " +
          (i === 2
            ? "Orders span 20 and spending spans PKR 5,000. Dividing by those ranges puts both gaps on the same scale."
            : "Should a different currency unit change the match?"),
        "# Gaps from shopper A in the slides.\nfor orders, spend in [(1,5000),(20,1000)]:\n    print(orders / " +
          x +
          " + spend / " +
          y +
          ")",
      );
    },
  );
  lesson(
    "Scalers",
    "How do two scalers differ?",
    "Min–max scaling (normalization here) subtracts the smallest value and divides by the range. The smallest training value becomes 0 and the largest becomes 1.",
    "Standardization subtracts the average and divides by the standard deviation, a measure of spread. Zero means average. Negative means below average.",
    "Switch between employees in the Python table. Compare age and salary after filling missing values.",
    "Employee comparison · Demo 2",
    [
      range("Employee row", 1, D.employees.length, 1),
      pick("Method", ["Min–max", "Standardize"]),
    ],
    ([r, z]) => {
      const rows = [0, 1].map((i) => {
        const a = D.employees.map((row) => row[i] ?? D.medians[i]),
          base = z ? mean(a) : Math.min(...a),
          div = z
            ? Math.sqrt(mean(a.map((x) => (x - base) ** 2)))
            : Math.max(...a) - base;
        return [
          i ? "Salary" : "Age",
          a[r - 1],
          fmt(base),
          fmt(div),
          fmt((a[r - 1] - base) / div),
        ];
      });
      return output(
        table("Input|Value|Subtract|Divide by|Result", rows),
        z
          ? "Use this when comparing distances across different units. Scaling does not guarantee that every feature is useful."
          : "For age the range is 42 − 24 = 18 years. A future value outside the training range can scale beyond 0 or 1.",
        demo(
          emp,
          '# Fit both scalers on the filled employee table.\nlab["demo_2_scaling_and_model_families"]()',
        ),
      );
    },
  );
  lesson(
    "Create",
    "Can we build a useful new input?",
    "A shop can learn more about a customer by dividing monthly spending by the number of orders in that month. This is <b>feature engineering</b>.",
    "An input must be available when the model runs. Feature selection means choosing which inputs to keep. Check new features against the same validation rows.",
    "Try zero orders. Can we still calculate a per-order average?",
    "Monthly purchases · slide example",
    [
      range("Orders this month", 0, 25, 5),
      range("Monthly spend (PKR)", 0, 20000, 10000, 500),
    ],
    ([n, s]) =>
      output(
        stat(n ? "PKR " + fmt(s / n) : "Undefined", "Average spend per order"),
        n
          ? s +
              " ÷ " +
              n +
              " = " +
              fmt(s / n) +
              ". Compare shoppers with a similar monthly total."
          : "Division by zero is undefined. A positive spend with no orders also needs checking.",
        "# Use the same time period for both values.\norders, spend = " +
          n +
          ", " +
          s +
          "\nprint(spend / orders if orders else None)",
      ),
  );

  topic(5, "pipelines", "Pipelines", pipeline);
  const [med, mu, sigma, mode, names, coef] = D.prep;
  lesson(
    "Paths",
    "Which rule belongs to which column?",
    "A loan application contains income, credit and city. Filling numeric blanks with a median makes sense. A city has no numeric middle, so we use the most frequent city.",
    "A <b>pipeline</b> runs steps in order. A <b>ColumnTransformer</b> sends each column to the right steps and joins their results.",
    "Follow rows 2 and 10 from the 20-row project CSV. The inspection model uses all 20 rows. Validation comes later.",
    "Two preparation paths",
    [pick("Example", ["Row 2", "Row 10"], 1)],
    ([i]) => {
      const x = i ? [58, 605] : [50, med[1]],
        city = i ? mode : "Lahore";
      return output(
        table("Path|Received|After filling|Prepared", [
          [
            "Numbers",
            i ? "58, 605" : "50, blank",
            x.join(", "),
            scale(x, mu, sigma)
              .map((n) => fmt(n, 3))
              .join(", "),
          ],
          ["City", i ? "blank" : "Lahore", city, flags(city).join(", ")],
        ]),
        i
          ? "Karachi is the most frequent city. The flags follow Islamabad, Karachi, Lahore."
          : "The training median credit score is 650. Fill first, then standardize.",
        demo(
          loan,
          '# Inspect the fitted preparation step.\ndf,pipe,*_ = lab["train_and_tune"]()\nprint(pipe[0].transform(df.iloc[[' +
            (i ? 9 : 1) +
            ']].drop(columns="approved")))',
        ),
      );
    },
    loan,
  );
  lesson(
    "Predict",
    "Where did the city weight come from?",
    "The encoder supplies three flags. Logistic regression learns five weights from the recorded decisions, one for every prepared column, plus a bias.",
    "Multiply each input by its weight and add the bias. The sigmoid turns the total into a probability. The Karachi weight is a contribution to the score, not an approval percentage.",
    "Change the city while holding the two numbers fixed. The example is for learning how the model works, not for lending.",
    "Fitted pipeline · 20 fictional records",
    [
      range("Income (thousands of PKR)", 40, 130, 58),
      range("Credit score", 500, 800, 605, 5),
      pick("City", names, 1),
    ],
    ([x, y, i]) => {
      const row = [...scale([x, y], mu, sigma), ...flags(names[i])],
        z = linear(coef, row);
      return output(
        table(
          "Column|Prepared|Weight|Product",
          ["Income", "Credit", ...names].map((v, k) => [
            v,
            fmt(row[k], 3),
            fmt(coef[k], 3),
            fmt(row[k] * coef[k], 3),
          ]),
          2 + i,
        ),
        "Add the bias " +
          fmt(coef[5], 3) +
          " to get " +
          fmt(z, 3) +
          ". The model estimates <b>" +
          pct(sigmoid(z), 1) +
          "</b> for approval. City may encode unfair patterns. Audit before use.",
        demo(
          loan,
          'import pandas as pd\n_,pipe,*_ = lab["train_and_tune"]()\nrow = pd.DataFrame([[' +
            x +
            "," +
            y +
            ',"' +
            names[i] +
            '"]], columns=["income_k","credit","city"])\nprint(pipe[-1].coef_, pipe.predict_proba(row))',
        ),
      );
    },
    loan,
  );
  quiz(
    "Leakage",
    "What should happen on a new row?",
    "Yesterday’s imputer learned a median from training rows. A new application arrives with its credit score missing.",
    "Calling fit again would change the preparation rules. A fitted pipeline can reuse the same steps for every prediction.",
    "Choose how to handle the new application.",
    "Training and inference",
    flow("New row", "Saved preparation", "Model"),
    ["Fit again", "Predict directly"],
    [
      "A single blank row cannot supply a meaningful median. The saved model expects the original preparation.",
      "Yes. Calling predict on the fitted pipeline applies the stored transformations before making a prediction.",
    ],
    demo(
      loan,
      '# Reuse the fitted training rules.\ndf,pipe,*_ = lab["train_and_tune"]()\nprint(pipe.predict(df.iloc[[1]].drop(columns="approved")))',
    ),
    loan,
  );

  topic(5, "tuning", "Model tuning", pipeline);
  lesson(
    "Folds",
    "Could one split be lucky?",
    "One 80 / 20 split grades just four of the 20 applications. Changing those four could change the result.",
    "<b>Four-fold cross-validation</b> divides the rows into four groups of five. Each round fits a fresh pipeline on three groups and grades it on the fourth. Every row gets one turn.",
    "Select a round. Watch the training median change when a different group is set aside.",
    "20 rows · four rounds",
    [pick("Round", ["A", "B", "C", "D"])],
    ([i]) =>
      output(
        table(
          "Group|CSV row numbers|Role",
          D.folds.map(([ids], j) => [
            "ABCD"[j],
            ids.join(", "),
            j === i ? "Validate" : "Train",
          ]),
          i,
        ) + stat(D.folds[i][1], "Credit median from 15 training rows"),
        "Fitting on all 20 first would leak information from five validation rows. Logistic F1 for this round is " +
          D.logcv[i].toFixed(2) +
          ".",
        demo(
          pipeline,
          '# Each round learns fresh preparation rules.\nlab["demo_1_columntransformer_and_pipeline"]()',
        ),
      ),
  );
  lesson(
    "Grid",
    "Which tree settings should we try?",
    "The tree learns split points. We choose its depth limit and how many rows a final group must contain. These choices are <b>hyperparameters</b>.",
    "GridSearchCV compares every combination using the same folds. Four depths × two leaf sizes × four rounds gives 32 fits, plus a final fit with the selected settings.",
    "Pick a combination. Compare its four F1 scores and their average. Higher F1 means a better balance of precision and recall.",
    "Tree settings · 8 combinations",
    [
      pick("Maximum depth", ["1", "2", "3", "Unlimited"]),
      pick("Minimum rows per leaf", ["1", "2"]),
    ],
    ([i, j]) => {
      const a = D.grid[2 * i + j].slice(2);
      return output(
        a.map((s, k) => bar("Fold " + "ABCD"[k], s, s.toFixed(2))).join("") +
          stat(mean(a).toFixed(2), "Mean validation F1"),
        "All eight settings tie here. The search reports the first one. A tie cannot establish that one depth is better.",
        demo(
          pipeline,
          '# model__max_depth selects the setting on the model step.\nlab["demo_2_gridsearch_tuning"]()',
        ),
      );
    },
  );
  lesson(
    "Compare",
    "Did tuning beat the simpler model?",
    "With only 20 rows, compare all four folds. The best tree from a grid is only the best among the settings tried.",
    "For a larger grid, RandomizedSearchCV tries a random sample of settings. Either way, reserve separate test data for a final independent estimate.",
    "Switch between the two pipelines. Which would you investigate further?",
    "Loan pipeline project",
    [pick("Pipeline", ["Logistic", "Tuned tree"])],
    ([i]) => {
      const s = i ? D.grid[0].slice(2) : D.logcv;
      return output(
        table("Round|A|B|C|D", [["F1", ...s.map((v) => v.toFixed(2))]]) +
          stat(mean(s).toFixed(2), "Mean F1"),
        "Logistic regression scores higher on these folds. These results are too small to justify real decisions.",
        demo(
          loan,
          '# Compare using identical folds.\n_,_,log_f1,search = lab["train_and_tune"]()\nprint(log_f1, search.best_score_)',
        ),
      );
    },
    loan,
  );
  const shopper = "01_kmeans_basics.py",
    segment = "02_mini_shopper_segments.py";
  topic(6, "clustering", "K-Means", shopper);
  quiz(
    "Labels",
    "What if nobody supplied the answers?",
    "A shop recorded spending and orders for 15 shoppers. No one assigned a shopper type. We want to discover customers with similar habits.",
    "Learning from known answers is supervised learning. Finding structure in inputs alone is <b>unsupervised learning</b>. A group of similar rows is called a cluster.",
    "Which task can we do without any extra records?",
    "First three shoppers",
    table(
      "Shopper|PKR per month|Orders in 90 days",
      D.shoppers.slice(0, 3).map(([s, n], i) => ["S0" + (i + 1), s, n]),
    ),
    ["Predict returns", "Group shoppers"],
    [
      "To learn who returns, we would need recorded return visits.",
      "Correct. K-Means uses the two measurements to form groups. We choose how many groups, called k.",
    ],
    demo(
      shopper,
      '# No target column is needed.\nprint(lab["SHOPPERS"].head())',
    ),
  );
  lesson(
    "Centres",
    "Move two centres by hand",
    "Start with four shoppers who placed 1, 3, 8 and 10 orders. We’ll use only order count this time. Set k to 2 and put the centres at 1 and 8.",
    "K-Means assigns each shopper to the nearest centre, then moves each centre to the average of its members. It repeats until the groups settle.",
    "Step through the four stages. Before moving the centres, work out each average.",
    "Four shoppers · slide example",
    [pick("Step", ["Start", "Assign", "Move", "Repeat"])],
    ([i]) => {
      const c = i < 2 ? [1, 8] : [2, 9],
        colors = ["--violet", "--green"];
      const visual =
        '<svg viewBox="0 0 456 158" role="img" aria-label="Order counts 1, 3, 8, 10. Centres at ' +
        c.join(" and ") +
        '"><path d="M25 75H435" stroke="var(--sub)"/>' +
        [1, 3, 8, 10]
          .map(
            (v, j) =>
              dot(25 + v * 38, 75, 10, i ? colors[j >> 1] : "--sub") +
              '<text x="' +
              (25 + v * 38) +
              '" y="111" text-anchor="middle">' +
              v +
              "</text>",
          )
          .join("") +
        c
          .map(
            (v, j) =>
              '<text x="' +
              (25 + v * 38) +
              '" y="26" text-anchor="middle">At ' +
              v +
              '</text><path d="M' +
              (25 + v * 38) +
              ' 58l-9 -18h18z" fill="var(' +
              colors[j] +
              ')"/>',
          )
          .join("") +
        '<text x="225" y="149" text-anchor="middle">Orders in 90 days</text></svg>';
      return output(
        visual + legend("Dots = shoppers · Triangles = centres"),
        [
          "Which centre is closer to 3 orders?",
          "1 and 3 form one group. 8 and 10 form the other.",
          "(1 + 3) ÷ 2 = 2 and (8 + 10) ÷ 2 = 9.",
          "Nobody switches groups. These centres stay put.",
        ][i],
        "# Recalculate each centre from its assigned shoppers.\nfrom statistics import mean\nprint(mean([1,3]), mean([8,10]))",
      );
    },
  );
  const getGroups = (k, scaled = true) =>
    D.groups.find(([n, z]) => n === k && scaled === z);
  function scatter(g, extra) {
    const [k, , labels, centres] = g,
      colors = ["--violet", "--green", "--orange", "--ink", "--sub"];
    return (
      chart(
        36000,
        20,
        "Monthly spend (thousands of PKR)",
        "Orders in 90 days",
        (x, y) => {
          const points = D.shoppers
            .map(
              ([a, b], i) =>
                "<g><title>Shopper " +
                (i + 1) +
                " · Group " +
                labels[i] +
                " · PKR " +
                a +
                ", " +
                b +
                " orders</title>" +
                dot(x(a), y(b), 5.5, colors[labels[i]]) +
                "</g>",
            )
            .join("");
          return (
            points +
            centres
              .map(
                ([a, b], i) =>
                  '<circle cx="' +
                  x(a) +
                  '" cy="' +
                  y(b) +
                  '" r="13" fill="none" stroke="var(' +
                  colors[i] +
                  ')" stroke-width="2"/>',
              )
              .join("") +
            (extra
              ? '<path d="M' +
                x(extra[0]) +
                " " +
                y(extra[1]) +
                'm-8 -8l16 16m0 -16l-16 16" stroke="var(--ink)" stroke-width="3"/>'
              : "")
          );
        },
        1000,
      ) +
      legend(
        "Dots = shoppers · Rings = centres" +
          (extra ? " · × = new shopper" : ""),
      ) +
      table(
        "Group|Shoppers|Mean PKR|Mean orders",
        centres.map(([s, n], i) => [
          '<span style="color:var(' + colors[i] + ')">● ' + i + "</span>",
          labels.filter((x) => i === x).length,
          fmt(s),
          fmt(n, 1),
        ]),
      )
    );
  }
  const groupCode = (k) =>
    demo(
      segment,
      '# Inspect the groups in original units.\ndf,pipe,summary = lab["fit_shopper_clusters"](' +
        k +
        ")\nprint(summary)",
    );
  lesson(
    "Group",
    "What do the 15 shoppers have in common?",
    "Now use both columns. The script standardizes them so rupee amounts cannot overwhelm order counts. It then fits three groups using straight-line distance.",
    "Read spending across and order count up. The plot uses the original units. Each ring shows a group average, also called a centroid.",
    "Switch scaling off. Do the same shoppers stay together? Compare habits, since group numbers can change.",
    "15 shoppers · three centres",
    [pick("Preparation", ["Raw", "Standardized"], 1)],
    ([z]) =>
      output(
        scatter(getGroups(3, !!z)),
        "The groups happen to stay together here. Spending already separates these rows. Other datasets can change when we change units.",
        z
          ? groupCode(3)
          : demo(
              segment,
              '# Compare the same rows before scaling.\nfrom sklearn.cluster import KMeans\ndf,_,_ = lab["fit_shopper_clusters"]()\nprint(KMeans(3,random_state=42,n_init="auto").fit_predict(df[lab["FEATURES"]]))',
            ),
      ),
    segment,
  );
  lesson(
    "Choose k",
    "How many groups are useful?",
    "With two groups, customers with very different habits can end up together. With too many groups, a tiny difference may separate otherwise similar shoppers.",
    "Look for a choice you can describe using both measurements. Group numbers are names, not rankings. The script rounds average order counts to whole numbers.",
    "Compare 2, 3 and 4 as in Demo 2. Which group splits when you go from 3 to 4?",
    "Compare the Python groups",
    [pick("Number of groups", ["2", "3", "4"], 1)],
    ([i]) =>
      output(
        scatter(getGroups(i + 2)),
        [
          "Low and high spending shoppers share a group.",
          "The most frequent group averages 14 orders and PKR 12,760 per month.",
          "The highest spending group splits. Would that change what the shop does?",
        ][i],
        groupCode(i + 2),
      ),
    segment,
  );
  lesson(
    "Check",
    "What do the two scores measure?",
    "<b>Inertia</b> adds squared distances to each centre. A sharp bend where further reductions become small is called the elbow.",
    "<b>Silhouette</b> compares closeness to one’s own group with closeness to another group. Near 1 means clear separation. Near 0 suggests overlap.",
    "Extend the Python demo to k = 5. Find the elbow and the strongest separation.",
    "Optional check · standardized rows",
    [range("Number of groups", 2, 5, 3)],
    ([k]) =>
      output(
        table(
          "k|Inertia|Silhouette",
          D.groups.filter((g) => g[1]).map((g) => [g[0], fmt(g[4]), fmt(g[5])]),
          k - 2,
        ),
        "Three groups give a sharp drop in inertia and the highest silhouette on these 15 shoppers. These are clues, not proof of a correct k.",
        groupCode(k) +
          '\nfrom sklearn.metrics import silhouette_score\nX = pipe[0].transform(df[lab["FEATURES"]])\nprint(pipe[-1].inertia_,silhouette_score(X,df["group"]))',
      ),
    segment,
  );
  lesson(
    "New shopper",
    "Where does a new shopper belong?",
    "The fitted pipeline keeps both the scaler and the three centres. A new shopper goes through that same scaler before we find the closest centre.",
    "The × marks the new shopper. The original groups stay fixed during prediction.",
    "Start with PKR 13,000 and 14 orders. Move the shopper near another ring.",
    "Shopper Segmenter",
    [
      range("Monthly spending (PKR)", 1000, 35000, 13000, 500),
      range("Orders in 90 days", 1, 19, 14),
    ],
    (v) => {
      const g = getGroups(3),
        dist = g[3].map((c) =>
          Math.hypot(...v.map((x, j) => (x - c[j]) / D.shopScale[1][j])),
        );
      return output(
        scatter(g, v),
        "Closest is <b>group " +
          dist.indexOf(Math.min(...dist)) +
          "</b>. Distances after scaling (groups 0, 1, 2) are " +
          dist.map((x) => fmt(x)).join(", ") +
          ".",
        groupCode(3) +
          "\nimport pandas as pd\nrow = pd.DataFrame([" +
          JSON.stringify(v) +
          '], columns=lab["FEATURES"])\nprint(pipe.predict(row))',
      );
    },
    segment,
  );

  const saved = "01_train_save_and_predict.py",
    audit = "02_responsible_ml_audit.py",
    inspect = "03_mini_responsible_audit.py";
  topic(7, "inference", "Save & predict", saved);
  lesson(
    "Training",
    "Does every request need a new model?",
    "Training uses recorded decisions to learn a rule. <b>Inference</b> uses that rule to predict for a new request. This chapter uses a smaller loan table with income and credit only.",
    "Training also learns the average and spread for both columns. The model expects future values to use those same units.",
    "Switch roles. Which step needs past decisions?",
    "One pipeline · two jobs",
    [pick("Job", ["Train", "Predict"])],
    ([i]) =>
      output(
        i
          ? flow("New row", "Saved scaler", "Saved weights", "Chance")
          : flow("Past rows", "Fit scaler", "Fit model", "Save both"),
        i
          ? "A new row only needs inputs. Reuse the learned numbers."
          : "Training needs both inputs and recorded decisions. Save the entire pipeline for later.",
        '# In the chapter folder, run the save and reload example.\nimport runpy\nrunpy.run_path("' +
          saved +
          '", run_name="__main__")',
      ),
  );
  lesson(
    "Save",
    "Why save the whole pipeline?",
    "Joblib writes the fitted Python objects to a file. After a restart we can load the scaler and model together. Only load files you trust.",
    "Compare what the same fitted model receives for income 48 thousand PKR and credit 560. Sending raw numbers to weights trained on standardized values changes the calculation.",
    "Try skipping the scaler. The same person gets a wildly different score.",
    "Reloaded pipeline · example request",
    [pick("Send to the model", ["Raw inputs", "Scaled inputs"], 1)],
    ([i]) => {
      const [m, s, w] = D.saved,
        x = [48, 560],
        row = i ? scale(x, m, s) : x,
        p = sigmoid(linear(w, row));
      return output(
        table("Field|Received|Model sees", [
          ["Income", 48, fmt(row[0])],
          ["Credit", 560, fmt(row[1])],
        ]) + stat(pct(p, 1), i ? "Saved pipeline" : "Incorrect preparation"),
        i
          ? "The loaded pipeline preserves the input units used during training."
          : "This is the wrong calculation. A confident result can still come from a broken input path.",
        '# First run 01_train_save_and_predict.py in this folder.\nimport joblib, pandas as pd\npipe = joblib.load("artifacts/loan_pipeline.joblib")\nrow = pd.DataFrame([[48,560]],columns=["income_k","credit_score"])\nprint(' +
          (i
            ? "pipe.predict_proba(row)"
            : "pipe[-1].predict_proba(row.to_numpy())") +
          ")",
      );
    },
  );
  lesson(
    "Validate",
    "What if income is negative?",
    "A model can calculate with impossible inputs. The Python application checks the data first. Income must be positive and credit must be between 300 and 850.",
    "These checks are written rules. Only a valid row reaches the model. Rejection of invalid input says nothing about whether the application would have been approved.",
    "Try the three incoming rows from the script. Which one stops before prediction?",
    "Input validation",
    [pick("Request", ["48k · 560", "110k · 735", "−20k · 700"])],
    ([i]) => {
      const [x, y] = [
          [48, 560],
          [110, 735],
          [-20, 700],
        ][i],
        [m, s, w] = D.saved,
        ok = x > 0 && y >= 300 && y <= 850;
      return output(
        flow("PKR " + x + "k", "Credit " + y, ok ? "Valid" : "Stop") +
          (ok
            ? stat(
                pct(sigmoid(linear(w, scale([x, y], m, s))), 1),
                "Toy approval probability",
              )
            : ""),
        ok
          ? "The row passed both checks. The saved model can now estimate a probability."
          : "Income must be above zero. Correct the request before calling the model.",
        demo(
          saved,
          '# Validate before prediction.\nrow = {"income_k":' +
            x +
            ',"credit_score":' +
            y +
            '}\nprint(lab["is_valid_loan"](row))',
        ),
      );
    },
  );
  topic(7, "inspection", "Audit a model", audit);
  quiz(
    "Privacy",
    "What should we leave out?",
    "A delivery team has 12 completed orders. It wants to check whether late warnings worked equally well in the North and South.",
    "The audit needs a zone, the actual result and the warning. A customer phone number can identify a person and adds nothing to this comparison.",
    "Which column should we drop before analysis?",
    "Audit records · identifiers hidden",
    flow("Phone", "Zone", "Actual late?", "Warned?"),
    ["Phone", "Zone", "Actual result"],
    [
      "Yes. Keep personal identifiers out of model inputs and reports.",
      "Keep the zone for this group check. It does not have to enter the model.",
      "We need actual outcomes to count missed warnings.",
    ],
    demo(
      audit,
      '# Remove the identifier before reporting.\nsafe = lab["AUDIT_DATA"].drop(columns="customer_phone")\nprint(safe.head())',
    ),
  );
  lesson(
    "Recall",
    "Who missed the warning?",
    "An overall score can hide a gap. Recall asks how many late orders received a warning. We are auditing the stored warnings from the file.",
    "Check each zone separately. Six records per zone can reveal a reason to investigate, but cannot establish the cause of the gap.",
    "Switch from all orders to each zone. Count the late orders that received no warning.",
    "Recorded warnings · 12 orders",
    [pick("Zone", ["All", "North", "South"])],
    ([i]) => {
      const rows = D.audit.filter(
          (r) => !i || r[0] === ["All", "North", "South"][i],
        ),
        m = metrics(
          rows.map((r) => r[1]),
          rows.map((r) => r[2]),
        );
      return output(
        matrix(m) + stat(pct(m.recall), "Recall · Yes means late"),
        m.tp +
          " of " +
          (m.tp + m.fn) +
          " late orders received a warning. " +
          m.fn +
          " were missed.",
        demo(
          audit,
          '# Compare overall recall with recall by zone.\nlab["main"]()',
        ),
      );
    },
  );
  lesson(
    "Live check",
    "Can the new model handle this row?",
    "The mini project also fits a new model on distance and rain. It predicts late delivery. This is separate from the recorded warnings used for the zone audit.",
    "An incoming distance must be greater than zero and at most 50 km. A probability alone does not tell us whether a prediction was right.",
    "Try −5 km. Then enter a valid distance and change the weather.",
    "Audit project · new order",
    [range("Distance (km)", -5, 51, 6, 0.5), pick("Rain", ["No", "Yes"], 1)],
    (v) => {
      const [m, s, w] = D.auditModel,
        ok = v[0] > 0 && v[0] <= 50;
      return output(
        ok
          ? stat(
              pct(sigmoid(linear(w, scale(v, m, s))), 1),
              "Estimated chance of delay",
            )
          : stat("Invalid distance", "Prediction blocked"),
        ok
          ? "This small teaching model learned from all 12 orders. It has no independent test score."
          : "Check for a missing or incorrect distance before asking for a prediction.",
        demo(
          inspect,
          '# Check the same rule as the web app.\nprint(lab["is_valid_order"](' +
            v.join(",") +
            "))",
        ),
      );
    },
    inspect,
  );
  lesson(
    "Drift",
    "Did the inputs change, or the results?",
    "<b>Data drift</b> means the incoming data has changed. <b>Performance drift</b> means the model’s measured quality has changed. To measure recall we must wait for actual delivery times.",
    "In this illustration, start with the audit’s four catches among six late orders. Change the share of rainy orders and the number of catches independently.",
    "Increase rain only. Does that prove the model is worse?",
    "What-if exercise · 12 orders",
    [
      range("Rainy orders", 0, 12, 6),
      range("Warnings among 6 late orders", 0, 6, 4),
    ],
    ([rain, hits]) =>
      output(
        bar("Rain before", 0.5) +
          bar("Rain now", rain / 12) +
          bar("Recall before", 4 / 6) +
          bar("Recall now", hits / 6),
        (rain !== 6
          ? "The input mix changed. "
          : "Rain frequency is unchanged. ") +
          (hits === 4
            ? "Recall stayed the same."
            : "Recall changed. Investigate more batches before drawing conclusions."),
        '# Compare rates in this simulated batch.\nprint("Rain share",' +
          rain +
          '/12)\nprint("Recall",' +
          hits +
          "/6)",
      ),
    inspect,
  );

  const cap = "train.py",
    namesIQ = ["Baseline", "Logistic", "Tree", "Forest"];
  const deliveryStats = (i, t) =>
    metrics(
      D.delivery[0],
      D.delivery[i + 1].map((x) => x >= t),
    );
  const validateStarter = `# Recreate the unmodified starter's logistic validation run.
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score
from pipeline import SAFE_FEATURES, build_pipeline
df = pd.read_csv("data/delivery_orders.csv")
def hold_out(rows, fraction):
    return train_test_split(rows, test_size=fraction,
        stratify=rows["is_late"], random_state=42)
pool, test = hold_out(df, 0.20)
train, val = hold_out(pool, 0.25)
pipe = build_pipeline().fit(train[SAFE_FEATURES], train["is_late"])
X_val, y_val = val[SAFE_FEATURES], val["is_late"]
`;
  topic(8, "deliveryiq", "DeliveryIQ", cap);
  quiz(
    "Checkout",
    "Should we warn the customer?",
    "DeliveryIQ estimates the chance that an order will arrive late. A warning must go out at checkout. The project has 300 completed orders and six new requests.",
    "Use the estimate available when the customer ordered. The actual preparation time and total delivery time are only known later.",
    "Which time could we safely use as an input?",
    "Five inputs · one warning",
    flow("Distance + items", "Estimated prep", "Rain + peak hour", "Late?"),
    ["Estimated prep", "Actual prep", "Total wait"],
    [
      "Yes. The starter has five safe fields. Try adding estimated prep plus 2 minutes per kilometre as a sixth feature.",
      "The kitchen has not finished at checkout.",
      "Total wait would reveal the outcome.",
    ],
    "# Run from the starter folder.\nfrom pipeline import SAFE_FEATURES\nprint(SAFE_FEATURES)",
    "pipeline.py",
  );
  lesson(
    "Compare",
    "Which rule should we save?",
    "The unmodified starter fits four candidates on 180 rows, compares them on the same 60 validation rows and reserves 60 test rows. It selects the trained model with the highest validation F1.",
    "Precision measures how many warnings were justified. Recall measures how many delays got a warning. F1 balances both. The baseline always predicts on time.",
    "Check each candidate before choosing. Your results may change after you complete the project tasks.",
    "Starter · validation results",
    [pick("Candidate", namesIQ, D.winner)],
    ([i]) => {
      const m = deliveryStats(i, 0.5);
      return output(
        table(
          "Model|Precision|Recall|F1",
          namesIQ.map((n, j) => {
            const q = deliveryStats(j, 0.5);
            return [
              n,
              q.precision.toFixed(2),
              q.recall.toFixed(2),
              q.f1.toFixed(2),
            ];
          }),
          i,
        ),
        namesIQ[i] +
          " catches " +
          m.tp +
          " of " +
          (m.tp + m.fn) +
          " delays at the default cutoff. " +
          namesIQ[D.winner] +
          " wins in the starter.",
        "# Run train.py from the starter folder to fit and save.\nfrom train import train_and_save\nprint(train_and_save())",
      );
    },
  );
  lesson(
    "Threshold",
    "What changes if we warn earlier?",
    "Here we replay the selected model’s 60 validation probabilities. Lowering the cutoff warns more customers, including some whose deliveries arrive on time.",
    "Choose a cutoff on validation data. Keep the test set separate until model and cutoff choices are final.",
    "Compare 0.50 and 0.35. How many extra delays do we catch? How many more false alarms do we send?",
    "Late warnings · validation",
    [range("Warn at or above", 0.05, 0.95, 0.5, 0.05)],
    ([t]) => {
      const m = deliveryStats(D.winner, t);
      return output(
        matrix(m) + scores(m),
        m.tp +
          " late orders caught · " +
          m.fn +
          " missed · " +
          m.fp +
          (m.fp === 1
            ? " false alarm. Yes means late."
            : " false alarms. Yes means late."),
        validateStarter +
          "# Only validation rows influence this decision.\nprobs = pipe.predict_proba(X_val)[:, 1]\nwarnings = probs >= " +
          t +
          "\nprint(f1_score(y_val, warnings))",
      );
    },
  );
  lesson(
    "Importance",
    "Which input did the model rely on?",
    "Shuffle one validation column so its values belong to different orders. Keep the trained logistic model and every other column unchanged.",
    "If F1 drops, the model depended on that input for these rows. One shuffle cannot prove cause. Two similar inputs can also hide each other’s importance.",
    "Try estimated prep and distance. Which shuffle lowers F1 more?",
    "Permutation importance · one shuffle",
    [pick("Shuffle", ["Distance", "Items", "Prep", "Rain", "Peak"], 2)],
    ([i]) => {
      const [col, before, after] = D.importance[i];
      return output(
        bar("Original F1", before, before.toFixed(2)) +
          bar("Shuffled F1", after, after.toFixed(2)),
        col +
          " · F1 drop " +
          (before - after).toFixed(2) +
          ". A fixed random seed makes this shuffle repeatable.",
        validateStarter +
          '# Shuffle one column on validation rows.\nchanged = X_val.copy()\ncol = "' +
          col +
          '"\nchanged[col] = X_val[col].sample(frac=1,random_state=42).to_numpy()\nprint(f1_score(y_val,pipe.predict(changed)))',
      );
    },
  );
  lesson(
    "Predict",
    "Would this new customer get a warning?",
    "These six checkout requests come from new_orders.csv. The starter checks each request and reuses the saved pipeline. None of the six has a recorded outcome.",
    "Inspect the late probability and compare it with the warning cutoff. We cannot calculate accuracy until the orders arrive.",
    "Switch between the six orders. Try changing the cutoff without changing the prediction.",
    "DeliveryIQ · batch prediction",
    [
      range("New order", 1, 6, 1),
      range("Warning cutoff", 0.01, 0.99, 0.35, 0.01),
    ],
    ([n, t]) => {
      const [km, count, prep, rain, peak] = D.newOrders[n - 1],
        p = D.fresh[n - 1];
      return output(
        table("Trip|Items|Prep|Rain|Peak", [
          [
            km + " km",
            count,
            prep + " min",
            rain ? "Yes" : "No",
            peak ? "Yes" : "No",
          ],
        ]) + stat(pct(p, 2), p >= t ? "Send a warning" : "No warning"),
        "The probability stays fixed for this order. The cutoff controls the message.",
        '# After training the starter, use its input checks.\nimport pandas as pd\nfrom predict import score_order\nrows = pd.read_csv("data/new_orders.csv")\nprint(score_order(rows.iloc[' +
          (n - 1) +
          "].to_dict(), threshold=" +
          t +
          "))",
      );
    },
    "predict.py",
  );
  quiz(
    "Model card",
    "What should the next engineer know?",
    "A <b>model card</b> records the intended use, training data, evaluation results and limits of a model. DeliveryIQ needs one before someone relies on it.",
    "The starter has a small fictional dataset. Record the model and cutoff you actually used, how you split the rows and what happens when a warning is wrong.",
    "Which claim can you support with the validation results?",
    "DeliveryIQ · final review",
    flow("Use", "Data", "Evidence", "Limits"),
    ["Always right", "Validation F1", "Causes delays"],
    [
      "No model can guarantee arrival times.",
      "Yes. Record the split, cutoff and F1 together. Add a limitation and a plan to check real delivery outcomes.",
      "A correlation in the data cannot establish what caused a delay.",
    ],
    '# Inspect the fields to complete for your own model.\nfrom pathlib import Path\nprint(Path("MODEL_CARD.md").read_text(encoding="utf-8"))',
  );
}
