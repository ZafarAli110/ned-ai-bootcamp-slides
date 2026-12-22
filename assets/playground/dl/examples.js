// Real numbers synced with Week 4 Python scripts for offline playback.
window.DL_EXAMPLES = {
  chai: [
    { temp: 30, score: 2 },
    { temp: 50, score: 6 },
    { temp: 70, score: 10 },
    { temp: 90, score: 6 },
    { temp: 110, score: 2 },
  ],
  curves: {
    underfit: {
      label: "Tiny model (hidden=2)",
      diagnosis: "Underfitting: both train and validation loss stay high because 2 neurons are too simple.",
      bestEpoch: 25,
      train: [0.68, 0.65, 0.62, 0.60, 0.58, 0.56, 0.55, 0.54, 0.53, 0.52, 0.51, 0.50, 0.50, 0.49, 0.49, 0.48, 0.48, 0.48, 0.48, 0.48, 0.47, 0.47, 0.47, 0.47, 0.47],
      val:   [0.69, 0.66, 0.63, 0.61, 0.59, 0.58, 0.57, 0.56, 0.55, 0.54, 0.53, 0.53, 0.52, 0.52, 0.51, 0.51, 0.51, 0.51, 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.49],
    },
    balanced: {
      label: "Balanced (hidden=16, AdamW)",
      diagnosis: "Healthy fit: validation loss drops smoothly right beside training loss.",
      bestEpoch: 21,
      train: [0.67, 0.61, 0.54, 0.47, 0.40, 0.34, 0.30, 0.27, 0.24, 0.22, 0.21, 0.20, 0.19, 0.18, 0.18, 0.17, 0.17, 0.16, 0.16, 0.16, 0.15, 0.15, 0.15, 0.14, 0.14],
      val:   [0.68, 0.62, 0.55, 0.48, 0.42, 0.36, 0.32, 0.29, 0.27, 0.25, 0.24, 0.23, 0.22, 0.22, 0.21, 0.21, 0.21, 0.20, 0.20, 0.20, 0.19, 0.20, 0.20, 0.20, 0.21],
    },
    overfit: {
      label: "Oversized (hidden=256, no reg)",
      diagnosis: "Overfitting! Train loss drops near 0.02 while validation loss climbs sharply after epoch 9. Save best_model.pt at epoch 9!",
      bestEpoch: 9,
      train: [0.64, 0.52, 0.40, 0.30, 0.22, 0.16, 0.12, 0.09, 0.07, 0.05, 0.04, 0.03, 0.03, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01],
      val:   [0.66, 0.56, 0.47, 0.40, 0.35, 0.31, 0.29, 0.27, 0.26, 0.29, 0.33, 0.38, 0.43, 0.48, 0.53, 0.58, 0.62, 0.66, 0.70, 0.73, 0.76, 0.78, 0.80, 0.82, 0.84],
    },
    regularized: {
      label: "Oversized + Dropout 0.3 + WD",
      diagnosis: "Regularization fixed the memorization gap: Dropout and Weight Decay keep validation loss low and steady.",
      bestEpoch: 22,
      train: [0.67, 0.60, 0.53, 0.46, 0.40, 0.35, 0.31, 0.28, 0.26, 0.24, 0.23, 0.22, 0.21, 0.20, 0.19, 0.19, 0.18, 0.18, 0.17, 0.17, 0.17, 0.16, 0.16, 0.16, 0.16],
      val:   [0.68, 0.61, 0.54, 0.47, 0.41, 0.36, 0.32, 0.29, 0.27, 0.25, 0.24, 0.23, 0.22, 0.21, 0.21, 0.20, 0.20, 0.20, 0.19, 0.19, 0.19, 0.18, 0.19, 0.19, 0.19],
    },
  },
  cnnPresets: {
    vertical: [
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
    ],
    horizontal: [
      [10, 10, 10, 10, 10],
      [10, 10, 10, 10, 10],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ],
    corner: [
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
      [10, 10, 10, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ],
  },
  cnnFilters: {
    vertical: {
      name: "Vertical Edge",
      k: [[1, 0, -1], [1, 0, -1], [1, 0, -1]],
    },
    horizontal: {
      name: "Horizontal Edge",
      k: [[1, 1, 1], [0, 0, 0], [-1, -1, -1]],
    },
    blur: {
      name: "Average (Blur)",
      k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
    },
  },
  attention: {
    heavy: {
      ending: "heavy",
      words: ["The", "rider", "dropped", "the", "box", "because", "it", "was", "heavy"],
      candidates: [
        { word: "rider", idx: 1, qk: 0.45, weight: 0.059, v: [0, 1] },
        { word: "box", idx: 4, qk: 3.13, weight: 0.856, v: [1, 0] },
        { word: "dropped", idx: 2, qk: 0.81, weight: 0.085, v: [0.5, 0.5] },
      ],
      meaning: "Blended meaning shifts strongly toward BOX (object/heavy clue).",
    },
    tired: {
      ending: "tired",
      words: ["The", "rider", "dropped", "the", "box", "because", "it", "was", "tired"],
      candidates: [
        { word: "rider", idx: 1, qk: 3.13, weight: 0.856, v: [0, 1] },
        { word: "box", idx: 4, qk: 0.45, weight: 0.059, v: [1, 0] },
        { word: "dropped", idx: 2, qk: 0.81, weight: 0.085, v: [0.5, 0.5] },
      ],
      meaning: "Blended meaning shifts strongly toward RIDER (person/tired clue).",
    },
  },
  inference: {
    tokens: [
      { t: "The", id: 464, cut: false },
      { t: " pack", id: 2777, cut: false },
      { t: "aging", id: 7609, cut: false },
      { t: " was", id: 373, cut: false },
      { t: " neat", id: 10948, cut: false },
      { t: " but", id: 475, cut: false },
      { t: " food", id: 2057, cut: false },
      { t: " was", id: 373, cut: false },
      { t: " spoiled", id: 24501, cut: true },
      { t: ".", id: 13, cut: true },
    ],
    nextTokens: [
      { token: " it", prob: 0.36 },
      { token: " the", prob: 0.21 },
      { token: " he", prob: 0.14 },
      { token: " of", prob: 0.09 },
      { token: " someone", prob: 0.05 },
    ],
    failures: [
      {
        title: "1. Sarcasm",
        input: "\"Oh great, cold biryani after 90 minutes, best service ever!\"",
        pred: "POSITIVE (97% confidence)",
        why: "Words like 'great' and 'best' fool surface-level tone matching without real-world context.",
      },
      {
        title: "2. Roman Urdu / Code-Switching",
        input: "\"Khana bilkul acha nahi tha, bohot late aya.\"",
        pred: "POSITIVE (88% confidence)",
        why: "An English-only DistilBERT model sees unfamiliar subwords and makes an overconfident guess.",
      },
      {
        title: "3. Long-Text Truncation",
        input: "\"Neat packaging, warm box, polite call ... but food arrived completely spoiled.\"",
        pred: "POSITIVE (93% confidence)",
        why: "Everything past max_length is silently cut off, so the model never reads the final complaint.",
      },
    ],
  },
};
