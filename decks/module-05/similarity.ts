import {chapter,table,panel,py,section,explain,box,control} from "./sunday.ts";

chapter("sun-start","Sunday · Class 3","9:00 AM");
panel("sun-order","Would you send this ticket to support staff?",
 "Ticket C · Compare the customer’s words with the model’s reply.",
 box("Customer","Order #0071 came 45 minutes late. I do not want a refund.")+
 '<pre>{\n  "order_id": "71",\n  "category": "delivery",\n  "refund_requested": false,\n  "summary": "45 minutes late, no refund wanted."\n}</pre>',
 "Which check would catch a mistake? Try reading the JSON, checking the field types and comparing the source.",
 "Wait for a vote on each check. Ask which value identifies the purchase. Keep both numbers visible.");
table("sun-proof","Two digits can pass the wrong test","Ticket C says #0071. The reply says “71”. Our shop treats the identifier as a string of characters.",
 ["Check","Question","Result"],[
 ["Read JSON","Can Python read the text as a record?","Yes. The quotes and braces match."],
 ["Check the schema","Is the ID a string containing digits?","Yes. Both characters are digits."],
 ["Check the evidence",'Does "71" == "0071"?',"False. The first two digits are gone."],
 ["Apply shop policy","Can we show this as a checked ticket?","Stop. Ask support staff to review the mismatch."]],
 "Turning both strings into the integer 71 would hide the error. Compare identifiers as written.",
 "Ask who decides. Python enforces the comparison. We now need a different comparison for the words describing a delay.");
table("sun-plan","Sunday · Qwen-only labs and SupportIQ","",
 ["Time","What we will do","Practice"],[
 ["9:00 AM to 9:40 AM","01 · Ticket Search (15-row CSV)","CLI & Streamlit"],
 ["9:40 AM to 10:30 AM","02 · Qwen + LangChain (V1 vs V2)","Lab 7 · 15 min"],
 ["10:30 AM to 10:45 AM","Break",""],
 ["10:45 AM to 11:15 AM","03 · Provider replacement","Slides only"],
 ["11:15 AM to 12:15 PM","04 · Ticket API, UI & CLI","Lab 8 · 25 min"],
 ["12:15 PM to 12:30 PM","Break",""],
 ["12:30 PM to 1:00 PM","05 · Failures & reliability",""],
 ["1:00 PM to 2:00 PM","Lunch and prayer",""],
 ["2:00 PM to 4:30 PM","Class 5 · SupportIQ sprint","150 min"],
 ["4:30 PM to 5:00 PM","Team demos & transfer","30 min"]],
 "",
 "All hands-on labs run on Local Qwen (or Colab Qwen). Provider replacement is slides-only.");
panel("sun-map","Sunday chapter map","Choose a chapter. Press O to return here and N for presenter notes.",
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">'+
 [["sun-ch1-intro","01 · Ticket search (meaning)"],["sun-ch2-intro","02 · Qwen + LangChain tickets"],["sun-ch3-intro","03 · Provider replacement (slides)"],["sun-ch4-intro","04 · Ticket API, UI & CLI"],["sun-ch5-intro","05 · Handle failures"],["sun-ch6-intro","06 · Measure reliability"],["sun-ch7-intro","07 · Build SupportIQ"],["sun-ch8-intro","08 · Demo and transfer"]].map(([id,title])=>'<button '+control+' data-go="'+id+'">'+title+'</button>').join("")+'</div>',
 "Saturday gave us a checked record. Today we search past tickets, extract structured cards and serve them through a real API.",
 "Ask what happens when a model returns a perfectly shaped lie. Refer back to the lost zeros.");

chapter("meaning","01 · Ticket search","9:05 AM");
section("sun-ch1-intro","Search by Meaning & Ticket Search Mini-Project","Find relevant past tickets from a 15-row CSV using cosine similarity, then ask Local Qwen for a grounded 2-sentence reply.",
  "9:05 AM. Frame Chapter 1 practically before showing the keyword-search failure. Reconnect to Week 2's vector playground.");
explain("sun-ch1-tech","Why exact matching misses paraphrases",
  "Keyword search checks shared characters; cosine similarity compares topic direction so paraphrases rank together.",
  [
    {label:"Vector representation",text:"Each ticket becomes a list of numbers representing its topic or meaning.",example:"Colab uses all-MiniLM-L6-v2 to create real embeddings."},
    {label:"Cosine similarity",text:"Dividing the dot product by both lengths measures direction (1.00 same, 0.00 unrelated).",example:"Length differences cannot distort the ranking."},
    {label:"Know when NOT to embed",text:"Use exact matching for IDs like #0071; use meaning search for paraphrases.",example:"Module 6 builds full document retrieval (RAG) on this."},
  ],
  "Similarity scores rank candidates; they never prove factual truth or replace exact ID checks.",
  "Bridge cleanly into the Food came late vs Delivery was delayed exercise.");
