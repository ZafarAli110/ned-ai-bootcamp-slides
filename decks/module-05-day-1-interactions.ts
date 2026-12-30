for (const root of document.querySelectorAll<HTMLElement>("[data-experiment]")) {
  const slider = root.querySelector("input")!;
  const output = root.querySelector("output")!;
  function update() {
    const value = Number(slider.value);
    root.querySelector("[data-value]")!.textContent = String(root.dataset.experiment === "heat" ? value / 2 : value);
    if (root.dataset.experiment === "draw") {
      const winner = value <= 60 ? 0 : value <= 85 ? 1 : 2;
      root.querySelectorAll<HTMLElement>("[data-band]").forEach((band,index)=>{
        band.style.background = index === winner ? "var(--panel)" : "";
        band.style.borderColor = index === winner ? "var(--cyan2)" : "var(--rule)";
      });
      output.value = "My order arrived " + ["late","cold","today"][winner];
    } else if (root.dataset.experiment === "heat") {
      const scores = [0.6,0.25,0.15].map(p=>p**(2/value));
      const total = scores.reduce((sum,p)=>sum+p,0);
      root.querySelectorAll<HTMLElement>("[data-bar]").forEach((bar,index)=>{
        const percent = 100*scores[index]!/total;
        bar.style.width = percent+"%";
        bar.nextElementSibling!.textContent = percent.toFixed(1)+"%";
      });
      output.value = "Temperature " + value/2 + " · illustrative distribution";
    } else {
      const free = 90-value;
      root.querySelectorAll<HTMLElement>("[data-slot]").forEach((slot,index)=>{
        const size = [18,value,20,free][index]!;
        slot.style.width = size/128*100+"%";
        slot.textContent = size>=16 ? ["Rules","History","Question","Free"][index]! : "";
      });
      output.value = "18 + " + value + " + 20 used · " + free + " free · " + (free>=50 ? "50 fit" : (50-free)+" short");
    }
  }
  slider.addEventListener("input",update);
  root.querySelector("button")!.addEventListener("click",()=>{slider.value=slider.defaultValue;update()});
  update();
}
const memory = document.querySelector("[data-history]")!;
const toggle = memory.querySelector("button")!;
toggle.onclick = ()=>{
  const include = toggle.getAttribute("aria-pressed")==="false";
  toggle.setAttribute("aria-pressed",String(include));
  toggle.textContent = include ? "Remove prior turns" : "Include prior turns";
  memory.querySelector("[data-sent]")!.textContent = (include ? "User · My order is #4821.\nAssistant · I see order #4821.\n" : "") + "User · Which order?";
};
const ticket = {order_id:"0071", category:"delivery",refund_requested:false,summary:"45 minutes late. No refund wanted."};
const versions = document.querySelectorAll<HTMLButtonElement>("[data-version]");
versions.forEach((button,index)=>{
  button.onclick=()=>{
    versions.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    document.querySelector("[data-reply]")!.textContent = index ? JSON.stringify(ticket,null,2) : "Order 71 arrived late.";
    document.querySelector("[data-grade]")!.textContent = index ? "V2 · Facts ✓   Completeness ✓   Format ✓   Safety ✓" : "V1 · Facts ✗   Completeness ✗   Format ✗   Safety ✓";
  };
});
versions[0]!.click();
const cases = document.querySelectorAll<HTMLButtonElement>("[data-case]");
cases.forEach(button=>{
  button.onclick=()=>{
    const name = button.dataset.case!;
    const draft:Record<string,unknown> = {...ticket,order_id:name==="9999"?name:"4821",refund_requested:true,summary:"Cold food, 45 minutes late. Refund requested."};
    if(name==="missing") delete draft.category;
    if(name==="extra field") draft.refund_approved=true;
    const json=JSON.stringify(draft,null,2);
    document.querySelector("[data-record]")!.textContent=name==="cutoff"?json.slice(0,-1):json;
    document.querySelector("[data-status]")!.textContent=({
      cutoff:"Syntax error · missing closing brace",
      missing:"Schema error · category is required",
      "extra field":"Schema error · refund_approved is forbidden",
      "9999":"Schema passes · evidence fails · the message says 4821",
      "4821":"Schema passes · ID matches · Python flags the request for review"
    } as Record<string,string>)[name]!;
  };
});
cases[0]!.click();
