// These traces represent fixed classroom cases. They make no network requests.
const scaleRoot = document.querySelector<HTMLElement>("[data-scale]")!;
const scale = scaleRoot.querySelector("input")!;
const diagram = scaleRoot.previousElementSibling!;
function stretch(){
  const factor=Number(scale.value);
  const x=3*factor, y=factor;
  const endX=55+60*x, endY=230-60*y;
  diagram.querySelector("[data-delay]")!.setAttribute("d","M55 230L"+endX+" "+endY);
  diagram.querySelector("[data-triangle]")!.setAttribute("d","M55 235H"+endX+"V"+endY);
  const squared=x*x+y*y;
  const cosine=x/Math.sqrt(squared);
  scaleRoot.querySelector("output")!.value="("+x+", "+y+") · "+x+" ÷ √"+squared+" ≈ "+cosine.toFixed(3);
  diagram.setAttribute("aria-label","Query (1, 0), praise (0, 2), delay ("+x+", "+y+")");
}
scale.oninput=stretch;
scaleRoot.querySelector("button")!.onclick=()=>{scale.value=scale.defaultValue;stretch()};
stretch();

const traces: Record<string,string[][]>={
  chain:[
    ["Dictionary","message contains the customer’s text.","Next step","Fill the named slot in the template."],
    ["Prepared prompt","System rule followed by the user’s words about #0071.","Next step","Pass these messages to the replay."],
    ["AIMessage","Its content is JSON text containing the string 0071.","Next step","Read the text and validate the fields."],
    ["Ticket","order_id = “0071”\nrefund_requested = False","Next step","Compare the original digits to the claimed ID."],
    ["Python boolean","The ID matches. The customer declined a refund.","Review flag · False","No review trigger. No refund is issued."]
  ],
  request:[
    ["0 s → 2 s · 1 call","Input accepted. The draft passes field and evidence checks.","200 · Checked ticket","Show the current draft with its review flag."],
    ["0 s · 0 calls","The text is empty after trimming spaces.","422 · Input rejected","Please enter a customer message."],
    ["0 s → 2 s → 4 s · 2 calls","Missing brace at 2 s. One correction also fails at 4 s.","502 · Invalid reply","No ticket available. Ask staff to review."],
    ["0 s → 3 s · 1 call","Wait requested = 4 s. A further 2 s would finish at 9 s, past the deadline.","503 · Service busy","Please try again later."],
    ["0 s → 8 s · 1 call","No reply before the shared deadline. Stop waiting.","504 · Deadline reached","The request timed out. No ticket was created."],
    ["0 s → 2 s · 1 call","Source #0071. Reply 71. Schema passes, evidence fails.","502 · Mismatch","Ask staff to check the order number."]
  ],
  policy:[
    ["A · #4821, late and cold","The customer asks for money back.","Review · True","delivery takes priority. A request requires review."],
    ["B · Cold biryani","No number in the source. The draft gives null.","Review · True","food_quality. The missing number triggers review."],
    ["C · #0071, no refund","The draft gives 0071 and no request.","Review · False","The ID matches and the request is absent."],
    ["Source #4821","The draft claims 9999. Both are strings of digits.","Reject the draft","An invented identifier fails the evidence check."],
    ["Source #4821 and #0071","The draft selects one of two orders.","Reject the draft","Ask staff to clarify which purchase is meant."]
  ]
};
for(const root of document.querySelectorAll<HTMLElement>("[data-sunday]")){
  const buttons = root.querySelectorAll("button");
  const view=root.querySelector<HTMLElement>("[data-view]")!;
  function select(index:number){
    buttons.forEach((button,i)=>{
      button.setAttribute("aria-pressed",String(i===index));
      button.style.borderColor=i===index?"var(--ink)":"var(--rule)";
      button.style.fontWeight=i===index?"700":"400";
    });
    const row=traces[root.dataset.sunday!]![index]!;
    view.replaceChildren();
    for(const column of [0,2]){
      const card=document.createElement("div");
      card.style.cssText="flex:1;padding:22px;white-space:pre-line;background:var(--panel);border-top:5px solid var(--cyan)";
      const label=document.createElement("b");
      label.textContent=row[column]!;
      card.append(label,"\n\n"+row[column+1]!);
      view.append(card);
    }
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  select(0);
}

// Assemble practice files from the visible examples so downloads cannot drift from the slides.
const practice:Record<string,string[]>={
  "similarity.py":["numpy"],
  "lesson.py":["model","recorded","policy","direct","template","fake","pipe","fail"],
  "live.py":["select","live","instructions","timing"],
  "api.py":["api","route"],
  "app.py":["form","submit"],
  "test_api.py":["test","spy"]
};
for(const [file,ids] of Object.entries(practice)){
  const source=ids.map(id=>document.querySelector("#sun-"+id+" [data-python]")!.textContent).join("\n\n");
  const link=document.createElement("a");
  link.href="data:text/plain;charset=utf-8,"+encodeURIComponent(source+"\n");
  link.download=file;
  link.textContent=file+" ↓";
  link.style.color="var(--cyan2)";
  document.querySelector("[data-sunday-files]")!.append(link);
}
