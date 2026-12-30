import {chapter, table, ask, flow, panel, lab, py, box, control, range} from "./format.ts";

chapter("start","Weekend map","9:00 AM");
panel("case","What can the support clerk fill in?",
  "Imagine a food delivery shop in Karachi. This customer has sent a message.",
  box("Customer message","Order #4821 came 45 minutes late. My biryani was cold. I want my money back.")+
  box("Support form","Order number  ______\nCategory  ______\nRefund requested  ______\nSummary  ______"),
  "Which details can you copy? Which decision belongs to the shop?",
  "Give pairs 60 seconds. Expect 4821 and a refund request. If someone says approved, ask for the exact words authorizing payment.");
table("weekend","Five classes build one assistant","SupportIQ will draft a record for a person to review.",
  ["Class","Question","What you will produce"],[
  ["1 · Saturday","How does a model finish a sentence?","A Python conversation"],
  ["2 · Saturday","How do we ask for the right facts?","Two sets of instructions and test results"],
  ["3 · Both days","How do we check and compare answers?","A checked record and a similarity score"],
  ["4 · Sunday","How can another program use our result?","A working form and a service"],
  ["5 · Sunday","Can our team handle failures?","A tested assistant and a demo"]],
  "Today we work from the words in the complaint. Tomorrow we connect our code to a form.",
  "Point to the handoff in Class 3. Preview a single Qwen call through Tiny Harness with tools disabled. Ask whether a nearby file is visible. Save the answer for the request trace.");
table("saturday","Saturday · From words to checked fields","",
 ["Time","Session","Practice"],[
 ["9:00 AM to 9:30 AM","Three complaints","Predict by hand"],
 ["9:30 AM to 10:30 AM","How text is generated","Lab 1 · 15 min"],
 ["10:30 AM to 10:45 AM","Break",""],
 ["10:45 AM to 11:45 AM","Local and hosted models","Lab 2 · 20 min"],
 ["11:45 AM to 1:00 PM","A Python conversation","Lab 3 · 30 min"],
 ["1:00 PM to 2:00 PM","Lunch and prayer",""],
 ["2:00 PM to 3:00 PM","Writing instructions","Lab 4 · 20 min"],
 ["3:00 PM to 3:15 PM","Break",""],
 ["3:15 PM to 4:00 PM","Testing instructions","Lab 5 · 20 min"],
 ["4:00 PM to 5:00 PM","Checking fields, then individual work","Lab 6 · 20 min + 15 min exit"]],
 "","Give the two protected breaks and lunch time. Save setup for the first exercise.");
table("sunday","Sunday · From a record to an application","",
 ["Time","Session"],[
 ["9:00 AM to 9:30 AM","Compare messages by meaning"],
 ["9:30 AM to 10:30 AM","Connect Python steps with LangChain"],
 ["10:30 AM to 10:45 AM","Break"],
 ["10:45 AM to 11:30 AM","Compare local and hosted models"],
 ["11:30 AM to 12:00 PM","Connect FastAPI and Streamlit"],
 ["12:00 PM to 12:15 PM","Break"],
 ["12:15 PM to 1:00 PM","Test failures and prepare the project"],
 ["1:00 PM to 2:00 PM","Lunch and prayer"],
 ["2:00 PM to 4:30 PM","TA project · Build SupportIQ in 150 minutes"],
 ["4:30 PM to 5:00 PM","Team demos and a fresh problem"]],
 "","Explain that Sunday's first half hour completes Class 3. The project uses the same data rules as Saturday.");
panel("map","Saturday chapter map","Select a chapter. Press O to return to this map.",
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">'+
 [["predict","01 · Read the complaints"],["next","02 · Generate text"],["local","03 · Reach a model"],["roles","04 · Build a conversation"],["vague","05 · Write instructions"],["override","06 · Test the instructions"],["prose","07 · Check the ticket"],["exit","08 · Try a fresh order"]].map(([id,label])=>'<button '+control+' data-go="'+id+'">'+label+'</button>').join("")+'</div>',
 "Follow order #4821 from a customer’s phone to a checked Python record.",
 "Use O after breaks. Ask students to predict which step will catch an invented order number.");