panel("sun-words","Which complaint belongs with “Food came late”?","Our support desk wants to find earlier reports of a delay.",
 box("Earlier message A","Delivery was delayed.")+box("Earlier message B","Food tasted great."),
 "Pick one by shared words. Now pick one by meaning. Explain the difference to a partner.",
 "Do not show arrows yet. A literal comparison picks B because it shares Food. The correct issue is the delay in A.");
table("sun-coords","How could we draw the difference?","A vector is an ordered list of numbers. Imagine we give each message two scores, delay first and taste second.",
 ["Message","Delay score","Taste score","Vector"],[
 ["Food came late","1","0","(1, 0)"],
 ["Delivery was delayed","3","1","(3, 1)"],
 ["Food tasted great","0","2","(0, 2)"]],
 "These invented scores let us draw on paper. Which arrow will point closest to the query, the message we search with?",
 "Recall the Week 2 vector playground. A score of 1 on the second axis is deliberately noisy. Real model dimensions rarely have names this simple.");
const graph = `<svg width="510" height="290" viewBox="0 0 510 290" role="img" aria-label="Delay score horizontal, taste score vertical. Query ends at one zero. Praise ends at zero two.">
 <defs><marker id="sun-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto-start-reverse"><path d="M0 0 L5 2.5 L0 5Z" fill="var(--ink)"/></marker></defs>
 <path d="M55 24V230H475 M55 170H475 M55 110H475 M55 50H475" fill="none" stroke="var(--rule)" stroke-width="2"/>
 <g font-size="19" fill="var(--ink)"><text x="8" y="20">Taste score</text><text x="345" y="282">Delay score</text>
 ${[0,1,2,3,4,5,6].map(n=>'<text x="'+(50+n*60)+'" y="255">'+n+'</text>').join("")}
 ${[1,2,3].map(n=>'<text x="25" y="'+(236-n*60)+'">'+n+'</text>').join("")}
 <text x="66" y="102">Praise</text><text x="125" y="225">Query</text></g>
 <g fill="none" stroke-width="4" marker-end="url(#sun-arrow)">
 <path d="M55 230V110" stroke="var(--ink)"/><path d="M55 230H115" stroke="var(--ink)"/>
 <path data-delay d="M55 230L235 170" stroke="var(--cyan2)"/></g>
 <path data-triangle d="M55 235H235V170" fill="none" stroke="var(--coral)" stroke-width="3" stroke-dasharray="6 6"/>
 </svg>`;
panel("sun-length","From two scores to an arrow’s length","Start at (0, 0). Move 3 units right for delay and 1 up for taste. The blue-green arrow joins the start and finish.",
 graph+box("The right triangle","Square each side and add.\n3 × 3 + 1 × 1 = 10\n\nThe length is √10 ≈ 3.16 units. Squaring the length gives 10."),
 "Read √10 as “the square root of ten”. The horizontal query has length 1 and the vertical praise has length 2.",
 "Trace the dashed right angle. Ask why adding 3 and 1 measures the route around the corner. The diagonal is shorter.");
panel("sun-dot","How much do the arrows point together?","Multiply matching entries and add the products. The result is called a dot product. The query is (1, 0).",
 box("Query with delay (3, 1)","Delay entries   1 × 3 = 3\nTaste entries   0 × 1 = 0\n\nDot product   3 + 0 = 3")+
 box("Query with praise (0, 2)","Delay entries   1 × 0 = 0\nTaste entries   0 × 2 = 0\n\nDot product   0 + 0 = 0"),
 "If we double both delay coordinates, the dot product doubles too. Has the direction changed?",
 "Let students draw a longer arrow along the same line. Ask why rewarding length alone could change a ranking.");
table("sun-cosine","Compare directions with cosine similarity","Cosine similarity is the dot product divided by the two lengths multiplied together. This removes the effect of stretching either arrow.",
 ["Pair","Dot product","Product of lengths","Similarity"],[
 ["Query and delay","3","1 × √10","3 ÷ √10 ≈ 0.949"],
 ["Query and praise","0","1 × 2","0 ÷ 2 = 0"],
 ["Query with itself","1","1 × 1","1 ÷ 1 = 1"]],
 "A score of 1 means the same direction. Zero means a right angle. An arrow of length zero has no direction.",
 "Read the first row aloud. Stress that 0.949 is not a probability of truth.");
