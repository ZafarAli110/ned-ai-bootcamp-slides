// Static audio briefing metadata and first-principles transcripts.
// Audio files are generated offline by `bun scripts/build-audio.ts` into assets/audio/*.mp3
// and served statically from GitHub Pages at $0 runtime cost.

export interface AudioBriefing {
  id: string;
  module: number;
  title: string;
  duration: string;
  summary: string;
  file: string;
  transcript: string;
}

const rawBriefings: Omit<AudioBriefing, "file">[] = [
  {
    id: "neural-networks",
    module: 4,
    title: "How a neural network actually learns",
    duration: "0:47",
    summary:
      "Stacking simple weighted sums with nonlinear activation switches lets a model bend around real patterns.",
    transcript:
      "A single neuron does just two simple steps. First, it multiplies each input by a weight, adds them up, and adds a bias. Think of estimating a QuickBite food delivery time from distance and kitchen prep time. Second, it passes that score through an activation function, like ReLU, which turns negative numbers into zero. That tiny switch is critical. Without an activation function, stacking fifty layers collapses into one straight line. With activations, layers can build simple clues into richer ones: edges become shapes, and words become meaning. During training, the model makes a prediction, measures how far off it is with a loss number, and nudges its weights slightly to do better next time. Repeat that loop across many batches, and simple math turns into a powerful pattern finder.",
  },
  {
    id: "gradient-descent",
    module: 4,
    title: "Gradient descent and the learning rate",
    duration: "0:42",
    summary:
      "Follow the slope downhill to shrink error, not too tiny, and not so big that you overshoot the valley.",
    transcript:
      "Imagine standing on a foggy hill trying to reach the lowest valley, where your model error is smallest. You cannot see the whole landscape, but you can feel the slope right under your feet. That slope is the gradient. If the hill slopes upward to the right, moving left goes downhill. So gradient descent updates every weight with one rule: new weight equals old weight minus learning rate times slope. The learning rate controls your step size. If it is too tiny, training crawls forever. If it is too large, you leap right across the valley and your loss bounces wildly upward. Start with a sensible default like zero point zero zero one for Adam, watch both training and validation loss curves, and adjust based on what the numbers show.",
  },
  {
    id: "backpropagation",
    module: 4,
    title: "Backpropagation: assigning blame backward",
    duration: "0:46",
    summary:
      "Walk backward from the final error using the chain rule so every weight knows which way to move.",
    transcript:
      "Suppose a five-layer neural network predicts forty minutes for a delivery that actually took twenty-five. That fifteen-minute error sits at the very end of the network. How do we know how much a weight in layer one caused that mistake? Backpropagation answers that question by walking backward from the loss to the inputs. At each step, it uses the chain rule from calculus to multiply the incoming error signal by how strongly that local operation affected the output. Think of a relay team reviewing a slow race: each runner passes feedback straight to the runner right before them instead of recalculating the whole race from scratch. In PyTorch, one line, loss dot backward, computes every gradient automatically. Just remember to call optimizer dot zero grad before each new batch so old gradients do not pile up.",
  },
  {
    id: "attention-transformers",
    module: 4,
    title: "Attention: how Transformers decide what matters",
    duration: "0:46",
    summary:
      "Every token creates a Query, Key, and Value so words can pull context directly from related words.",
    transcript:
      "Consider the sentence: The rider left the bag because it was heavy. Which word does it refer to, rider or bag? To know, you connect the word it back to bag, even though other words sit in between. Self-attention lets a Transformer make that exact connection directly. For each token, the model computes three vectors: a Query describing what information it is looking for, a Key advertising what information it holds, and a Value carrying its actual content. The model scores each Query against every Key using similarity, turns those scores into weights with softmax, and blends the Values together. Words with high attention scores shape the meaning strongly; unrelated words fade into the background. Running multiple attention heads in parallel lets the model track grammar, pronouns, and topic all at once.",
  },
  {
    id: "embeddings",
    module: 2,
    title: "Embeddings and cosine similarity",
    duration: "0:43",
    summary:
      "Turn words, phones, or movies into lists of numbers so you can compare direction instead of exact spelling.",
    transcript:
      "Computers cannot compare two sentences the way humans do, so we turn each piece of text into a list of numbers called an embedding vector. Think of placing every bootcamp topic on a giant map. Neural networks and backpropagation sit close together; SQL joins sit in a different neighborhood. To check if two vectors point toward the same idea, we use cosine similarity. It measures the angle between two arrows rather than their length. That is why a short question like fill blanks in pandas can still match a longer paragraph about missing values and imputation. The wording is completely different, yet the direction of meaning lines up closely. You saw this exact math in Week Two with NextWatch and Phone Finder, and it powers modern semantic search and RAG.",
  },
  {
    id: "rag",
    module: 4,
    title: "RAG: grounding an AI tutor in real files",
    duration: "0:44",
    summary:
      "Combine keyword search, vector search, and reranking before asking a language model to answer.",
    transcript:
      "A general language model only knows patterns frozen inside its weights during training. It has never seen your private code, your latest lecture slide, or this weekend's assignment rules. Retrieval-augmented generation, or RAG, solves that in three steps at question time. First, search your indexed documents using both exact keywords, which catch function names like train test split, and vector embeddings, which catch similar meaning. Second, merge and rerank the best passages so only the most relevant excerpts survive. Third, paste those exact passages into the prompt and ask the model to answer using them. In the NED AI Tutor, we also verify quotes against the source text so you can tell a course-backed answer from a general guess.",
  },
  {
    id: "data-leakage",
    module: 3,
    title: "Data leakage: peeking at the future",
    duration: "0:45",
    summary:
      "Never include post-outcome columns or fit scalers before splitting, or test scores will lie to you.",
    transcript:
      "Imagine QuickBite wants to estimate delivery time at checkout, right when a customer taps order. You see a column called actual prep time in your historical CSV and notice your model suddenly scores almost perfectly. That is data leakage. At checkout, the food has not even started cooking yet, so actual prep time does not exist in real life. Your model cheated by peeking into the future. Leakage also happens quietly when you call fit on a scaler or missing-value imputer before splitting into train, validation, and test sets. The summary statistics leak clues from your held-out rows into training. Always split first, use only columns available at prediction time, and wrap every learned transformation inside a scikit-learn Pipeline fit on training rows only.",
  },
  {
    id: "precision-recall",
    module: 3,
    title: "Precision, recall, and the accuracy trap",
    duration: "0:44",
    summary:
      "On imbalanced data, high accuracy can hide total failure. Track precision and recall on a confusion matrix.",
    transcript:
      "Suppose ninety-five percent of QuickBite orders arrive on time and only five percent arrive late. A lazy model that always predicts on time scores ninety-five percent accuracy, yet catches zero late deliveries. That is the accuracy trap. Instead, inspect a confusion matrix separating false alarms from missed late orders. Precision asks: out of every order we warned would be late, how many really were late? High precision keeps customers from getting annoyed by false warnings. Recall asks: out of every order that actually arrived late, how many did we catch? High recall protects customers from unexpected delays. Depending on which mistake costs more, you can shift your probability threshold up for higher precision or down for higher recall.",
  },
];

export const audioBriefings: AudioBriefing[] = rawBriefings.map((entry) => ({
  ...entry,
  file: `../audio/${entry.id}.mp3`,
}));
