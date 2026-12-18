// Workshop controls run inside the offline deck. No network or Python kernel required.
for (const graph of document.querySelectorAll<SVGElement>("[data-plot]")) {
  const mode = graph.dataset.plot;
  const panel = graph.parentElement!;
  const [weight,bias] = panel.querySelectorAll<HTMLInputElement>("input:not([data-distance])");
  const distance=panel.querySelector<HTMLInputElement>("[data-distance]");
  const plotted=new Set([0]);
  let guess:number|undefined;
  const noisy = mode === "noisy";
  const points = [[1,12],[3,16],[5,20],...(noisy?[[3,19],[5,18]]:[])];
  const x = (d:number)=>65+d*84;
  const y = (v:number)=>248-v*(weight?5:9);
  const line=(a:number,b:number,c:number,d:number,color="rule",width=1,dash="")=>
    `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--${color})" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  const label=(a:number,b:number,t:string)=>`<text x="${a}" y="${b}" text-anchor="middle">${t}</text>`;
  const dot=(a:number,b:number)=>`<circle cx="${x(a)}" cy="${y(b)}" r="7" fill="var(--coral)" stroke="var(--paper)" stroke-width="2"/>`;
  const ring=(a:number,b:number)=>`<circle cx="${x(a)}" cy="${y(b)}" r="9" fill="var(--paper)" stroke="var(--cyan2)" stroke-width="4"/>`;
  function draw(w=2,b=10){
    let svg=label(86,19,"Minutes")+label(528,296,"Distance (km)");
    for(let i=0;i<=6;i++) svg+=label(x(i),271,String(i))+line(x(i),30,x(i),248,"border-subtle");
    for(let i=0;i<=40;i+=weight?10:4){
      if(y(i)<30)break;
      svg+=label(38,y(i)+6,String(i))+line(65,y(i),569,y(i),"border-subtle");
    }
    svg+=line(65,30,65,248,"ink",2)+line(65,248,569,248,"ink",2);
    if(mode!=="dot" && mode!=="orders" && mode!=="guess") svg+=line(x(0),y(b),x(6),y(6*w+b),"cyan2",4);
    const guide=(a:number,c:number,d:number,e:number)=>line(x(a),y(c),x(d),y(e),"coral",3,"6 4");
    if(mode==="dot") svg+=guide(1,0,1,12)+guide(0,12,1,12)+dot(1,12);
    else {
      if(mode==="slope") svg+=guide(1,12,3,12)+guide(3,12,3,16)+label(x(2),y(12)+23,"2 km")+label(x(3)+36,y(14)+5,"4 min");
      if(mode==="intercept") svg+=ring(0,10)+label(109,y(10)-28,"(0, 10)");
      if(mode==="guess" && guess===undefined) svg+=guide(4,0,4,22)+label(x(4),y(22)-7,"?");
      let total=0, absTotal=0;
      for(const [index,[a=0,v=0]] of points.entries()){
        if(mode==="orders" && !plotted.has(index)) continue;
        if(mode==="orders" || mode==="guess") svg+=label(x(a),y(v)-17,["A","B","C"][index]+" · "+v+" min");
        if(weight) svg+=guide(a,v,a,w*a+b);
        svg+=dot(a,v);
        total+=(w*a+b-v)**2;
        absTotal+=Math.abs(w*a+b-v);
      }
      if(mode==="clean" || mode==="six" || distance || guess!==undefined){
        const km=distance ? Number(distance.value) : mode==="six" ? 6 : 4;
        const wait=guess ?? 10+2*km;
        svg+=guide(km,0,km,wait)+guide(0,wait,km,wait)+ring(km,wait);
        if(mode!=="guess") svg+=label(x(km),y(wait)-18,wait+" min");
        if(distance){
          panel.querySelector("[data-distance-label]")!.textContent=km+" km";
          panel.querySelector("output")!.textContent="Kitchen 10 min + ride "+(2*km)+" min = "+wait+" minutes from checkout.";
        }
      }
      if(weight){
        panel.querySelector("[data-w]")!.textContent=w.toFixed(2);
        panel.querySelector("[data-b]")!.textContent=b.toFixed(2);
        panel.querySelector("output")!.textContent="4 km → "+(4*w+b).toFixed(2)+" min"+(noisy?"  ·  MSE "+(total/5).toFixed(2):"  ·  Total miss "+absTotal.toFixed(2)+" min");
      }
    }
    graph.innerHTML=svg;
  }
  if(mode==="orders"){
    const buttons=panel.querySelectorAll<HTMLButtonElement>("[data-order]");
    for(const button of buttons) button.onclick=()=>{
      plotted.add(Number(button.dataset.order));
      button.disabled=true;
      panel.querySelector("output")!.textContent=plotted.size===3?"All three orders are on the graph. What do you notice?":plotted.has(1)?"Now find 5 km and move up to 20 minutes.":"Now find 3 km and move up to 16 minutes.";
      draw();
    };
    panel.querySelector("[data-clear-orders]")!.addEventListener("click",()=>{
      plotted.delete(1); plotted.delete(2);
      buttons.forEach(button=>button.disabled=false);
      panel.querySelector("output")!.textContent="Start with order B. Where should its dot go?";
      draw();
    });
  }
  if(mode==="guess"){
    const choose=(minutes?:number)=>{
      guess=minutes;
      panel.querySelector("output")!.textContent=minutes===undefined?"Look at the waits for 3 km and 5 km. Where would 4 km sit between them?":
        minutes===18?"Exactly. The ring sits halfway between 16 and 20 minutes. You found your prediction again.":
        "That matches the "+(minutes===16?3:5)+" km order. Try the height halfway between the two waits.";
      draw();
    };
    for(const button of panel.querySelectorAll<HTMLButtonElement>("[data-minutes]")) button.onclick=()=>choose(Number(button.dataset.minutes));
    panel.querySelector("[data-retry]")!.addEventListener("click",()=>choose());
  }
  if(distance){
    distance.oninput=()=>draw();
    panel.querySelector("[data-home-distance]")!.addEventListener("click",()=>{distance.value="3";draw()});
  }
  if(weight&&bias){
    const set=(w:number,b:number)=>{weight.value=String(w);bias.value=String(b);draw(w,b)};
    panel.addEventListener("input",()=>draw(+weight.value,+bias.value));
    panel.querySelector("[data-fit]")!.addEventListener("click",()=>set(noisy?45/28:2,noisy?323/28:10));
    panel.querySelector("[data-reset]")!.addEventListener("click",()=>set(1,6));
    set(1,6);
  } else draw();
}

// Validation probabilities in notebook row order, rounded to six decimals.
const risks=[0.409413,0.042654,0.04434,0.028878,0.000334,0.142995,0.165978,0.172581,0.048361,0.014373,0.009258,0.102434,0.029022,0.137247,0.270137,0.014471,0.060334,0.003068,0.03691,0.001298,0.093747,0.020974,0.08182,0.421991,0.007728,0.390707,0.01868,0.194858,0.014724,0.133497,0.77096,0.014731,0.095447,0.004169,0.002806,0.008309,0.030593,0.508025,0.300937,0.088403,0.011379,0.065458,0.11658,0.030772,0.238052,0.002787,0.025238,0.002398,0.004511,0.01981,0.199094,0.013474,0.005305,0.003612,0.785602,0.016856,0.028878,0.605799,0.000393,0.810832];
const lateRows = new Set([0,23,25,30,31,54,59]);
for(const slider of document.querySelectorAll<HTMLInputElement>("[data-cut]")){
  const panel=slider.closest(".ws-panel")!;
  function score(){
    const counts=[0,0,0,0];
    risks.forEach((p,i)=>{
      const cell=(lateRows.has(i)?2:0)+Number(p>=+slider.value);
      counts[cell]=counts[cell]!+1;
    });
    const [,fp=0,fn=0,tp=0]=counts;
    panel.querySelectorAll("td strong").forEach((cell,i)=>cell.textContent=String(counts[i]));
    panel.querySelector("label b")!.textContent=(+slider.value).toFixed(2);
    panel.querySelector("output")!.textContent=`Precision ${tp+fp?(tp/(tp+fp)).toFixed(2):"undefined"}  ·  Recall ${(tp/7).toFixed(2)}  ·  F1 ${(2*tp/(2*tp+fp+fn)).toFixed(2)}`;
  }
  slider.oninput=score;
  score();
}
for(const btn of document.querySelectorAll<HTMLButtonElement>("[data-depth]")){
  btn.onclick=()=>{
    const panel=btn.closest(".ws-panel")!;
    const [tr,val]=btn.dataset.depth!.split(",").map(Number);
    panel.querySelectorAll<HTMLElement>("i").forEach((el,i)=>{
      const score=(i?val:tr)!;
      el.style.width=score*100+"%";
      el.parentElement!.nextElementSibling!.textContent=score.toFixed(2);
    });
    panel.querySelector("output")!.textContent="Selected depth · "+btn.textContent;
  };
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-city]")) {
  const activity = button.closest(".token-demo")!;
  button.addEventListener("click", () => {
    for (const option of activity.querySelectorAll("button")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    activity.querySelector("span")!.textContent = "Islamabad";
    activity.querySelector("output")!.textContent =
      (button.textContent === "Islamabad" ? "Correct. " : "The capital is Islamabad. ") +
      "Example scores  ·  Islamabad 94%  ·  Karachi 3%  ·  Lahore 2%  ·  Other 1%";
  });
}
const branches = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle("visible", entry.isIntersecting);
});
document.querySelectorAll(".ai-tree").forEach(diagram => branches.observe(diagram));

const prediction = document.querySelector<HTMLFormElement>(".prediction-form");
if (prediction) {
  const guess = prediction.querySelector("input")!;
  const feedback = prediction.querySelector("output")!;
  guess.addEventListener("input", () => {
    feedback.textContent = "How did you get that number?";
  });
  prediction.addEventListener("submit", event => {
    event.preventDefault();
    if (guess.valueAsNumber === 18) {
      guess.blur();
      prediction.querySelector<HTMLButtonElement>("[data-go]")!.click();
      return;
    }
    feedback.textContent = guess.valueAsNumber === 8
      ? "8 minutes covers the ride. How long did the pizza take to prepare? Add that time too."
      : "Try again. 4 km is halfway between 3 km and 5 km. What time is halfway between their waits?";
    guess.focus();
    guess.select();
  });
  prediction.querySelector("[data-go]")!.addEventListener("click", () => {
    prediction.reset();
    feedback.textContent = "Say your answer aloud or type it here.";
  });
}

// A second choice lets a student compare the reasons without leaving the example.
for(const activity of document.querySelectorAll<HTMLElement>(".decision")){
  const options=activity.querySelectorAll<HTMLButtonElement>("button[data-reason]");
  for(const option of options){
    option.addEventListener("click",()=>{
      for(const other of options) other.setAttribute("aria-pressed",String(other===option));
      activity.querySelector("output")!.textContent=option.dataset.reason!;
    });
  }
}
