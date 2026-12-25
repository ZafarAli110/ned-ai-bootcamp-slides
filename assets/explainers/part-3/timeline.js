window.TEC_TIMELINE = {
  "title": "Part 3: Tokens, Embeddings & Cosine Similarity",
  "subtitle": "AI & LLM Journey (QuickBite menu walkthrough)",
  "duration": "2:50",
  "totalSec": 169.7,
  "beats": [
    {
      "id": "tec-0",
      "label": "1. Tokenizer",
      "caption": "A tokenizer splits text into reusable pieces (tokens) and assigns each piece a dictionary roll number ID.",
      "say": "A computer cannot read English words like spicy biryani. First, a tokenizer splits the text into reusable pieces, called tokens, and gives each piece a roll number ID from its dictionary.",
      "start": 0.15,
      "end": 10.88
    },
    {
      "id": "tec-1",
      "label": "2. Why IDs fail",
      "caption": "Token IDs are just roll numbers: Biryani (#42) and Gulab Jamun (#45) sit close together even though they taste opposite.",
      "say": "Here is the catch. Suppose Biryani is ID forty two, Gulab Jamun is forty five, and Nihari is nine thousand one hundred five. Forty two and forty five are neighbors, even though Biryani and Gulab Jamun taste nothing alike. Token IDs are just roll numbers.",
      "start": 11.26,
      "end": 27.09
    },
    {
      "id": "tec-2",
      "label": "3. Scorecard",
      "caption": "An embedding replaces one ID with a scorecard of numbers: Biryani [9, 1], Nihari [8, 2], Gulab Jamun [0, 9].",
      "say": "To capture meaning, an embedding replaces that single roll number with a scorecard of numbers. Imagine scoring every QuickBite dish from zero to ten on Spicy and Sweet. Biryani scores nine and one, Nihari scores eight and two, and Gulab Jamun scores zero and nine.",
      "start": 27.47,
      "end": 42.01
    },
    {
      "id": "tec-who",
      "label": "4. Who sets scores?",
      "caption": "Humans picked Spicy & Sweet for this 2D demo. Real AI learns hundreds of numbers automatically from word context.",
      "say": "Wait, who picked nine and one for Biryani? In this small example, we chose Spicy and Sweet by hand so you can see the idea. In real AI, nobody types these numbers manually. An embedding model reads millions of sentences during training. Words that appear in similar contexts, like spicy dinner with raita, get pulled closer together. Words from different contexts, like sweet syrup dessert, get pushed apart.",
      "start": 42.39,
      "end": 65.44
    },
    {
      "id": "tec-3",
      "label": "5. 2D Map",
      "caption": "Plot [Spicy, Sweet] on standard x/y axes. Similar dishes point into the same corner of the map.",
      "say": "Now plot those two numbers on a normal x and y graph, with Spicy across the bottom and Sweet going up. Draw an arrow from zero to each dish. Biryani and Nihari point to the same spicy corner, while Gulab Jamun points way up to the sweet corner.",
      "start": 65.82,
      "end": 79.16
    },
    {
      "id": "tec-4",
      "label": "6. Cosine angle",
      "caption": "Cosine similarity compares arrow angles (ignoring length): 8° gives 0.99 (match), 84° gives 0.11 (different), 0° gives 1.00.",
      "say": "Cosine similarity compares the angle between two arrows. Biryani and Nihari are only eight degrees apart, giving a cosine score of zero point nine nine. Biryani and Gulab Jamun sit eighty four degrees apart, scoring just zero point eleven. Even a short search like spicy rice points in the exact same direction as Biryani, so angle beats length.",
      "start": 79.54,
      "end": 100.01
    },
    {
      "id": "tec-calc",
      "label": "7. The math",
      "caption": "Cosine = (multiply & add pairs) ÷ (length A × length B). Biryani vs Nihari: 74 ÷ 74.7 = 0.99.",
      "say": "How do we calculate that zero point nine nine? Three simple steps. First, multiply matching pairs and add: nine times eight plus one times two equals seventy four. Second, multiply both arrow lengths, nine point zero six times eight point two five, which gives seventy four point seven. Finally divide: seventy four divided by seventy four point seven equals zero point nine nine. Dividing by length cancels out arrow size, leaving only the angle.",
      "start": 100.39,
      "end": 125.72
    },
    {
      "id": "tec-search",
      "label": "8. Live search",
      "caption": "Semantic search for \"fiery dinner\" [9, 0] beats keyword search (0 hits) by ranking Biryani #1 (0.99) and Nihari #2 (0.97).",
      "say": "Now watch semantic search use that score. A customer searches fiery dinner. Keyword search finds zero matches because neither word is on the menu. Semantic search turns fiery dinner into nine and zero. It scores every dish and sorts highest first. Biryani ranks first at zero point nine nine. Nihari is second at zero point nine seven, and Gulab Jamun scores zero.",
      "start": 126.1,
      "end": 148.68
    },
    {
      "id": "tec-5",
      "label": "9. Real AI",
      "caption": "Real LLMs & RAG use the exact same pipeline: Tokenize -> Embed (hundreds of numbers) -> Compare cosine angle.",
      "say": "Real language models run this exact three step pipeline. First, the tokenizer converts text into token IDs. Next, embeddings expand each meaning into hundreds of numbers instead of just spicy and sweet. Finally, cosine similarity matches a short query like fill blank cells to a guide about pandas imputation, even with different words.",
      "start": 149.06,
      "end": 169.25
    }
  ]
};
