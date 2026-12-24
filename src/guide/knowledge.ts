import { course, team, intro, certification } from "./course";
import labs from "./labs.json";
export type Entry = {
  title: string;
  answer: string;
  lab?: string;
  match?: RegExp;
  module?: number;
};
const metrics =
  "Actual marks are 60, 70 and 80. Predictions are 62, 70 and 78. Prediction minus actual gives +2, 0 and −2 marks.";
const mae =
  "Mean absolute error (MAE) averages miss sizes. (2 + 0 + 2) ÷ 3 = 1.33 marks.";
const mse =
  "Mean squared error (MSE) averages squared misses. (4 + 0 + 4) ÷ 3 = 2.67 marks². Squaring gives a large miss more weight.";
const r2 =
  "R² (R squared) compares squared misses with always guessing the mean of these actual scores, 70. That reference misses by 10, 0 and −10, giving 100 + 0 + 100 = 200. The model scores 1 − 8 ÷ 200 = 0.96. It removes 96% of that squared error. This is not accuracy. Zero ties the reference and a negative score does worse.";
const examples: [string, string, string, RegExp][] = [
  [
    "MAE vs MSE vs R²",
    [metrics, mae, mse, r2].join("\n\n"),
    "ml#regression-4",
    /^(?:regression metrics|(?:compare )?(?:mae|mse|rmse|r2)(?: (?:and |vs |versus )?(?:mae|mse|rmse|r2))+)$/,
  ],
  [
    "What is prediction error?",
    metrics +
      " A positive error here means the estimate was too high. A negative error means it was too low. Adding the three errors gives zero, even though two predictions missed.",
    "ml#regression-4",
    /^(?:an? |prediction |model |signed |absolute )?errors?(?: in (?:ml|machine learning|regression))?$/,
  ],
  [
    "What is a loss function?",
    "A loss function turns a prediction and the observed answer into a number that measures the penalty for a mistake. Training adjusts weights to reduce that penalty.\n\nThe playground predicts 12 when the actual answer is 10. Signed error = 12 − 10 = +2. Squared loss = 2 × 2 = 4. Predicting 8 gives −2 and the same loss of 4. MSE averages these squared losses over examples.",
    "dl#backprop",
    /^(?:a )?(?:training |validation |squared )?loss(?: functions?)?(?: in (?:ml|deep learning|machine learning))?$|error.*loss|loss.*error/,
  ],
  [
    "What is MAE?",
    metrics + " " + mae,
    "ml#regression-4",
    /^(?:mae|mean absolute error)$/,
  ],
  [
    "What is MSE?",
    metrics +
      " " +
      mse +
      " Compare misses of 2, 2, 2 minutes with 0, 0, 6. Both have MAE 2 minutes, but MSE rises from 4 to 12 minutes².",
    "ml#regression-5",
    /^(?:mse|mean squared error)$/,
  ],
  [
    "What is RMSE?",
    metrics +
      " " +
      mse +
      " Root mean squared error takes the square root of 8 ÷ 3. That returns the score to marks, about 1.63.",
    "ml#regression-4",
    /^(?:rmse|root mean squared error)$/,
  ],
  [
    "What is R²?",
    metrics + " The squared misses total 4 + 0 + 4 = 8. " + r2,
    "ml#regression-6",
    /^r2(?: score)?$|^coefficient of determination$/,
  ],
  [
    "What is a confusion matrix?",
    "A confusion matrix counts the outcomes of a classifier. In this exercise rows show what really happened. Columns show what the filter predicted.\n\nOf 8 normal emails, 7 passed and 1 was wrongly flagged. Of 2 spam emails, 1 passed and 1 was caught. That makes 8 correct out of 10. Yet the filter caught only half of the spam. Inspect email 8 (false alarm) and email 10 (missed spam).",
    "ml#evaluation-2",
    /^(?:a |the )?confusion (matrix|matrices)(?: in (ml|classification))?$/,
  ],
  [
    "Precision and recall",
    "Precision asks how many alerts were correct. The filter flags two messages and one is spam, so precision is 1 ÷ 2. Recall asks how much real spam was caught. It catches one of two spam messages, so recall also equals 1 ÷ 2. Now flag every email. Recall rises to 100% but precision drops to 20%.",
    "ml#evaluation-3",
    /^(?:precision|recall)(?: (?:and|vs|versus) (?:precision|recall))?$/,
  ],
  [
    "What is overfitting?",
    "The model learns details of its training examples that do not carry over to new examples. When training loss falls but validation loss starts rising, compare checkpoints on the same validation rows.",
    "dl#curves",
    /^overfitting$/,
  ],
  [
    "What is cosine similarity?",
    "Imagine two viewers rate two genres [2, 1] and [4, 2]. Both favour the first genre by the same ratio. Cosine similarity compares direction. Here the matching direction gives 1. Search systems can use this idea to rank passages by similarity to a question.",
    "",
    /^cosine similarity$/,
  ],
  [
    "What is a neural network?",
    "Imagine guessing how long a delivery takes. A neural network is a set of connected calculations that learns from examples. Each small calculation is called a neuron. One group of neurons passes its results to the next group, called a layer.\n\nDistance and kitchen time → neurons → predicted minutes\n\nSuppose the network predicts 25 minutes and the order actually takes 30. It guessed 5 minutes too low. During training, the computer measures mistakes like this across many orders and adjusts numbers called weights that control how strongly each input contributes. To see whether it learned a useful pattern, check orders it never trained on.",
    "dl#backprop",
    /^(?:a )?neural networks?$/,
  ],
  [
    "How does a neural network make a prediction?",
    "Imagine predicting delivery time. A neuron combines numbers. Each weight controls how much one input contributes. Here we choose simple weights so you can check the arithmetic. A trained network would learn them from examples.\n\n```text\nRide   3 km × 4 min/km = 12 min\nPrep                   + 10 min\n                         ──────\nFirst neuron             22 min\nPacking                +  3 min\n                         ──────\nNext neuron              25 min\n```\n\nThe first neuron keeps a positive total and replaces a negative total with zero. The next neuron adds a fixed 3 minutes for packing. If the delivery actually took 30 minutes, prediction minus actual is 25 − 30 = −5 minutes. The prediction was 5 minutes too low.\n\nTry it. Keep everything else fixed and change the distance to 4 km. How many minutes does the prediction increase?",
    "dl#neuron",
    /^(?:how does a neural network (?:work|make a prediction)|(?:a )?neural network (?:example|diagram))$/,
  ],
  [
    "What is regression?",
    "Regression learns from examples to predict a number. Suppose deliveries took 14 minutes at 1 km and 18 minutes at 2 km. A straight line through these points adds 4 minutes per extra kilometre. At 3 km it predicts 18 + 4 = 22 minutes. Check the prediction against new orders because traffic and kitchen time can change.",
    "ml#regression-4",
    /^(?:linear )?regression$/,
  ],
  [
    "What is classification?",
    "Classification puts an example into a category. Imagine a delivery is late when it takes more than 30 minutes. An order that took 28 minutes is on time. One that took 35 minutes is late. At checkout a classifier learns to predict the category from earlier orders using clues already known, like distance. It cannot use the actual delivery time for a new order.",
    "ml#evaluation-2",
    /^(?:binary )?classification$/,
  ],
  [
    "What is ReLU?",
    "ReLU is a rule applied to a number. If it is negative, return zero. Otherwise keep the number. For inputs −2, 0 and 3, the outputs are 0, 0 and 3. Draw those points and you see a bend at zero. Combining many such bends allows a neural network to learn patterns a single straight line cannot follow.",
    "dl#neuron",
    /^(?:a )?(?:relu|rectified linear unit)(?: activation)?(?: function)?$/,
  ],
  [
    "What is an embedding?",
    "An embedding represents something, such as a sentence, as a list of numbers. A model learns to put related meanings near each other. Imagine just two numbers measuring interest in comedy and action. Viewers [5, 1] and [4, 1] are closer to each other than to [1, 5]. In a real text embedding the numbers are learned and each position rarely has a simple label. A search system can use these distances to find a lesson even if you use different words.",
    "",
    /^(?:an? )?(?:text |word )?embeddings?$/,
  ],
  [
    "What is data leakage?",
    "A model gets a clue it could not use in real life. At checkout the estimate is known, but the actual cooking time will only be recorded later. Remove that future clue before comparing models.",
    "ml#foundations-7",
    /^(?:data|target) leakage$/,
  ],
  [
    "What is forward propagation?",
    "Forward propagation (the forward pass) sends input values forward through every layer of a neural network to produce predictions (raw logits) and a single loss number. It makes a prediction, but does not update any weights yet.",
    "dl#neuron",
    /^(?:forward propagation|forward pass)$/,
  ],
  [
    "What is backpropagation?",
    "Backpropagation works backward from the loss to the first layer using the chain rule so every weight and bias learns how much it contributed to the error. In PyTorch, calling `loss.backward()` runs backpropagation automatically across all layers, then `optimizer.step()` updates the weights.",
    "dl#backprop",
    /^(?:back ?propagation|backprop)$/,
  ],
  [
    "What is AdamW?",
    "AdamW is the standard starting optimizer in modern PyTorch. Like Adam, it adapts the learning step size per parameter using moving averages of past gradients; unlike plain Adam, AdamW applies weight decay cleanly outside the gradient step to gently shrink large weights and reduce overfitting.",
    "dl#backprop",
    /^(?:adamw|adam vs adamw|sgd vs adam|optimizers?)$/,
  ],
  [
    "What is transfer learning?",
    "Transfer learning starts from a model already trained on a large dataset (such as ResNet18 trained on 1.2M ImageNet photos) instead of random weights. You freeze the early feature layers (`requires_grad = False`), replace the final classifier head for your new classes, and optionally fine-tune the last block with a smaller learning rate.",
    "dl#cnn",
    /^(?:transfer learning|fine[- ]tuning|frozen backbone)$/,
  ],
  [
    "What is a Transformer?",
    "In Deep Learning (Module 4), a Transformer is a neural-network architecture built from self-attention and feed-forward blocks that processes all tokens in a sequence in parallel and lets each token attend to earlier context using Query, Key, and Value (Q/K/V) weights. (Note: in Module 3 scikit-learn, the lowercase word 'transformer' refers to a preprocessing step like `SimpleImputer` or `StandardScaler` with `.fit()` and `.transform()`, which is a different concept.)",
    "dl#attention",
    /^(?:a )?transformers?(?: architecture| model)?$/,
  ],
];
export const concepts: Entry[] = examples.map(
  ([title, answer, lab, match]) => ({ title, answer, lab, match }),
);
export const faq: Entry[] = [
  {
    title: "What is this bootcamp about?",
    answer:
      intro +
      " Lead Trainer Zafar Ali teaches the concepts and demonstrates code. Teaching Assistant Mehdi Abbas supports practice and project work.",
    match: /^(?:this |the )?(?:ai engineering )?bootcamp(?: about)?$/,
  },
  {
    title: "Who teaches the bootcamp?",
    answer:
      team.map((p) => p.role + " · " + p.name + " · " + p.email).join("\n") +
      "\nFind LinkedIn and GitHub in Guide → Teaching team.",
    match:
      /^who (?:is|are|teaches).*(?:trainer|teacher|instructor|assistant|ta|bootcamp|course)\b/,
  },
  {
    title: "Do I need prior programming experience?",
    answer:
      "We start with variables and a first script. If you already write Python, use Validate in Module 1, then try the ticket API challenge.",
  },
  {
    title: "What is the weekend schedule?",
    answer:
      "Saturday and Sunday run from 9:00 AM to 5:00 PM. Lunch and prayer are from 1:00 PM to 2:00 PM. Each module includes four trainer-led classes and a 150-minute TA project.",
  },
  {
    title: "Why learn Python before AI?",
    answer:
      "You will use Python to clean inputs, call a model, check the response and test edge cases. A ticket tracker is a small way to practise those skills.",
  },
  {
    title: "Why learn maths?",
    answer:
      "If two errors cancel, a model can look perfect. Learning to calculate a useful score helps you challenge that conclusion.",
  },
  {
    title: "When do we build agents?",
    answer:
      "Module 7 follows language models in Module 5 and retrieval in Module 6. You connect tools to an agent and test its permissions.",
  },
  {
    title: "What is AI-103?",
    answer:
      "AI-103 is Microsoft’s Developing AI Apps and Agents on Azure exam for " +
      certification +
      ". You practise in the technical modules and revisit all five domains in Module 12. Completing the bootcamp does not confer the certification.",
    match: /^(?:the )?(?:azure )?ai[ -]?103(?: exam| cert| certification)?$/,
  },
  {
    title: "Are vouchers or exam fees included?",
    answer:
      "Check the official enrollment notice or ask the program team. The syllabus describes preparation and does not confirm payment or voucher eligibility.",
  },
  {
    title: "How do I prepare for interviews?",
    answer:
      "Show a runnable project, a test case that failed and the fix. In Module 13, practise explaining the decision to a peer in two minutes.",
  },
  {
    title: "How does AI engineering differ from data science?",
    answer:
      "A data scientist may study patterns and test a model. An AI engineer also integrates the model into software, handles failures and monitors results. Many teams share these tasks.",
  },
  {
    title: "Will the course guarantee a job?",
    answer:
      "No placement is promised. Use the capstone to demonstrate a tested application and apply for roles that match your skills.",
  },
];
export const labEntries: Entry[] = labs.map((l) => ({
  title: l.title,
  answer: l.context + " " + l.explain + "\n\nTry it. " + l.task,
  lab: "ml" + l.route,
}));
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/r\s*(?:²|\^?2|[- ]squared)/g, "r2")
    .replace(/[?,.!]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function findAnswer(raw: string): Entry | undefined {
  const text = normalize(raw);
  const question = text
    .replace(
      /^(?:please )?(?:what is |what's |what are |explain |define |tell me about |diff(?:erence)? between |what is the difference between )/,
      "",
    )
    .replace(/ (?:please|in simple words)$/, "");
  const known = [...faq, ...concepts].find(
    (x) => normalize(x.title) === text || x.match?.test(question),
  );
  if (known) return known;
  const module = question.match(
    /^(?:the )?module (\d{1,2})(?: about| cover| details)?$/,
  );
  if (module) {
    const m = course[Number(module[1]) - 1];
    if (m)
      return {
        title: m.title,
        answer: m.summary + " " + m.why + " " + m.azure,
        module: m.n,
      };
  }
  if (/^(?:bootcamp |course )?(?:outline|curriculum|syllabus)$/.test(question))
    return {
      title: "Curriculum",
      answer: course.map((m) => m.n + ". " + m.title).join("\n"),
    };
  return labEntries.find((x) => normalize(x.title) === text);
}