table("sun-embed","How would software get these numbers?","An embedding is a list of numbers a model produces to represent an item such as a message.",
  ["Step","What the program does","Our classroom example"],[
  ["Represent","Use the same method for every ticket.","Topic counts locally; all-MiniLM-L6-v2 in Colab."],
  ["Compare","Measure the query against each ticket.","Delay 0.95, praise 0.00."],
  ["Rank","Sort from highest score to lowest.","Delayed delivery comes first."]],
  "This ranking is similarity search. Use exact matching for #0071. Use meaning for paraphrases.",
  "Explain paraphrase as the same idea in different words. Full vector databases and RAG start in Module 6.");
panel("sun-tools","Open the streamlined Day 2 labs","Three folders plus a Colab notebook inside each folder.",
 '<div style="display:grid;gap:16px"><pre># 1. Ticket Search (CSV, CLI &amp; Streamlit)\npython week5/day2/01_similarity/02_mini_ticket_search.py\nstreamlit run week5/day2/01_similarity/app.py\n\n# 2. Local Qwen + LangChain\npython week5/day2/02_langchain_tickets/01_ticket_chain.py\n\n# 3. Ticket API, Web UI &amp; CLI\npython week5/day2/03_ticket_api_app/cli.py</pre><div data-sunday-files style="display:flex;gap:18px;flex-wrap:wrap"></div><div><a style="color:var(--cyan2);margin-right:24px" target="_blank" rel="noopener" href="https://github.com/ZafarAli110/ned-ai-bootcamp">ned-ai-bootcamp ↗</a><span style="color:var(--muted);font-size:0.9em">Colab: <code>*_colab.ipynb</code></span></div></div>',
 "Keep llama-server running on port 8080, or open the Colab notebooks on a free T4 GPU.",
 "Note that Streamlit runs locally while Colab uses matching interactive CLI menus with input().");
py("sun-numpy","Rank past tickets without printing raw vectors","In 01_meaning_search.py, students see clean ranked tickets and plain-English match labels.",
 `import numpy as np
query = np.array([1, 0])
examples = {"delay": [3, 1], "praise": [0, 2]}
scores = {}
for name, arrow in examples.items():
    lengths = np.linalg.norm(query) * np.linalg.norm(arrow)
    scores[name] = np.dot(query, arrow) / lengths
print(sorted(scores, key=scores.get, reverse=True))
print(round(scores["delay"], 3), round(scores["praise"], 3))`,
 "['delay', 'praise']\n0.949 0.0",
 "Keep the math inside cosine(). Show support staff the ranked ticket IDs, cosine scores and match labels.",
 "Remind students that exact numeric vectors stay hidden inside the function.");
panel("sun-ticket-search","Mini-Project 1 · 15-row Ticket Search (Local Qwen)","Search tickets.csv with cosine similarity (CLI or Streamlit), then ask Local Qwen for a reply citing exact ticket IDs.",
 box("Query · Paraphrase",'"rider took forever and my biryani is freezing"\n\n#1  0.71  T-101 · Delayed 40 min (Strong)\n#2  0.71  T-102 · Wrong address (Strong)\n#3  0.71  T-103 · Stuck in traffic (Strong)')+
 box("Local Qwen · Suggested Support Reply","We sincerely apologize for the delay and the cold food, and I will check the rider's live ETA.\nRefunds are not automatically approved and require review.\n\n(Cited tickets: T-101, T-103)"),
 "Retriever finds the closest past tickets; Local Qwen writes a grounded 2-sentence reply. Same pattern powers Module 6 RAG.",
 "Run 02_mini_ticket_search.py (4-option menu CLI with hints 1 to 4) or streamlit run week5/day2/01_similarity/app.py.");
panel("sun-scale","Check · Stretch one arrow","Predict the score for (6, 2). Doubling the delay vector keeps its direction unchanged.",
 graph.replaceAll('sun-arrow','scaled-arrow')+'<div data-scale style="display:grid;gap:16px;width:480px"><label>Scale <input type="range" min="1" max="2" step="1" value="1"></label><output aria-live="polite"></output><button '+control+'>Reset</button></div>',
 "Save both rankings. Explain what happens to the dot product and what happens to the direction.",
 "Wait for a prediction before moving the slider.");
panel("sun-scale-answer","Why doubling the arrow keeps the score","The query stays (1, 0). Both coordinates of the delay vector double.",
 box("Before · (3, 1)","Length = √(9 + 1) = √10\nDot product = 3\n\n3 ÷ √10 ≈ 0.949")+
 box("After · (6, 2)","Length = √(36 + 4) = √40\nDot product = 6\n\n6 ÷ √40 ≈ 0.949"),
 "Both the numerator and denominator doubled. The order of the matches stayed the same.",
 "Transition to Chapter 02: now that we can find past tickets, how do we extract clean structured Ticket cards from new complaints?");
