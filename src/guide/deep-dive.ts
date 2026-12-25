// Curated educational deep-dive summaries and attributed external references.
// Course slides, guides, and repo files remain authoritative when topics overlap.

export interface DeepDiveResource {
  label: string;
  url: string;
  note: string;
}

export interface DeepDiveEntry {
  id: string;
  title: string;
  path: string;
  snippet: string;
  resources: DeepDiveResource[];
}

const rawEntries: Array<{
  id: string;
  title: string;
  summary: string;
  resources: DeepDiveResource[];
}> = [
  {
    id: "neural-networks",
    title: "Deep dive: Neural networks and layers",
    summary:
      "A neural network stacks simple weighted sums followed by nonlinear activations (like ReLU). Each layer transforms numbers into more useful features—edges before shapes, or words before intent. Without nonlinearities, stacking 100 linear layers collapses into one linear equation.",
    resources: [
      {
        label: "3Blue1Brown: But what is a neural network?",
        url: "https://www.youtube.com/watch?v=aircAruvnKk",
        note: "Visual intuition for neurons, weights, bias, and layers (19 min).",
      },
      {
        label: "Andrej Karpathy: Neural Networks: Zero to Hero",
        url: "https://karpathy.ai/zero-to-hero.html",
        note: "Hands-on Python series building neural nets from scratch.",
      },
    ],
  },
  {
    id: "gradient-descent",
    title: "Deep dive: Gradient descent and learning rate",
    summary:
      "Gradient descent updates each parameter in the opposite direction of the loss slope: new_weight = old_weight - learning_rate * slope. Too small a step crawls; too large a step overshoots the valley and makes loss oscillate or explode.",
    resources: [
      {
        label: "3Blue1Brown: Gradient descent, how neural networks learn",
        url: "https://www.youtube.com/watch?v=IHZwWFHWa-w",
        note: "Visualizes the loss surface and why slopes point uphill (21 min).",
      },
      {
        label: "PyTorch: Optimization tutorial",
        url: "https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html",
        note: "Maps loss.backward() and optimizer.step() to code.",
      },
    ],
  },
  {
    id: "backpropagation",
    title: "Deep dive: Backpropagation and the chain rule",
    summary:
      "Backpropagation computes how much every weight contributed to the final error by walking backward through the computation graph using the chain rule. Each node multiplies the incoming gradient by its local derivative, avoiding redundant recalculation.",
    resources: [
      {
        label: "3Blue1Brown: What is backpropagation really doing?",
        url: "https://www.youtube.com/watch?v=Ilg3gGewQ5U",
        note: "Intuitive view of blame assignment across layers (14 min).",
      },
      {
        label: "Andrej Karpathy: Building micrograd",
        url: "https://www.youtube.com/watch?v=VMj-3S1tku0",
        note: "Builds a tiny autograd engine in Python to demystify .backward().",
      },
    ],
  },
  {
    id: "attention-transformers",
    title: "Deep dive: Attention and Transformers",
    summary:
      "Self-attention lets each token look at every other token in context by projecting embeddings into Query (what I need), Key (what I offer), and Value (what I pass along). Softmax turns dot-product similarity scores into weights that blend the Values.",
    resources: [
      {
        label: "3Blue1Brown: Attention in transformers, step-by-step",
        url: "https://www.youtube.com/watch?v=eMlx5fFNoYc",
        note: "Visualizes Q, K, V matrices and attention patterns (26 min).",
      },
      {
        label: "3Blue1Brown: Transformers, the tech behind LLMs",
        url: "https://www.youtube.com/watch?v=wjZofJX0v4M",
        note: "Overview of embeddings, attention blocks, and next-token prediction.",
      },
    ],
  },
  {
    id: "embeddings-cosine",
    title: "Deep dive: Embeddings and cosine similarity",
    summary:
      "Embeddings map text, images, or users to dense numeric vectors where similar meaning lives nearby. Cosine similarity measures the angle between two vectors rather than length, so a short query and a long paragraph on the same topic still score high.",
    resources: [
      {
        label: "scikit-learn: Cosine similarity docs",
        url: "https://scikit-learn.org/stable/modules/metrics.html#cosine-similarity",
        note: "Formula and usage for comparing vector direction.",
      },
      {
        label: "3Blue1Brown: Transformers (embedding space section)",
        url: "https://www.youtube.com/watch?v=wjZofJX0v4M&t=420s",
        note: "Intuition for meaning as directions in high-dimensional space.",
      },
    ],
  },
  {
    id: "tokenization",
    title: "Deep dive: Tokenization and subwords",
    summary:
      "LLMs do not read raw letters or whole words directly; they split text into subword tokens (via algorithms like Byte Pair Encoding) and map each token to an integer ID. Common words stay single tokens while rare words split into smaller reusable pieces.",
    resources: [
      {
        label: "Andrej Karpathy: Let's build the GPT Tokenizer",
        url: "https://www.youtube.com/watch?v=zduSFxRajkE",
        note: "Explains BPE, token IDs, and why LLMs stumble on spelling/arithmetic.",
      },
    ],
  },
  {
    id: "rag-hybrid",
    title: "Deep dive: Retrieval-augmented generation (RAG)",
    summary:
      "RAG grounds an LLM in external sources at question time instead of baking facts into model weights. Hybrid RAG combines exact keyword search (for identifiers like train_test_split) with vector search (for meaning), then reranks top passages before generation.",
    resources: [
      {
        label: "Cloudflare Vectorize docs",
        url: "https://developers.cloudflare.com/vectorize/",
        note: "How vector indexes store embeddings and serve nearest-neighbor queries.",
      },
      {
        label: "Cloudflare Workers AI models",
        url: "https://developers.cloudflare.com/workers-ai/models/",
        note: "Catalog of embedding, reranking, and generation models.",
      },
    ],
  },
  {
    id: "overfitting-generalization",
    title: "Deep dive: Overfitting, underfitting, and generalization",
    summary:
      "Underfitting happens when a model is too simple to capture the true signal (high train error and high validation error). Overfitting happens when a model memorizes training noise (low train error, high validation error). Regularization, simpler models, and more data narrow that gap.",
    resources: [
      {
        label: "scikit-learn: Validation curves and bias-variance",
        url: "https://scikit-learn.org/stable/modules/learning_curve.html",
        note: "Shows how train vs validation scores diagnose fit quality.",
      },
    ],
  },
  {
    id: "data-leakage",
    title: "Deep dive: Data leakage and preprocessing discipline",
    summary:
      "Data leakage lets information from the future or validation/test rows sneak into training. Common sources are post-outcome columns (actual prep time at checkout) and calling .fit() on a scaler or imputer before splitting. Wrap preprocessing inside a Pipeline fit on train only.",
    resources: [
      {
        label: "scikit-learn: Common pitfalls and recommended practices",
        url: "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage",
        note: "Official checklist for preventing train-test leakage.",
      },
    ],
  },
  {
    id: "linear-logistic-regression",
    title: "Deep dive: Linear vs logistic regression",
    summary:
      "Linear regression outputs any continuous number (y_hat = w*x + b) for prices or delivery times. Logistic regression passes that weighted sum through sigmoid to output a probability between 0 and 1, then applies a threshold (default 0.5, tunable for recall vs precision) to classify.",
    resources: [
      {
        label: "scikit-learn: Linear models user guide",
        url: "https://scikit-learn.org/stable/modules/linear_model.html",
        note: "Covers Ordinary Least Squares, Ridge/Lasso, and LogisticRegression.",
      },
    ],
  },
  {
    id: "trees-random-forests",
    title: "Deep dive: Decision trees and random forests",
    summary:
      "A decision tree asks a sequence of yes/no threshold questions to separate rows into purer groups, making rules easy to inspect with export_text(). Deep trees easily overfit; a random forest averages many trees trained on bootstrapped rows and random feature subsets to cut variance.",
    resources: [
      {
        label: "scikit-learn: Decision trees user guide",
        url: "https://scikit-learn.org/stable/modules/tree.html",
        note: "Explains Gini/entropy splits, depth limits, and visualization.",
      },
      {
        label: "scikit-learn: Ensemble methods (Random Forests)",
        url: "https://scikit-learn.org/stable/modules/ensemble.html#forests-of-randomized-trees",
        note: "How averaging diverse trees improves stability.",
      },
    ],
  },
  {
    id: "classification-metrics",
    title: "Deep dive: Confusion matrix, precision, recall, and F1",
    summary:
      "Accuracy misleads on imbalanced datasets (predicting 'not late' on 95% on-time orders gives 95% accuracy while missing every late order). Precision asks 'when we flag late, how often is it really late?' Recall asks 'of all truly late orders, how many did we catch?'",
    resources: [
      {
        label: "scikit-learn: Classification metrics guide",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics",
        note: "Formulas and examples for precision, recall, F1, and confusion matrices.",
      },
    ],
  },
  {
    id: "cnn-convolution",
    title: "Deep dive: CNNs, kernels, and transfer learning",
    summary:
      "A convolutional filter slides a small grid of learned weights across an image so the same edge or texture detector works anywhere in the frame with far fewer parameters than a dense layer. Transfer learning reuses pretrained feature layers and fine-tunes a small classification head.",
    resources: [
      {
        label: "3Blue1Brown: But what is a convolution?",
        url: "https://www.youtube.com/watch?v=KuXjwB4LzSA",
        note: "Visual explanation of sliding filters and feature maps (23 min).",
      },
      {
        label: "PyTorch: Transfer learning tutorial",
        url: "https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
        note: "Fine-tuning vs frozen backbone feature extraction.",
      },
    ],
  },
  {
    id: "kmeans-clustering",
    title: "Deep dive: K-Means clustering and scaling",
    summary:
      "K-Means groups unlabeled rows into K clusters by alternating two steps: assign each point to its nearest centroid, then move each centroid to the mean of its assigned points. Because it uses Euclidean distance, unscaled columns with large units (like price in PKR) dominate the result.",
    resources: [
      {
        label: "scikit-learn: K-Means clustering guide",
        url: "https://scikit-learn.org/stable/modules/clustering.html#k-means",
        note: "Explains inertia, centroids, initialization, and limitations.",
      },
    ],
  },
  {
    id: "sql-joins-aggregation",
    title: "Deep dive: SQL JOINs, WHERE vs HAVING",
    summary:
      "INNER JOIN keeps only rows matching in both tables; LEFT JOIN keeps every left-table row and fills unmatched right columns with NULL. WHERE filters individual rows before GROUP BY; HAVING filters grouped summary rows after aggregation (e.g., COUNT(*) > 5).",
    resources: [
      {
        label: "SQLite: SELECT query documentation",
        url: "https://www.sqlite.org/lang_select.html",
        note: "Authoritative execution order for FROM, JOIN, WHERE, GROUP BY, HAVING.",
      },
    ],
  },
  {
    id: "pandas-numpy-vectorization",
    title: "Deep dive: NumPy vectorization and Pandas alignment",
    summary:
      "Vectorized NumPy and Pandas operations run array math in compiled C loops instead of Python for-loops, giving orders-of-magnitude speedups and cleaner code. In Pandas, arithmetic aligns automatically by row index—check indexes after filtering or concatenating to avoid silent NaNs.",
    resources: [
      {
        label: "Pandas: 10 minutes to pandas",
        url: "https://pandas.pydata.org/docs/user_guide/10min.html",
        note: "Concise reference for selection, missing data, grouping, and merges.",
      },
      {
        label: "NumPy: Absolute beginners guide",
        url: "https://numpy.org/doc/stable/user/absolute_beginners.html",
        note: "Arrays, shapes, broadcasting, and vectorized operations.",
      },
    ],
  },
];

export const deepDiveEntries: DeepDiveEntry[] = rawEntries.map((entry) => ({
  id: entry.id,
  title: entry.title,
  path: `deep-dive/${entry.id}`,
  snippet: [
    entry.summary,
    "Curated resources:",
    ...entry.resources.map((r) => `- ${r.label} (${r.url}): ${r.note}`),
  ].join("\n"),
  resources: entry.resources,
}));
