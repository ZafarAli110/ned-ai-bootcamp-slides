window.ATTN_TIMELINE = {
  "title": "Part 4: Attention & Self-Attention",
  "subtitle": "AI & LLM Journey (Prerequisite: Part 3: Tokens, Embeddings & Cosine)",
  "duration": "2:40",
  "totalSec": 159.84,
  "beats": [
    {
      "id": "attn-intro",
      "label": "1. What is Attention?",
      "caption": "Part 4 of 5 (prereq: Part 3 Tokens & Embeddings). Attention is how LLMs connect words to understand context.",
      "say": "Welcome to Part Two of our LLM journey. In Part One, a tokenizer split text into pieces. Then embeddings turned each word into numbers. Now we add Attention. Attention is the core mechanism inside modern LLMs like ChatGPT, Gemini, and Claude. It lets an LLM connect words across a sentence to understand context. LLMs use it for chat, translation, coding, and accurate answers. Let us see why embeddings from Part One are not enough on their own.",
      "start": 0.15,
      "end": 29.42
    },
    {
      "id": "attn-0",
      "label": "2. The problem",
      "caption": "Same word \"it\", two different meanings: \"heavy\" points to box, \"tired\" points to robot.",
      "say": "Read these two sentences. The robot dropped the box because it was heavy. Now change one word. The robot dropped the box because it was tired. In the first sentence, it means the box. In the second, it means the robot. Static embeddings give the word it the same vector every time. Attention fixes this.",
      "start": 29.8,
      "end": 48.27
    },
    {
      "id": "attn-1",
      "label": "3. Self-attention",
      "caption": "Self-attention lets \"it\" scan every other word in the sentence to find context clues.",
      "say": "Self-attention lets every word look at all other words in the same sentence. Think of the word it holding a flashlight. It scans robot, dropped, box, and heavy. It asks one question. Which words help explain what I mean right now?",
      "start": 48.65,
      "end": 62.61
    },
    {
      "id": "attn-2",
      "label": "4. Q, K, and V",
      "caption": "Every word makes 3 vectors: Query (question asked), Key (tag advertised), Value (meaning shared).",
      "say": "To do this, each word creates three small vectors: Query, Key, and Value. Query is the question a word asks. Key is the label each word advertises. Value is the meaning a word shares when picked. Just like searching a library by title tag, then reading the book.",
      "start": 62.99,
      "end": 79.63
    },
    {
      "id": "attn-3",
      "label": "5. Dot product",
      "caption": "Dot product scores Q(\"it\") = [0, 2] against each Key: box = 4, heavy = 2, robot = 0.",
      "say": "Now we score how well the Query matches each Key using the dot product. For it, Query is zero and two. Box has Key zero and two, scoring four. Heavy has Key zero and one, scoring two. Robot has Key two and zero, scoring zero. Higher score means stronger match.",
      "start": 80.01,
      "end": 98.02
    },
    {
      "id": "attn-4",
      "label": "6. Softmax weights",
      "caption": "Softmax turns raw scores [4, 2, 0] into attention weights summing to 100%: box 87%, heavy 12%, robot 1%.",
      "say": "Next, softmax turns those raw scores into clean percentages that add up to one hundred. Box gets eighty seven percent of the attention. Heavy gets twelve percent. Robot gets just one percent. Now the word it knows exactly where to focus.",
      "start": 98.4,
      "end": 113.12
    },
    {
      "id": "attn-5",
      "label": "7. Mix Values",
      "caption": "Weighted blend: 87% V(\"box\") + 12% V(\"heavy\") + 1% V(\"robot\") creates a new meaning: \"heavy box\".",
      "say": "Now we blend the Value vectors using those percentages. Take eighty seven percent of box, twelve percent of heavy, and one percent of robot. Add them together. The word it now has a brand new vector. It literally means the heavy box.",
      "start": 113.5,
      "end": 128.5
    },
    {
      "id": "attn-6",
      "label": "8. Context flip",
      "caption": "Change \"heavy\" to \"tired\": attention flips from box (87%) to robot (87%) using the exact same math.",
      "say": "Now change heavy to tired. The Query for it shifts toward living things. Robot jumps to eighty seven percent, while box drops to one percent. Same word, same math, completely different meaning. That is how models understand context.",
      "start": 128.88,
      "end": 142.52
    },
    {
      "id": "attn-7",
      "label": "9. Multi-head",
      "caption": "Multi-head attention runs many spotlights at once: pronouns, actions, cause-and-effect, and more.",
      "say": "Real Transformers do not use just one spotlight. They run many attention heads in parallel. One head links pronouns like it to box. Another links actions like dropped to robot. Another tracks cause and effect. Together, they give LLMs deep understanding of every sentence.",
      "start": 142.9,
      "end": 159.39
    }
  ]
};
