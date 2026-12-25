// Static visual explainer metadata and timed narration beats.
// Voice files are generated locally via ChatterboxTTS (`bun scripts/build-audio.ts`)
// into assets/audio/*.mp3 with exact timestamps written to src/guide/audio-timelines.json.

import timelinesRaw from "./audio-timelines.json";

export interface ExplainerBeat {
  id: string;
  label: string;
  say: string;
  caption: string;
}

export interface AudioTimelineEntry {
  duration: string;
  totalSec: number;
  beats: Array<{ id: string; start: number; end: number }>;
}

export interface VisualExplainer {
  id: string;
  module: number;
  title: string;
  summary: string;
  file: string;
  duration: string;
  totalSec: number;
  beats: ExplainerBeat[];
  transcript: string;
  timeline: Array<{ id: string; start: number; end: number }>;
}

const rawTopics: Array<{
  id: string;
  module: number;
  title: string;
  summary: string;
  beats: ExplainerBeat[];
}> = [
  {
    id: "neural-networks",
    module: 4,
    title: "Neural networks and ReLU",
    summary:
      "Weighted sums plus nonlinear activation switches bend a straight line into useful patterns.",
    beats: [
      {
        id: "neural-networks-0",
        label: "Inputs",
        say: "Think about predicting a QuickBite delivery time from two clues: distance in kilometers and kitchen prep time in minutes.",
        caption: "Inputs feed into a neuron: distance (km) and prep time (min).",
      },
      {
        id: "neural-networks-1",
        label: "Weighted sum",
        say: "A neuron multiplies each input by a learned weight, adds them together, and adds a bias. On its own, that only draws a straight line.",
        caption: "score = (w1 * distance) + (w2 * prep_time) + bias",
      },
      {
        id: "neural-networks-2",
        label: "ReLU gate",
        say: "Next, ReLU turns every negative number into zero while keeping positive numbers unchanged. That simple bend lets a model react to thresholds.",
        caption: "ReLU(x) = max(0, x) introduces a sharp nonlinear bend.",
      },
      {
        id: "neural-networks-3",
        label: "Layers",
        say: "Stacking layers with ReLU lets simple clues grow into complex shapes. Without activations, fifty layers collapse into one straight line.",
        caption: "Stacked nonlinear layers bend decision boundaries to fit real data.",
      },
    ],
  },
  {
    id: "gradient-descent",
    module: 4,
    title: "Gradient descent (3D loss valley)",
    summary:
      "Follow the slope downhill in parameter space, balancing step size with the learning rate.",
    beats: [
      {
        id: "gradient-descent-0",
        label: "Loss surface",
        say: "Picture your model error as a three dimensional bowl. High walls mean bad predictions; the bottom of the valley means low loss.",
        caption: "Every (weight, bias) pair sits at some height on the 3D loss surface.",
      },
      {
        id: "gradient-descent-1",
        label: "Slope",
        say: "You cannot see the whole valley at once, so you feel the slope right under your feet. That slope is the gradient pointing uphill.",
        caption: "The gradient points uphill; moving opposite goes downhill.",
      },
      {
        id: "gradient-descent-2",
        label: "Step rule",
        say: "We step opposite the slope: new weight equals old weight minus learning rate times gradient. Each update slides closer to the bottom.",
        caption: "new_w = old_w - learning_rate * gradient",
      },
      {
        id: "gradient-descent-3",
        label: "Learning rate",
        say: "A tiny learning rate crawls too slowly. A huge one overshoots and bounces up the walls. Watch the loss curve to pick a steady step size.",
        caption: "Too small crawls; too big overshoots; balanced settles smoothly.",
      },
    ],
  },
  {
    id: "backpropagation",
    module: 4,
    title: "Backpropagation: blame backward",
    summary:
      "Send the final error backward through the chain rule so every weight knows which way to move.",
    beats: [
      {
        id: "backpropagation-0",
        label: "Forward pass",
        say: "Inputs flow forward through every layer until the network makes a prediction, say forty minutes for a delivery.",
        caption: "Forward pass turns inputs into a prediction (40 min).",
      },
      {
        id: "backpropagation-1",
        label: "Loss",
        say: "If the real order took twenty five minutes, we get a fifteen minute error sitting at the very end of the network.",
        caption: "Actual = 25 min, Prediction = 40 min -> Error = 15 min.",
      },
      {
        id: "backpropagation-2",
        label: "Chain rule",
        say: "Backpropagation walks backward like a relay team. Each layer multiplies the incoming error by its local slope instead of redoing all the math.",
        caption: "Chain rule passes error signals backward layer by layer.",
      },
      {
        id: "backpropagation-3",
        label: "PyTorch step",
        say: "In PyTorch, loss dot backward computes every gradient at once. Always call optimizer dot zero grad before the next batch so old slopes clear out.",
        caption: "optimizer.zero_grad() -> loss.backward() -> optimizer.step()",
      },
    ],
  },
  {
    id: "tokenizer",
    module: 4,
    title: "Tokenizer: text to subword IDs",
    summary:
      "LLMs split raw text into reusable subword pieces and map every token to an integer ID.",
    beats: [
      {
        id: "tokenizer-0",
        label: "Raw text",
        say: "Language models do not read letters or sentences directly. They start with raw text such as the word unbelievable.",
        caption: "Raw input string enters the tokenizer before the model sees it.",
      },
      {
        id: "tokenizer-1",
        label: "Subwords",
        say: "A tokenizer splits unfamiliar words into common reusable pieces: un, believ, and able. Frequent words stay as a single token.",
        caption: "Subword splitting balances vocabulary size and meaning.",
      },
      {
        id: "tokenizer-2",
        label: "Token IDs",
        say: "Each subword piece looks up a fixed integer ID from the vocabulary table, turning text into a clean list of numbers.",
        caption: "['un', 'believ', 'able'] -> [403, 1842, 489] (illustrative IDs).",
      },
      {
        id: "tokenizer-3",
        label: "Why it matters",
        say: "Context limits and API costs count tokens, not words. That is also why models stumble when counting letters inside a single token.",
        caption: "Token count drives context windows, speed, and model quirks.",
      },
    ],
  },
  {
    id: "embeddings",
    module: 2,
    title: "Embeddings and cosine similarity (3D)",
    summary:
      "Plot words or orders as vectors in space and compare meaning by angle instead of length.",
    beats: [
      {
        id: "embeddings-0",
        label: "Numbers",
        say: "An embedding turns text, phones, or movies into a list of numbers representing coordinates in a shared space.",
        caption: "Each concept becomes a vector arrow starting at the origin.",
      },
      {
        id: "embeddings-1",
        label: "Neighborhoods",
        say: "Related ideas land near each other. Neural nets, backprop, and gradient descent cluster tightly, while SQL joins point somewhere completely different.",
        caption: "Similar meaning -> close direction in 3D/high-dimensional space.",
      },
      {
        id: "embeddings-2",
        label: "Cosine angle",
        say: "Cosine similarity measures the angle between two arrows, ignoring length. Small angle means high similarity near one.",
        caption: "Small angle -> cosine near +1; perpendicular -> cosine near 0.",
      },
      {
        id: "embeddings-3",
        label: "Real search",
        say: "That is how a short query like fill blank cells matches a longer guide paragraph about pandas imputation, even with different words.",
        caption: "Same direction math powers Phone Finder, NextWatch, and RAG.",
      },
    ],
  },
  {
    id: "attention",
    module: 4,
    title: "Attention: Query, Key, and Value",
    summary:
      "Compare a Query against every Key to focus a weighted spotlight on the right Values.",
    beats: [
      {
        id: "attention-0",
        label: "Query",
        say: "Think of a Query as what you are searching for right now, like a student asking which column controls delivery speed.",
        caption: "Query (Q): what the current token is looking for.",
      },
      {
        id: "attention-1",
        label: "Keys",
        say: "Every candidate item advertises a Key summarizing what it holds. We score how well the Query matches each Key using dot product similarity.",
        caption: "Key (K): label on each item scored against the Query.",
      },
      {
        id: "attention-2",
        label: "Softmax",
        say: "Softmax turns those raw match scores into positive weights that add up to one hundred percent, lighting up the strongest matches.",
        caption: "Softmax turns raw scores into a clean probability spotlight.",
      },
      {
        id: "attention-3",
        label: "Values",
        say: "Finally, we blend each item's Value using those attention weights. Relevant details shine through while noise fades away.",
        caption: "Output = sum(weight_i * Value_i).",
      },
    ],
  },
  {
    id: "self-attention",
    module: 4,
    title: "Self-attention: words talking to words",
    summary:
      "Inside one sentence, tokens attend to each other directly to resolve pronouns and context.",
    beats: [
      {
        id: "self-attention-0",
        label: "Sentence",
        say: "Read this sentence: The rider left the bag because it was heavy. As a human, you immediately know what the word it means.",
        caption: "Ambiguous pronoun: what does 'it' refer to?",
      },
      {
        id: "self-attention-1",
        label: "Comparing tokens",
        say: "In self-attention, the token it creates a Query and compares it against the Key of every other word in the exact same sentence.",
        caption: "Each word sends a Q against every word's K in parallel.",
      },
      {
        id: "self-attention-2",
        label: "Strong arc",
        say: "The match between it and bag lights up strongly, while rider and left stay dim. That bridge jumps across words in a single step.",
        caption: "High attention weight connects 'it' directly back to 'bag'.",
      },
      {
        id: "self-attention-3",
        label: "Multi-head",
        say: "Transformers run several attention heads in parallel so one head tracks pronouns, another tracks verbs, and another tracks location.",
        caption: "Multiple heads capture different relationships at once.",
      },
    ],
  },
  {
    id: "transformer-architecture",
    module: 4,
    title: "Transformer architecture end to end",
    summary:
      "How tokens, embeddings, self-attention, residuals, and feed-forward blocks stack into an LLM.",
    beats: [
      {
        id: "transformer-architecture-0",
        label: "Embed + Pos",
        say: "First, token IDs become embedding vectors, and positional information adds word order so the model knows rider left bag differs from bag left rider.",
        caption: "Token IDs -> Embeddings + Position encodings.",
      },
      {
        id: "transformer-architecture-1",
        label: "Attention block",
        say: "Next comes multi-head self-attention, letting every token gather context from earlier words in the sequence.",
        caption: "Multi-head self-attention mixes context across tokens.",
      },
      {
        id: "transformer-architecture-2",
        label: "Add, Norm, MLP",
        say: "A residual shortcut adds the input back in, layer norm keeps numbers steady, and a small feed-forward network transforms each token independently.",
        caption: "Residual Add & Norm + Feed-Forward MLP refine features.",
      },
      {
        id: "transformer-architecture-3",
        label: "Stack & Output",
        say: "Modern LLMs stack this exact block dozens of times. At the top, a linear layer projects the final state into scores for every word in the vocabulary.",
        caption: "Repeat N times -> output logits over the full vocabulary.",
      },
    ],
  },
  {
    id: "next-word-prediction",
    module: 4,
    title: "Next-word prediction and temperature",
    summary:
      "Softmax scores candidate next tokens; temperature decides how focused or creative the pick is.",
    beats: [
      {
        id: "next-word-prediction-0",
        label: "Prompt",
        say: "Start with the context: Karachi traffic is. The Transformer reads all three tokens and asks which token should come next.",
        caption: "Context prompt feeds forward to predict one next token.",
      },
      {
        id: "next-word-prediction-1",
        label: "Probabilities",
        say: "Softmax turns raw output scores into probabilities: heavy gets sixty two percent, slow gets twenty four percent, and clear gets nine percent.",
        caption: "Illustrative probabilities sum to 100% across the vocabulary.",
      },
      {
        id: "next-word-prediction-2",
        label: "Temperature",
        say: "Low temperature sharpens the top choice for factual answers. Higher temperature flattens the bars so less likely words get picked more often.",
        caption: "Low temp = predictable; high temp = more varied sampling.",
      },
      {
        id: "next-word-prediction-3",
        label: "Loop",
        say: "Once the model picks heavy, it appends heavy to the prompt and repeats the entire step to write the next word, one token at a time.",
        caption: "Autoregressive loop: append chosen token, predict again.",
      },
    ],
  },
  {
    id: "rag",
    module: 4,
    title: "RAG: hybrid search and grounding",
    summary:
      "Search real course files by keyword and meaning, rerank the best matches, then answer.",
    beats: [
      {
        id: "rag-0",
        label: "Question",
        say: "A student asks a specific bootcamp question. An LLM alone might guess, so retrieval augmented generation searches our real files first.",
        caption: "Student question triggers retrieval before generation.",
      },
      {
        id: "rag-1",
        label: "Two lanes",
        say: "Exact keyword search catches code names like train test split, while vector search finds passages with similar meaning even using different words.",
        caption: "Parallel lanes: lexical keywords + Vectorize embeddings.",
      },
      {
        id: "rag-2",
        label: "Fuse & Rerank",
        say: "Reciprocal rank fusion merges both lists, and a BGE reranker filters out weak matches so only the top excerpts survive.",
        caption: "RRF merge + BGE reranker keep the strongest course excerpts.",
      },
      {
        id: "rag-3",
        label: "Grounded reply",
        say: "Those verified excerpts go straight into the prompt. The model explains using our slides, and we label whether the quote actually matched.",
        caption: "Model answers from course excerpts with verifiable quotes.",
      },
    ],
  },
  {
    id: "data-leakage",
    module: 3,
    title: "Data leakage at checkout",
    summary:
      "Block post-outcome columns and fit every scaler or imputer on training rows only.",
    beats: [
      {
        id: "data-leakage-0",
        label: "Checkout time",
        say: "QuickBite needs to estimate wait time right at checkout, the exact second a customer taps order.",
        caption: "Prediction moment (t = 0): order is placed at checkout.",
      },
      {
        id: "data-leakage-1",
        label: "Future clue",
        say: "Actual cooking time only exists twenty minutes later after the food is ready. Including it makes test scores look amazing but fails live.",
        caption: "Blocked: actual_prep_time is unknown at checkout.",
      },
      {
        id: "data-leakage-2",
        label: "Split first",
        say: "Leakage also sneaks in when you fit a scaler or imputer before splitting. Held out rows quietly leak their mean and range into training.",
        caption: "Always split train / validation / test before calling .fit().",
      },
      {
        id: "data-leakage-3",
        label: "Pipeline fix",
        say: "Wrap preprocessing inside a scikit-learn Pipeline fit on training rows only, then transform validation and test rows unchanged.",
        caption: "Pipeline.fit(X_train, y_train) locks out future & test leakage.",
      },
    ],
  },
  {
    id: "precision-recall",
    module: 3,
    title: "Precision, recall, and accuracy trap",
    summary:
      "On 95/5 imbalanced orders, a dummy model scores 95% accuracy while catching zero late orders.",
    beats: [
      {
        id: "precision-recall-0",
        label: "95/5 grid",
        say: "Out of one hundred QuickBite orders, ninety five arrive on time and only five arrive late.",
        caption: "100 orders: 95 on-time (neutral), 5 actually late (coral).",
      },
      {
        id: "precision-recall-1",
        label: "Accuracy trap",
        say: "A lazy model predicting always on time gets ninety five percent accuracy, yet misses every single late delivery.",
        caption: "95% accuracy, 0 of 5 late orders caught -> accuracy trap.",
      },
      {
        id: "precision-recall-2",
        label: "Precision vs Recall",
        say: "Precision checks how many late warnings were truly late. Recall checks how many real late orders we managed to catch.",
        caption: "Precision = TP / (TP + FP)   |   Recall = TP / (TP + FN)",
      },
      {
        id: "precision-recall-3",
        label: "Threshold",
        say: "Lower the probability threshold to catch more late orders and boost recall. Raise it to reduce false alarms and boost precision.",
        caption: "Shift threshold to trade false alarms against missed delays.",
      },
    ],
  },
];

const timelines = timelinesRaw as Record<string, AudioTimelineEntry>;

export const audioBriefings: VisualExplainer[] = rawTopics.map((topic) => {
  const tl = timelines[topic.id];
  const fallbackBeats = topic.beats.map((b, i) => ({
    id: b.id,
    start: i * 10,
    end: (i + 1) * 10,
  }));
  return {
    ...topic,
    file: `../audio/${topic.id}.mp3`,
    duration: tl?.duration ?? "0:40",
    totalSec: tl?.totalSec ?? topic.beats.length * 10,
    timeline: tl?.beats ?? fallbackBeats,
    transcript: topic.beats.map((b) => b.say).join(" "),
  };
});
