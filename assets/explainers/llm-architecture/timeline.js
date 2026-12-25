window.LLM_FULL_TIMELINE = {
  "title": "Complete LLM Architecture (End-to-End)",
  "subtitle": "From prompt to generated response: Tokens, Attention, MLP, LayerNorm, Logits & KV Cache",
  "duration": "2:23",
  "totalSec": 143.49,
  "beats": [
    {
      "id": "llm-0",
      "label": "1. Full Blueprint",
      "caption": "End-to-end LLM pipeline: Prompt -> Tokenizer -> Embed + Position -> Transformer Stack -> LM Head -> KV Cache Loop.",
      "say": "Welcome to the complete LLM architecture walkthrough. Suppose you open ChatGPT and type a prompt. How does raw text turn into a full answer? There is no magic inside. It is tokenization, vectors, self-attention, neural layers, and billions of learned parameters. Let us trace one prompt from start to finish.",
      "start": 0.15,
      "end": 19.64
    },
    {
      "id": "llm-1",
      "label": "2. Tokens & Position",
      "caption": "Tokenizer splits text into tokens, embeddings supply meaning numbers, and position vectors preserve word order.",
      "say": "First, the tokenizer breaks your prompt into small reusable pieces called tokens. Next, an embedding table converts each token into a vector of meaning numbers. But word order also matters. So the model adds positional numbers to every token vector before entering the Transformer.",
      "start": 20.02,
      "end": 36.29
    },
    {
      "id": "llm-2",
      "label": "3. Multi-Head Attention",
      "caption": "Multi-head self-attention computes Q·K -> ÷√d -> Softmax -> weighted sum of V across parallel heads.",
      "say": "Now the tokens enter self-attention. Say the prompt is Rahul started learning machine learning. Each token scores its relevance to every other token using Query and Key dot products. After scaling and softmax, attention blends the Value vectors into context-aware meanings. Multiple attention heads run in parallel to capture grammar, subjects, and ideas at once.",
      "start": 36.67,
      "end": 57.27
    },
    {
      "id": "llm-3",
      "label": "4. MLP & Stability",
      "caption": "Each block wraps Attention and MLP with LayerNorm and Residual skip connections (+) to keep training stable.",
      "say": "Right after attention comes the MLP, or feed-forward neural network. It runs each token through learned layers and activation bends to refine patterns. Around both attention and the MLP sit residual skip connections and layer normalization. Together, they keep numbers balanced and stabilize information flow during training.",
      "start": 57.65,
      "end": 76.24
    },
    {
      "id": "llm-4",
      "label": "5. Deep Layer Stack",
      "caption": "Stacking 32 to 96+ identical layers refines token vectors from syntax to concepts to next-token readiness.",
      "say": "That entire block of attention, normalization, and MLP repeats across dozens of layers. Early layers learn syntax and local phrases. Middle layers link facts, entities, and concepts. Deep layers sharpen the exact meaning needed to predict what comes next.",
      "start": 76.62,
      "end": 91.45
    },
    {
      "id": "llm-5",
      "label": "6. LM Head & Logits",
      "caption": "LM Head produces raw vocabulary scores (logits) -> Softmax probabilities (100%) -> decoding picks the next token.",
      "say": "The final layer feeds into the LM head. It generates one raw score for every token in the entire vocabulary. Those raw scores are called logits. Softmax converts logits into probabilities that add up to one hundred percent. Then a decoding strategy like temperature picks the winning next token.",
      "start": 91.83,
      "end": 109.55
    },
    {
      "id": "llm-6",
      "label": "7. KV Cache",
      "caption": "KV Cache stores previous Key and Value vectors so generation only computes the newest token each turn.",
      "say": "To write the next word, the model feeds the new token back in with the prompt. Recomputing every past token from scratch would be painfully slow. Here comes the KV cache. It saves past Key and Value vectors in memory so only the new token needs fresh math.",
      "start": 109.93,
      "end": 124.68
    },
    {
      "id": "llm-7",
      "label": "8. Full Loop",
      "caption": "Autoregressive loop repeats until an END token is chosen: fast, structured math from end to end.",
      "say": "This cycle repeats one token at a time until the model picks a stop token. Tokenize, embed with position, stack attention and MLP blocks, score logits, cache Keys and Values, and repeat. That is the complete architecture powering ChatGPT, Gemini, and Claude from end to end.",
      "start": 125.06,
      "end": 143.04
    }
  ]
};