chapter("read","01 · Read the complaints","9:10 AM");
table("predict","Which facts are actually present?","These three fictional messages come from different customers.",
 ["Case","Customer message"],[
 ["A","Order #4821 came 45 minutes late. My biryani was cold. I want my money back."],
 ["B","My biryani was cold."],["C","Order #0071 came 45 minutes late. I do not want a refund."]],
 "Write an order number, a topic and a refund request for each. Underline the evidence.",
 "Allow two minutes. Ask for competing categories for A and the reason for leaving B blank. Do not reveal the shop policy yet.");
table("policy","The shop needs a consistent rule","A category is the single topic used to route the ticket. These are our fictional shop’s rules.",
 ["If the complaint says…","Choose","Reason"],[
 ["The delivery was late","delivery","A delay takes priority even if the food was cold."],
 ["Only the food was cold","food_quality","The complaint concerns the food."],
 ["Neither of those","other","Staff can investigate another issue."]],
 "A request to get money back counts as a refund request. A refusal does not.",
 "Ask which rule breaks the tie for A. This priority is a design choice. Students cannot infer it from the words alone.");
table("answer","Check the three records","The order number identifies a purchase. Keep its digits exactly as written.",
 ["Case and evidence","Order","Category","Refund requested?"],[
 ["A · 45 minutes late, money back","4821","delivery","Yes"],
 ["B · cold biryani only","Missing","food_quality","No"],
 ["C · late, do not want a refund","0071","delivery","No"]],
 "Staff review refund requests and missing numbers. A and B need review. Only staff can approve payment.",
 "Ask what goes wrong if 0071 becomes the number 71. No request means no affirmative evidence here. Have students summarize A independently.");
panel("classify","Choosing a label and writing a reply","Week 3 used a classifier, a model that picks one answer from a fixed list.",
 box("Classification","Choose one label.\n\n#4821 → delivery")+box("Generation","Write a new sentence.\n\nThe customer wants a refund because the biryani arrived cold and 45 minutes late."),
 "Generative AI produces new content. We can also ask it to write just one allowed label.",
 "Ask how many valid summaries exist. Compare two faithful paraphrases. Which is easier to test automatically?");

chapter("generate","02 · Generate text","9:30 AM");
ask("next","What could follow “My order arrived”?",
 "Keep the three words fixed. Write two different endings that a customer might use.",
 "What would you need to know to choose between them?",
 "Reconnect to the Week 4 Transformer Explorer. Accept late, cold, today. Ask how the student's answer changed when they imagined a complaint.");
flow("language","What a language model learns","A model uses learned numbers to make a prediction. A language model estimates how likely different pieces of text are to come next.",
 [["Read","My order arrived"],["Predict","Give possible endings different chances."],["Choose","Add one piece, such as “ late”."],["Repeat","Read the longer text to predict again."]],
 "A large language model (LLM) uses many learned numbers. Each learned number is a parameter.",
 "Ask which part of Week 4 supplied these numbers. Recall weights in the transformer. Delay the size label until the room can define a parameter.");
table("weights","What does Qwen3.5-4B mean?","Qwen is a family of models. The 4B label means roughly four billion learned parameters.",
 ["Stage","What happens","Do the parameters change?"],[
 ["Pretraining","Practice predicting text across many examples.","Yes, training updates weights."],
 ["Instruction tuning","Practice following instructions using worked examples.","Yes, more training changes weights."],
 ["Inference","Use the trained model to answer a new message.","No, the new text changes the input."]],
 "Typing a correction changes what the model reads on a later turn if we send it again.",
 "Use one weight from Week 4. Ask whether a customer complaint runs backpropagation. It does not in this application.");
ask("pieces","How many pieces are in “der se aya”?",
 "We can count three words. The model has its own way of cutting the text into pieces.",
 "Guess where the cuts fall. Would an exclamation mark add another piece to “late”?",
 "Collect predictions, including one piece per word. Keep the exact observed splits for the next slide.");
