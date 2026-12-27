import type { Slide } from "../../src/types.ts";
import run from "./word-run.json";

// Saved CPU predictions allow the same lesson to run without Python or Wi-Fi.
function view(id:string, title:string, question:string, panelHtml:string, conclusion:string, notes:string):Slide {
  return {id, part:"class-4", layout:"workshop", eyebrow:"Class 4 · Transformers & Autocomplete", title, question, panelHtml, conclusion, notes};
}
function grid(...rows:string[][]) {
  return '<table>'+rows.map((row,i)=>{
    const tag=i?"td":"th";
    return "<tr>"+row.map(item=>"<"+tag+">"+item+"</"+tag+">").join("")+"</tr>";
  }).join("")+"</table>";
}
function focus(big:string, detail:string) {
  return '<div class="formula">'+big+'<small>'+detail+'</small></div>';
}
function flow(...items:string[]) {
  return '<div class="flow">'+items.map(text=>'<div>'+text+'</div>').join("")+'</div>';
}
function python(source:string,result:string) {
  return '<pre>'+source+'</pre><div class="result"><b>OUTPUT</b>'+result+'</div>';
}
function live(name:string, fallback:string) {
  const snapshot=["heads","generate","tokens"].includes(name)?' data-run="'+encodeURIComponent(JSON.stringify(run))+'"':"";
  return '<div data-classroom="'+name+'"'+snapshot+' style="width:100%">'+fallback+'</div>';
}
const pair=grid(["Start typing","Predict one more word"],["I am interested in machine","?"],["I am repairing the machine","?"]);

