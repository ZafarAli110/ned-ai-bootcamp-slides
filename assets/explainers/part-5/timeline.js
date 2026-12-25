window.TF_TIMELINE = {
  "title": "Part 5: Transformers & Next-Word Prediction",
  "subtitle": "AI & LLM Journey (Finale: Combining Parts 1 through 4)",
  "duration": "2:23",
  "totalSec": 143.48,
  "beats": [
    {
      "id": "tf-0",
      "label": "1. The Transformer",
      "caption": "Part 5 of 5: The Transformer combines Neurons, Training, Tokens/Embeddings, and Attention into a real LLM.",
      "say": "Welcome to Part Five, the grand finale of our AI journey. We built neurons in Part One, and training in Part Two. We learned tokens and embeddings in Part Three. We built self-attention in Part Four. Now we put every piece together into the Transformer architecture. This is the exact blueprint behind ChatGPT, Gemini, and Claude.",
      "start": 0.15,
      "end": 19.88
    },
    {
      "id": "tf-1",
      "label": "2. Next-Token Job",
      "caption": "One core job: given \"Karachi is famous for spicy ___\", score every possible next token.",
      "say": "At its core, a language model has one surprisingly simple job. Predict the very next token. Given the prompt, Karachi is famous for spicy, what word comes next? Instead of guessing blindly, the Transformer reads the whole sentence and scores every word in its dictionary.",
      "start": 20.26,
      "end": 35.33
    },
    {
      "id": "tf-2",
      "label": "3. Tokens + Order",
      "caption": "Token Embeddings + Position Numbers preserve word order (dog bites man != man bites dog).",
      "say": "First, the prompt passes through the tokenizer and embeddings from Part Three. Then we add one crucial ingredient: position numbers. Word order changes everything. Dog bites man is totally different from man bites dog. Position embeddings tell the model exactly where each token sits.",
      "start": 35.71,
      "end": 51.75
    },
    {
      "id": "tf-3",
      "label": "4. Transformer Block",
      "caption": "1 Transformer Block = Self-Attention (Part 4) + Feed-Forward ReLU Network (Part 1) + Skip Connections.",
      "say": "Next, those vectors enter a Transformer block. Inside, two heroes work together. First, self-attention from Part Four connects words for context. Second, a feed-forward ReLU network from Part One thinks deeply about that context. Skip connections add the original input back so nothing gets lost.",
      "start": 52.13,
      "end": 69.89
    },
    {
      "id": "tf-4",
      "label": "5. Stacking Blocks",
      "caption": "LLMs stack 32 to 96+ identical blocks: grammar -> facts & context -> next-token prediction.",
      "say": "A single block is smart, but real LLMs stack dozens of identical blocks. Early blocks spot basic grammar and spelling. Middle blocks connect facts like Karachi and spicy food. Top blocks sharpen the answer for predicting the final next word. Depth turns simple math into rich reasoning.",
      "start": 70.27,
      "end": 87.59
    },
    {
      "id": "tf-5",
      "label": "6. Probabilities",
      "caption": "Softmax outputs probabilities summing to 100%: biryani 62%, nihari 24%, food 9%, halwa 1%, others 4%.",
      "say": "At the very top, softmax turns raw scores into probabilities summing to one hundred percent. Biryani gets sixty two percent. Nihari gets twenty four percent. Food gets nine percent, halwa gets one percent, and all other words share four percent. The model does not store fixed replies. It calculates odds.",
      "start": 87.97,
      "end": 106.5
    },
    {
      "id": "tf-6",
      "label": "7. Temperature",
      "caption": "Temperature reshapes probabilities: Low (0.2) = focused/factual; High (1.2) = creative/varied.",
      "say": "How does an AI pick from those odds? A dial called temperature reshapes the curve. Low temperature like zero point two makes biryani ninety one percent. That is focused and great for code or facts. High temperature like one point two spreads the odds out, giving more creative answers.",
      "start": 106.88,
      "end": 123.72
    },
    {
      "id": "tf-7",
      "label": "8. Generation Loop",
      "caption": "Autoregressive loop: predict 1 token -> append to prompt -> repeat. You completed the 5-part AI & LLM journey!",
      "say": "Once the model picks biryani, it appends biryani to the prompt and repeats the entire loop. Next it predicts and. Then nihari. One token at a time, ChatGPT writes full paragraphs, essays, and working code. Congratulations! You now understand how an LLM works from one neuron all the way up.",
      "start": 124.1,
      "end": 143.03
    }
  ]
};