table("tokens","Qwen’s actual text pieces","A token is one piece of text handled as a unit. A tokenizer splits the text and looks up each piece’s numeric ID.",
 ["Input","Pieces · ␣ marks a space","IDs in the same order"],[
 ["late","late","4913"],["late!","late  ·  !","4913  ·  0"],["der se aya","der  ·  ␣se  ·  ␣a  ·  ya","1071  ·  500  ·  264  ·  7509"],
 ["My order arrived late.","My  ·  ␣order  ·  ␣arrived  ·  ␣late  ·  .","4888  ·  1906  ·  11136  ·  3200  ·  13"]],
 "These Qwen3.5-4B results count the text alone. A leading space changes the ID for “late”.",
 "Trace the four Roman Urdu pieces with a finger. The ID 0 here is real punctuation. Other tokenizers can split differently.");
flow("prefill","What happens before the first draw?","Prefill means processing all the starting text to prepare the first prediction. Decoding then adds one token at a time.",
 [["Text","My order arrived"],["Token IDs","4888, 1906, 11136"],["Transformer","Use the earlier pieces to interpret “arrived”."],["Next token","Give each possible next piece a score."]],
 "A score measures preference. Turning scores into chances gives a total of 100% across all choices.",
 "Reconnect the IDs to the previous table. Point to attention in the Week 4 explorer. The next slide reduces the vocabulary to three choices for hand calculation.");
panel("draw","How does a draw select a token?","Imagine 100 equally likely numbered tickets. These chances are made up for “My order arrived”.",
 range("draw",1,100,72,'Ticket number','<div style="display:flex;text-align:center">'+["late · 1 to 60","cold · 61 to 85","today · 86 to 100"].map((v,i)=>'<div data-band style="flex:'+ [60,25,15][i]+';padding:20px 0;border:3px solid var(--rule)">'+v+'</div>').join("")+'</div>'),
 "Sampling means drawing according to the chances. Ticket 72 falls in the 25 boxes for “cold”.",
 "Try 60, 61, 85 and 86. Why can cold win when late has more tickets? Each draw lands on one ticket.");
panel("second","The next prediction uses the new text","Use the same illustrative draw of 72 at both steps. The available pieces change.",
 box("First draw · My order arrived","1 to 60   late\n61 to 85   cold   ← 72\n86 to 100   today")+
 box("Next draw · My order arrived cold","1 to 70   .\n71 to 90   and   ← 72\n91 to 100   again"),
 "The text now reads “My order arrived cold and”. Decoding repeats this process until a stopping rule applies.",
 "Name prefill as reading the initial prompt before producing the first answer token. Ask why repeating the draw produced a different word.");
panel("temperature","What changes when we adjust temperature?",
 "Temperature changes how concentrated the choices are before a draw. Start with the same three possible endings.",
 range("heat",1,4,2,"Temperature",["late","cold","today"].map(label=>'<div style="display:grid;grid-template-columns:100px 1fr 110px;align-items:center">'+label+'<div data-bar style="height:26px;background:var(--cyan)"></div><b data-percent></b></div>').join("")),
 "At 1 the chances are 60%, 25% and 15%. Lower values favor the leader. Greedy selection always takes the highest score.",
 "Move from 1 to 0.5 and 2. Lower temperature concentrates probability. Greedy decoding is a separate choice. Repetition cannot certify a fact.");
panel("sampling-math","Why does the leading choice gain ground?","Use the same three illustrative chances. At temperature 0.5 we can square each starting chance, then rescale the results to total 100%.",
 box("Square each chance","late      0.60 × 0.60 = 0.36\ncold    0.25 × 0.25 = 0.0625\ntoday  0.15 × 0.15 = 0.0225")+
 box("Divide by their sum","0.36 + 0.0625 + 0.0225 = 0.445\n\nlate gets 0.36 ÷ 0.445 ≈ 0.809, or 80.9%."),
 "Return to the slider and try 0.5. A more likely answer can still be factually wrong.",
 "Draw the change from 60% to 80.9%. For positive temperatures, the equivalent exponent is one divided by temperature. Do not apply the division at zero.");