export const autocompleteSlides:Slide[]=[
view("ghost-text","What should appear in grey?",
"Imagine your editor suggests the next word. Compare both sentences before writing any code.",
grid(["Prompt","Your guess"],["I am interested in machine ______","?"],["I am repairing the machine ______","?"])+
focus("Same last word: “machine”","Why should the suggestion change?"),
"The earlier words give the clue. Today we see how a pretrained Transformer uses that context to predict the next token.",
"9:40 AM. Give everyone ten seconds. Invite two different guesses before moving to the big-picture Transformer slide."),

view("what-is-transformer","What is a Transformer?",
"A Transformer is the neural-network architecture behind modern LLMs. It reads text as tokens, mixes context with attention, and scores what comes next.",
flow(
  "<b>1 · Tokens</b>Split text into pieces and give each an ID.",
  "<b>2 · Embeddings + Position</b>Look up a number vector for each token and mark its place.",
  "<b>3 · Self-Attention</b>Let each token use clues from earlier words.",
  "<b>4 · Next Token</b>Score every possible next piece and pick one."
),
"Big LLMs like GPT, Claude and Gemini are Transformers scaled up to billions of parameters and trained to predict the next token.",
"Spend 3 minutes here before any code. Keep it visual and high level. Mention that prompt engineering and RAG come later in Module 6."),

view("encoder-decoder","Two ways to use a Transformer",
"Different tasks need different visibility. Compare reading a full review with predicting the next word.",
grid(
  ["Design","What it sees","Example use"],
  ["Encoder","Full text in both directions","Classify a finished review or search meaning"],
  ["Causal decoder","Only current and earlier tokens","Autocomplete and LLMs (like Pythia-14M and GPT)"],
  ["Encoder + decoder","Reads full source, generates output one token at a time","Translate a sentence"]
),
"Our autocomplete app uses a causal decoder. It can never peek at words that have not been typed yet.",
"Point out that EleutherAI/pythia-14m is a small causal decoder trained to predict the next token. No architecture code needed."),

view("simple-tokens","Step 1a · Tokenization in plain Python",
"Start simple: split a sentence at spaces and assign each word its index as an ID.",
python(`words = "I am interested in machine".lower().split()
vocab = {word: i for i, word in enumerate(words)}
ids = [vocab[w] for w in words]
print(words)
print(ids)`,`['i', 'am', 'interested', 'in', 'machine']
[0, 1, 2, 3, 4]`),
"That is the core idea: split text and give each piece an integer ID. What happens when a brand-new word like ‘unbelievable’ appears?",
"Run demo_1_simple_word_ids() in 01_tokenization.py first so students see the idea with zero libraries."),

view("tokens","Step 1b · Real model tokenizer (Pythia-14M)",
"A model reads integer token IDs, not raw letters. Run 01_tokenization.py with the real Pythia-14M tokenizer.",
python(`from transformers import AutoTokenizer
tokenizer = AutoTokenizer.from_pretrained("EleutherAI/pythia-14m")
sentence = "I am interested in machine"
print(tokenizer.tokenize(sentence))
print(tokenizer(sentence)["input_ids"])`,`Tokens: ['I', 'Ġam', 'Ġinterested', 'Ġin', 'Ġmachine']
IDs:    [42, 717, 6110, 275, 5145]
Length: 5 tokens`),
"Notice ‘Ġ’ marks a leading space. Both sentences end in ID 5145 (‘ machine’). Try adding ‘unbelievable’ to see subword pieces.",
"9:55 AM. Run 01_tokenization.py. Emphasize that IDs are labels (like roll numbers), not numbers with size meaning."),

view("embeddings","Step 2 · Embeddings and word order",
"Each token ID looks up a learned row of numbers called an embedding. Pythia-14M stores 128 numbers per token.",
python(`# From 02_embeddings.py (EleutherAI/pythia-14m)
input_ids = tokenizer(sentence, return_tensors="pt")["input_ids"]
with torch.inference_mode():
    embeddings = model.get_input_embeddings()(input_ids)
print(list(embeddings.shape), embeddings[0, -1, :4].tolist())`,`Shape: [1, 5, 128]   # 1 sentence, 5 tokens, 128 numbers each
Last token ID: 5145  # ‘ machine’
First 4 numbers: [-0.012, 0.016, 0.04, 0.014]`),
"‘ machine’ gets the exact same starting vector in both sentences. Adding positional information keeps ‘dog bites man’ distinct from ‘man bites dog’.",
"10:05 AM. Run 02_embeddings.py. Confirm both sentences print [-0.012, 0.016, 0.04, 0.014]. Position tells the Transformer where each token sits."),

view("attention","Step 3 · Self-attention uses earlier words",
"If ‘ machine’ starts with the same vector in both sentences, how can the model tell studying from repairing? Suppose we share 100% of focus across earlier words.",
live("share","For interested, in and machine, one possible focus split is 70%, 10% and 20%."),
"Self-attention lets each token pull context from earlier tokens in the same sentence. No extra code is needed to grasp the idea.",
"10:15 AM. Let students adjust focus intuitively. Emphasize that these shares are illustrative, not hard-coded rules."),

view("qkv-roles","Query, Key and Value (no math)",
"Think of self-attention like searching a shelf of folders. Every token creates three roles from its own vector.",
grid(
  ["Role","Plain-English question","In our sentence"],
  ["Query (Q)","What am I looking for?","‘ machine’ asks for clues about the action"],
  ["Key (K)","What label describes me?","‘ interested’ and ‘ repairing’ advertise their labels"],
  ["Value (V)","What meaning do I share?","The matching words contribute context to ‘ machine’"]
),
"Q and K decide how strongly two words match. V supplies the information blended together. Training learns these roles automatically.",
"Keep this strictly conceptual. If curious students ask for the exact arithmetic, point them to the Bonus section at the end of the deck."),

view("multi-head","Multiple heads and the causal mask",
"Instead of reading a sentence with one highlighter, a Transformer uses several attention heads in parallel.",
flow(
  "<b>Multi-head attention</b>Several heads look for different clues at once (grammar, actions, nearby nouns).",
  "<b>Causal mask</b>Blocks future words so the model predicts strictly from left to right."
),
"Together, multiple heads plus the causal mask let the model understand context without cheating by seeing future answers.",
"10:25 AM. No matrix shapes or manual softmax here. Connect causal mask briefly to data leakage from Module 3."),

view("logits-softmax","Logits and softmax: raw scores to percentages",
"The final layer outputs one raw score (a logit) for each of the 50,304 possible tokens. How do we turn those into percentages?",
flow(
  "<b>1 · Logits (raw scores)</b>Any real numbers (like -2.4, 0.0, 9.1). Higher means more preferred, but they do not sum to 1.",
  "<b>2 · Softmax</b>Applies torch.softmax(logits, dim=-1) to make every score positive and sum to 100%.",
  "<b>3 · Probabilities</b>Clean percentages we can rank or sample from (for example, ‘ learning’ 31.6%)."
),
"In code, call model.eval() and torch.inference_mode() before reading logits so predictions stay consistent and fast.",
"Bridge from Q/K/V and multi-head attention to the real Pythia-14M output table on the next slide."),

view("pretrained-inference","Step 4 · Ask Pythia-14M what comes next",
"Run 03_next_token_prediction.py on real Pythia-14M (28 MB, CPU-friendly). Compare the top candidate next tokens for three prompts.",
grid(
  ["Prompt","Top 1","Top 2","Top 3","Takeaway"],
  ["I am interested in machine","‘ learning’ 31.6%","‘-’ 4.3%","‘ design’ 1.9%","Uses ‘interested in’"],
  ["I am repairing the machine","‘.’ 20.4%","‘,’ 10.1%","‘ and’ 7.7%","‘ learning’ disappears"],
  ["The capital of France is","‘ the’ 17.6%","‘ a’ 7.7%","‘ in’ 2.1%","Small model fails facts"]
),
"Same ending word, different predictions. Always test real prompts: small models sound fluent yet fail basic facts.",
"10:35 AM. Run 03_next_token_prediction.py live. First download needs internet once; afterwards it runs offline from cache in ~25 to 110 ms on CPU."),

view("ghost-text-playground","How does one token become a sentence?",
"A causal model generates text one piece at a time. Each chosen token is appended to the prompt for the next step.",
live("generate","machine learning → helps → people → solve → problems → end"),
"With Pythia-14M, model.generate() repeats this loop automatically until max_new_tokens or a stop token is reached.",
"10:45 AM. Contrast this saved step-by-step trace with the generated line printed at the bottom of 03_next_token_prediction.py."),

view("sampling","Greedy choice vs sampling",
"Try sampling from three example scores. Greedy always picks the highest score; sampling draws using the probabilities.",
live("sample","At temperature 1, scores 3, 2, 1 give learning 66.5%, today 24.5%, vision 9.0%."),
"Lower temperature favours the leader. Top-k keeps only the k highest-scoring tokens. Sampling changes variety, not knowledge.",
"10:55 AM. Adjust temperature and top-k live. Break at 11:00 AM, then continue with inference cost, failure cases, FastAPI and Streamlit."),
];

const extraExamples:Slide[]=[
view("word-split","Toy tokenizer · Split at spaces",
"Tokenization means splitting text into pieces called tokens. Our tiny rule simply splits at spaces.",
python(`sentence = "I am interested in machine"
# Lowercase and split at spaces.
tokens = sentence.lower().split()
print(tokens)
# Count the words.
print(len(tokens))`,"['i', 'am', 'interested', 'in', 'machine']\n\n5"),
"Add the word “learning” at the end. How many tokens will you have now?",
"Optional scratch-model walkthrough. Run bonus scripts to compare word tokens with Pythia subwords."),
view("bonus-tokens","Toy tokenizer · Interactive ID lookup",
"Select a sentence and a word in the 16-sentence Tiny Transformer vocabulary.",
live("tokens","i → 6, am → 7, interested → 8, in → 9, machine → 0. Count five positions, starting at 0."),
"A vocabulary is the list of possible tokens. A token ID selects a row in that list. A larger ID gives a word no extra importance.",
"Optional interactive word-ID lookup for the toy Tiny Transformer."),
view("saved-embedding","Toy model · Look up a saved word row",
"An embedding is a list of numbers the model learned for a token. An ID selects that list. Switch sentences and compare the last word.",
live("savedWord","In both sentences, machine has ID 0. Its saved row starts with 1.84 and 1.60. Our small model stores 16 numbers per word."),
"The same word gets the same row. The editor can still use the earlier words when choosing what comes next.",
"Optional Tiny Transformer inspection saved from web/train_transformer.py."),
view("tiny-model","Toy model · Run the local Tiny Transformer",
"Read both sentences aloud, then compare with the 16-sentence Tiny Transformer.",
python(`# From the repository root after setup
cd week4/day2/01_transformers_and_inference
python web/train_transformer.py
python -m streamlit run web/app.py`,"Select ‘Tiny Transformer’ in the dropdown.\n\nWould you accept the same ending twice?"),
"A model trained on 16 sentences shows why real pretrained weights generalize far better.",
"Bonus only. Keep Pretrained Pythia-14M as the default during class."),
view("model-check","Toy model · One saved CPU run",
"Here are the top three next words from the 16-sentence Tiny Transformer.",
grid(["Prompt","learning","today","vision"],["I am interested in machine","52.8%","20.4%","12.9%"],["I am repairing the machine","38.0%","35.5%","13.9%"]),
"Even with earlier words changing the probabilities, the tiny model still picked learning twice.",
"Bonus comparison with Pythia-14M."),
view("pythia-run","Pretrained script reference",
"From the repository root, install the optional dependencies once. Use the cached model on later runs.",
python(`python -m pip install -r week4/requirements-transformers.txt
cd week4/day2/01_transformers_and_inference
python bonus/05_pretrained_inference.py`,"Input [1, 5]\n\nWith four new tokens the full result is [1, 9]."),
"The script prints the token pieces, probabilities, sampled text and generation time. A stop token can end the suggestion early.",
"Bonus reference matching bonus/05_pretrained_inference.py."),
view("autocomplete-engines","Version 1 · Copy a familiar ending",
"A prefix is the beginning you already typed. Look for a saved sentence that begins with the same text.",
python(`text = "I am interested in machine"
saved = "i am interested in machine learning"

# Skip the part already typed.
if saved.startswith(text.lower()):
    print(repr(saved[len(text):]))`,"' learning'\n\nThe first space separates the words."),
"Try “I love machine” next. Does a stored sentence have to begin exactly that way?",
"Use Prefix lookup in the Streamlit editor. This copies the first match. It never adjusts a weight."),
view("lookup-live","Try to break prefix lookup",
"Press Tab to accept the suggested text. Then replace the input with “I love machine”.",
'<div data-ghost-demo style="width:90%"><div style="padding:16px;background:var(--panel);font:26px var(--mono)"><span data-ghost-visible></span><em data-ghost-suggestion style="color:var(--muted)"></em></div><label>Type here<input data-ghost-input value="I am interested in machine" style="display:block;font:inherit;width:100%;padding:10px;margin:8px 0"></label><button data-ghost-accept>Accept · Tab</button> <button data-ghost-dismiss>Dismiss · Esc</button><br><output data-ghost-status aria-live="polite">The grey text is optional.</output></div>',
"No sentence in our training list begins with “I love machine”. How can we break the text into reusable pieces?",
"Let a student dismiss with Escape. The same list is in web/examples.py. If offline, the editor still works."),
view("id-test","Why can’t we use an ID like study hours?",
"Study hours measure time. An ID is a label, like a student’s roll number. Try the old rule with weight 10 and bias 0. What if we relabel machine?",
live("relabel","With ID 0 the score is 10 × 0 = 0. With a pretend ID of 7 the same word scores 70."),
"Only the label changed. Multiplying the ID treats a larger label as more of something. What if the ID just tells us where to look?",
"Run demo_1 in bonus/01_embedding_math.py."),
view("bonus-embeddings","Where did [0.6, 0.2] come from?",
"We chose those two numbers by hand to make the example easy. An embedding is a row of numbers the model can learn for a token. Select a word.",
live("lookup","ID 0 selects the row for machine. We put [0.6, 0.2] in that row for this exercise."),
"The ID selects the row. We can change one word’s numbers without renumbering any words. Neither number is a probability.",
"Run demo_2 in bonus/01_embedding_math.py."),
view("embedding-training","Where do the real numbers come from?",
"PyTorch starts each word with 16 random numbers. Follow the first two for machine in one recorded training run. What stays fixed?",
live("rowhistory","Machine keeps ID 0. Its first two numbers go from [1.9269, 1.4873] at startup to [1.8415, 1.5991] after 31 updates."),
"A wrong prediction contributes to the loss. Backpropagation finds slopes for the numbers in the row. The optimizer adjusts them to help predict words.",
"Run demo_3 in bonus/01_embedding_math.py."),
view("position-info","Does machine change when it moves?",
"Back to our hand-made table. A vector is a list of numbers in order. Move machine from the fifth word to the first. Which vector changes?",
live("position","At position 4, machine uses [0.6, 0.2] + [0.1, 0.3] = [0.7, 0.5]."),
"The word keeps ID 0 and the same word vector. A second table gives each position its own vector. Add matching entries to include word order.",
"Run demo_4 in bonus/01_embedding_math.py."),
view("context-gap","What does machine know so far?",
"Switch sentences. Watch the last word. Can its word and position numbers alone tell us whether someone is studying or repairing something?",
live("beforeMix","In both sentences machine has ID 0 at position 4. Its starting numbers are [0.6, 0.2] + [0.1, 0.3] = [0.7, 0.5]."),
"The earlier words carry different clues. The last position still has the same numbers. How can it use those clues?",
"Run demo_1 in bonus/02_attention.py."),
view("qkv-source","Where do Q, K and V come from?",
"Start a separate hand calculation. We chose [1, 0] for machine to keep the sums small. Select a word and follow its two numbers through three rules.",
live("makeQkv","For machine, input [1, 0] gives Q = [1 + 0, 2 × 1] = [1, 2], K = [0, 1] and V = 20 × 1 + 10 × 0 = 20."),
"Each rule uses different weights, like our neuron. We chose easy weights and zero biases. The real Transformer learns its weights during training.",
"Run demo_2 in bonus/02_attention.py."),
view("qkv-weights","Who chooses those weights?",
"Our practice value uses weights 20 and 10. Keep the input for machine fixed at [1, 0]. What does each weight multiply?",
python(`# One neuron with two inputs and zero bias.
first = 1
second = 0
value = 20 * first + 10 * second
print(value)`,"20 × 1 + 10 × 0\n= 20"),
"In our app, PyTorch starts the weights randomly. Backpropagation and the optimizer adjust them as the model practises predicting words. Every position uses the same three learned rules.",
"Point to self.attention in web/transformer.py."),
view("qkv-match","How well does each key match?",
"Keep the query we calculated for machine, [1, 2]. Compare it with each key. Multiply matching numbers, then add.",
grid(["Word","Key","Calculation","Match score"],["interested","[1, 0]","1 × 1 + 2 × 0","1"],["in","[1, 1]","1 × 1 + 2 × 1","3"],["machine","[0, 1]","1 × 0 + 2 × 1","2"]),
"This multiply-and-add operation is a dot product. Which word has the highest match score? What will its share be?",
"Manual dot-product calculation for curious learners."),
view("qkv-shares","Turn three scores into three shares",
"Use the same softmax as the grade example. Python’s math.exp turns each score into a positive amount. Then divide by the total.",
grid(["Word","Match score","Positive amount","Share of the total"],["interested","1","exp(1) ≈ 2.72","2.72 ÷ 30.19 ≈ 9.0%"],["in","3","exp(3) ≈ 20.09","20.09 ÷ 30.19 ≈ 66.5%"],["machine","2","exp(2) ≈ 7.39","7.39 ÷ 30.19 ≈ 24.5%"]),
"The three amounts total about 30.19 before rounding individual entries. Together the shares are 100%. What do we do with them?",
"Softmax over three input positions."),
view("qkv-mix","How does a match become information?",
"First use softmax directly. It turns scores 1, 3 and 2 into shares. Give each word one number to contribute as its value.",
grid(["Word","Share","Value","Share × value"],["interested","9.0%","10","0.090 × 10 ≈ 0.90"],["in","66.5%","30","0.66524 × 30 ≈ 19.96"],["machine","24.5%","20","0.24473 × 20 ≈ 4.89"]),
"Using full precision, the contributions sum to 25.75 when rounded. This is one combined number inside the model.",
"Weighted sum of values."),
view("qkv-live","Change one number at a time",
"Change only V for “in”. Reset and try K, then Q. Which columns move?",
live("qkv","Query [1, 2] gives shares 9.0%, 66.5%, 24.5% and a combined value of 25.75 before scaling."),
"Queries and keys choose the shares. Values supply the information we mix.",
"Interactive Q/K/V calculator."),
view("context-result","Can machine now use the earlier words?",
"Switch sentences. Keep the query fixed. Which keys and values change?",
live("afterMix","Before attention, machine has the same practice input [1, 0]. After mixing three values, the study example gives 25.75 and the repair example gives 18.45."),
"The last position now uses earlier words. A later layer scores possible next words.",
"Run demo_3 in bonus/02_attention.py."),
view("qkv-scale","Why divide the scores before softmax?",
"With long keys, dot products can grow large. Softmax may give nearly everything to one position. Scaling helps control this effect.",
grid(["Step","Our three positions"],["Count the numbers in a key","Two numbers, so the divisor is √2, about 1.414."],["Divide each score by √2","1, 3, 2 become about 0.71, 2.12, 1.41."],["Apply softmax","14.0%, 57.6%, 28.4%"],["Combine the same values","0.140 × 10 + 0.576 × 30 + 0.284 × 20 ≈ 24.36"]),
"The square root of 2 is the positive number that multiplies by itself to give 2. Switch scaling on in the calculator to check.",
"Scaling by sqrt(d_k)."),
view("attention-python","The same calculation in PyTorch",
"Each row of keys meets the query once. The @ operator does the multiply-and-add calculation for us.",
python(`import math
import torch
query = torch.tensor([1., 2.])
keys = torch.tensor([[1., 0.], [1., 1.], [0., 1.]])
values = torch.tensor([10., 30., 20.])
scores = keys @ query  # One match per key.
shares = torch.softmax(scores / math.sqrt(2), dim=0)
print(round((shares @ values).item(), 2))`,"24.36"),
"Uncomment demo_4() in bonus/02_attention.py to check the scaled result. Both calculations use the same keys and values.",
"Optional PyTorch verification of the hand calculation."),
view("next-char","One sentence gives several training questions",
"A token is one piece of text. For our small model one word is one token. Predict the next word using only what comes before it.",
live("target","Given i am interested in machine, the next training answer is learning."),
"The same idea as predicting a grade applies here. Give each possible answer a score, then use softmax to get probabilities.",
"Run demo_1 in bonus/03_scores.py."),
view("mask","How could a model cheat during training?",
"Each row predicts the word immediately to its right. Select a row and inspect which words it can see. Try turning protection off.",
live("mask","At interested only i, am and interested are visible. The correct next word in is hidden."),
"A causal mask blocks future positions before softmax. A blocked position gets zero share. The current word stays visible.",
"Interactive causal mask demo."),
view("bonus-multi-head","Saved attention shares from two heads",
"Inspect how two learned heads attended inside one saved Tiny Transformer run.",
live("heads","In one saved run at machine, head 1 mostly used machine and head 2 mostly used interested."),
"These are measured input shares from one training run. The model combines the two results. A high share alone cannot explain a prediction.",
"Optional measured head weights from web/word-run.json."),
view("block","Follow one sentence through the block",
"Start with five words. A block is a set of layers that can be repeated. Keep track of the numbers for each word.",
live("block","5 IDs → 5 vectors of 16 numbers → 2 heads → hidden layer → 51 scores per position."),
"Attention mixes information across words. The feed-forward network applies the same hidden layer separately at each position.",
"Optional architecture trace matching web/transformer.py."),
view("sequence-length","Read the shapes before running Python",
"A batch groups sentences. Sequence length counts positions in each sentence. For one prompt, i am interested in machine, length is five.",
grid(["Stage","Shape","Read it aloud"],["Word IDs","[1, 5]","One sentence with five words."],["With positions","[1, 5, 16]","Each word now has 16 numbers."],["Attention shares","[1, 2, 5, 5]","Two heads. Each of five queries compares five positions."],["Word scores","[1, 5, 51]","Each position scores 50 words plus one end marker."] ),
"The final row contains 51 possible next answers. Its softmax is over the vocabulary. Attention uses softmax over visible input positions.",
"Optional tensor shape walkthrough."),
view("choose-word","Which word gets the highest score?",
"Attention combines information from the input. A separate output layer scores the possible next tokens. Try three invented scores for “I am interested in machine”.",
grid(["Possible next word","Score","Probability after softmax"],["learning","3","66.5%"],["today","2","24.5%"],["vision","1","9.0%"]),
"Choosing the largest probability gives learning. These percentages describe possible answers. Attention shares describe input positions.",
"Run demo_2 in bonus/03_scores.py."),
view("counts","Optional comparison · Count what follows machine",
"In 16 invented training sentences, machine has a following word 11 times. Each occurrence is one vote.",
live("counts","Learning has 6 votes, today has 3 and vision has 2. Learning gets 6 ÷ 11 = 54.5%."),
"Divide each count by the total to get a share. Add votes for today. How many does it need to win outright?",
"Use optional_counting_rule in bonus/03_scores.py."),
view("same-ending","Where does the counter fail?",
"Cover the first four words in both rows. If the program sees only machine, can it tell the prompts apart?",
pair,
"Uncover the earlier words. Which clues changed your prediction? The counter ignores all the earlier words.",
"Bonus comparison showing why earlier context matters."),
];
export const transformerBonus:Slide[]=extraExamples.map(slide=>({
  ...slide,part:"transformer-bonus",eyebrow:"Optional bonus · Inside the Transformer"
}));