table("filters","Which choices survive a filter?","Start each experiment with late 60%, cold 25%, today 15%. Keep the most likely choices first.",
 ["Control","Rule","Result before a new draw"],[
 ["Top-k = 2","Keep the first two choices.","late and cold"],
 ["Top-p = 0.8","Keep enough choices to reach 80%.","60% falls short. 60% + 25% = 85%."],
 ["Top-p = 0.5","Keep enough choices to reach 50%.","late alone already reaches 60%."]],
 "After filtering to two, late gets 60 of the 85 remaining tickets, about 70.6%.",
 "Ask why 0.8 does not keep 80% of the words. It sets a threshold on their combined chance. Test controls separately.");
ask("budget","Can we ask for 50 more tokens?",
 "Imagine a model with room for 128 tokens. The instructions and formatting use 18, the history uses 50 and the new question uses 20.",
 "How many are already in use? How much space is left for the reply?",
 "Wait for 88 used and 40 free. Ask which material the student would remove and what evidence could be lost.");
panel("window","The context window","The context window is the total space for input and generated tokens in one request. This teaching example has 128 slots.",
 range("budget",0,90,50,"History tokens",'<div style="display:flex;height:78px;align-items:stretch;border:2px solid var(--rule)">'+["Rules","History","Question","Free"].map(label=>'<div data-slot style="border-right:2px solid var(--rule);background:var(--panel);display:grid;place-items:center;overflow:hidden">'+label+'</div>').join("")+'</div>'),
 "128 − 18 − 50 − 20 = 40 available. A request for 50 more would exceed this budget by 10.",
 "Reduce history to 40, then to 0. What question becomes impossible without the order number? Check the actual configured server limit separately.");
table("stop","Why did the reply end?","The output limit caps how many tokens the model may produce for this answer.",
 ["Cause","Illustrative result","What the app should check"],[
 ["Natural end","The model finishes “4821”.","Read the completed answer."],
 ["Stop text","The app asks to stop at a newline.","Check whether the first line is enough."],
 ["Length limit","The model reaches its cap after “48”.","Treat a length cutoff as incomplete."]],
 "A fluent response can still end early. Inspect the finish reason before trusting the result.",
 "Ask whether a final digit proves the number is complete. Trace the forthcoming recorded run.");
panel("policy-gap","Can Qwen know today’s shop policy?","The message mentions a delay of 45 minutes. Does the shop owe a refund?",
 box("Without a supplied policy","“Every order over 30 minutes late gets a refund.”\n\nAn invented claim is a hallucination.")+
 box("With a fictional policy","“Staff review late deliveries individually.”\n\nA previous automatic refund rule would be stale information."),
 "A true statement from last year can be wrong today. Ask for the current policy and leave approval to staff.",
 "Distinguish an invented rule from a once-valid rule. Ask how to check exactly what text the program supplied.");
panel("materials","Lab 1 · Open your workspace","Use Python 3.12. Create a new file called limit.py in your practice folder.",
 '<div style="display:grid;gap:20px">'+["ned-ai-bootcamp","ned-ai-bootcamp-slides"].map((name,i)=>'<a style="color:var(--cyan2)" href="https://github.com/ZafarAli110/'+name+'" target="_blank" rel="noopener">'+(i?"Slides source":"Bootcamp code")+' · '+name+' ↗</a>').join("")+'</div>',
 "The first exercise uses recorded replies. It runs offline with standard Python.",
 "10:15 AM. Start the 15-minute lab. If offline, use the next slide directly. Keep model installation out of this period.");
py("limit","Lab 1 · Did the model finish?","Replay two runs of “Reply with only the digits in order #4821.” Change only the output cap.",
 `# Each entry holds the returned text and finish reason.
runs = {2: ("48", "length"), 16: ("4821", "stop")}
limit = 2
text, reason = runs[limit]
print(text, reason)
# A cutoff must never become an order number.
print(reason != "length")`,
 "48 length\nFalse",
 "Set limit to 16. Predict both lines, run the file and explain why a complete reply can still be wrong.",
 "Expect 4821 stop and True. Return to the sampling screen and count five draws. Finish at 10:30 AM. Take a break until 10:45 AM.");
