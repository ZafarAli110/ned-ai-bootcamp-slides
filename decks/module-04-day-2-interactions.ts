// Offline ghost-text interaction for the Module 4 autocomplete slide.
const ghostCorpus = [
  "machine learning helps people solve problems",
  "i am interested in machine learning",
  "machine vision recognises objects in images",
  "students build useful software with python",
  "neural networks learn patterns from examples",
  "attention helps a model use earlier context",
  "autocomplete predicts what may come next",
  "write code test ideas and improve the model",
  "i am repairing the machine today",
  "we are interested in machine learning",
  "we are repairing the machine today",
  "students are interested in machine learning",
  "students are repairing the machine today",
  "i am interested in machine vision",
  "i am studying machine learning",
  "we are studying machine learning"
];
for (const panel of document.querySelectorAll<HTMLElement>("[data-ghost-demo]")) {
  const input = panel.querySelector<HTMLInputElement>("[data-ghost-input]")!;
  const visible = panel.querySelector<HTMLElement>("[data-ghost-visible]")!;
  const suggestion = panel.querySelector<HTMLElement>("[data-ghost-suggestion]")!;
  const status = panel.querySelector<HTMLOutputElement>("[data-ghost-status]")!;
  const acceptButton = panel.querySelector<HTMLButtonElement>("[data-ghost-accept]")!;
  const dismissButton = panel.querySelector<HTMLButtonElement>("[data-ghost-dismiss]")!;
  let completion = "";
  let dismissed = false;

  function update() {
    const prefix = input.value;
    visible.textContent = prefix;
    completion = "";
    if (!dismissed && prefix.trim()) {
      const match = ghostCorpus.find((line) =>
        line.startsWith(prefix.toLowerCase()) && line.length > prefix.length
      );
      if (match) completion = match.slice(prefix.length);
    }
    suggestion.textContent = completion;
  }

  function accept() {
    if (!completion) return;
    input.value += completion;
    dismissed = false;
    update();
    status.textContent = "Suggestion accepted. The text is now part of the input.";
    input.focus();
  }

  function dismiss() {
    dismissed = true;
    completion = "";
    suggestion.textContent = "";
    status.textContent = "Suggestion dismissed. Keep typing to request another.";
  }

  input.addEventListener("input", () => {
    dismissed = false;
    update();
    status.textContent = completion ? "The grey text is optional." : "No matching continuation.";
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && completion) {
      event.preventDefault();
      accept();
    } else if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
    }
  });
  acceptButton.addEventListener("click", accept);
  dismissButton.addEventListener("click", dismiss);
  update();
}

// All graphs run locally, including when the HTML file is opened directly.
type MarksPoint = [number,number];
const exam: MarksPoint[] = [[1,32],[2,38],[3,52]];
const curvedExam: MarksPoint[] = [[0,20],[2,40],[4,60],[6,80],[8,60],[10,40]];
function examLoss(weight:number) {
  return exam.reduce((sum,[hour,actual])=>sum+(weight*hour+20-actual)**2,0)/exam.length;
}
function examGradient(weight:number) {
  return exam.reduce((sum,[hour,actual])=>sum+2*hour*(weight*hour+20-actual),0)/exam.length;
}

function marksGraph(xName:string,yName:string,xMin:number,xMax:number,yMin:number,yMax:number,
                    predict:(x:number)=>number,dots:MarksPoint[],showErrors=false, trialsOnly=false, joinDots=false) {
  const x=(value:number)=>66+450*(value-xMin)/(xMax-xMin);
  const y=(value:number)=>242-202*(value-yMin)/(yMax-yMin);
  const label=(left:number,top:number,value:string,anchor="middle")=>
    `<text x="${left}" y="${top}" text-anchor="${anchor}">${value}</text>`;
  let grid=label(66,23,yName,"start")+label(291,299,xName);
  for(let i=0;i<=4;i++){
    const tick=yMin+(yMax-yMin)*i/4;
    grid+=`<path d="M66 ${y(tick)}h450" stroke="var(--border-subtle)"/>`+
      label(56,y(tick)+6,String(+tick.toFixed(2)),"end");
  }
  const ticks=trialsOnly||xMax-xMin===10?5:4;
  for(let i=0;i<=ticks;i++){
    const tick=xMin+(xMax-xMin)*i/ticks;
    grid+=label(x(tick),268,String(+tick.toFixed(1)));
  }
  const path=trialsOnly ? dots.map(([w,loss])=>x(w)+","+y(loss)).join(" ") : Array.from({length:201},(_,i)=>{
    const value=xMin+(xMax-xMin)*i/200;
    return x(value)+","+y(predict(value));
  }).join(" ");
  const join=joinDots ? `<polyline points="${dots.map(([a,b])=>x(a)+","+y(b)).join(" ")}" stroke="var(--coral)" stroke-width="4" fill="none"/>` : "";
  const points=dots.map(([hour,mark])=>{
    const gap=showErrors?`<path d="M${x(hour)} ${y(mark)} V${y(predict(hour))}" stroke="var(--coral)" stroke-width="3" stroke-dasharray="5 3"/>`:"";
    return gap+`<circle cx="${x(hour)}" cy="${y(mark)}" r="7" stroke="var(--paper)" stroke-width="2" fill="var(--coral)"/>`;
  }).join("");
  return `<svg viewBox="0 0 550 310" style="width:100%;height:auto;max-height:310px" role="img" aria-label="${yName} against ${xName}">
    ${grid}<path d="M66 40V242H516" fill="none" stroke="currentColor"/>
    <svg x="60" y="34" width="464" height="216" viewBox="60 34 464 216" overflow="hidden">
    <polyline fill="none" stroke="var(--cyan)" stroke-width="4" points="${path}"/>${join}${points}</svg></svg>`;
}

// Both branches start with the same input. Only the lower branch can be zero
// while the upper branch is positive. Keep the arithmetic visible on each path.
function networkDiagram(hours:number){
  const extra=Math.max(0,hours-6);
  const mark=20+hours*10-20*extra;
  const lower=extra?"var(--coral)":"var(--muted)";
  return `<svg viewBox="0 0 660 300" style="width:100%;height:auto" role="img"
    aria-label="${hours} hours go to both neurons. All hours ${hours}, extra hours ${extra}, prediction ${mark} marks.">
    <g fill="none" stroke-width="3">
      <path stroke="var(--cyan2)" d="M90 154L185 80H399L525 156"/>
      <path stroke="${lower}" stroke-dasharray="${extra?'none':'7 5'}" d="M90 154L185 235H399L525 156"/>
      <g fill="var(--paper)" stroke="var(--cyan2)">
        <circle cx="69" cy="156" r="46"/>
        <rect x="177" y="40" width="222" height="82" rx="18"/>
        <rect x="177" y="191" width="222" height="86" rx="18" stroke="${lower}"/>
        <rect x="520" y="109" width="136" height="96" rx="18"/>
      </g>
    </g>
    <g text-anchor="middle" font-weight="700">
      <text x="69" y="24">Input</text><text x="288" y="24">Hidden layer</text><text x="585" y="24">Output</text>
      <text x="69" y="152">${hours}</text><text x="69" y="175">hours</text>
      <text x="288" y="72">All hours</text><text x="288" y="101">ReLU(${hours}) = ${hours}</text>
      <text x="288" y="225">Extra hours</text><text x="288" y="254">ReLU(${hours} − 6) = ${extra}</text>
      <text x="461" y="87">× 10</text><text x="461" y="239">× (−20)</text>
      <text x="588" y="145">Add 20</text><text x="588" y="178">${mark} marks</text>
    </g>
    <path fill="var(--cyan2)" d="M177 86l-16 2 7 10z M520 153l-9 -15 -6 10z"/>
    <path fill="${lower}" d="M177 228l-16 -3 7 -10z M520 159l-9 15 -6 -10z"/>
  </svg>`;
}

for(const panel of document.querySelectorAll<HTMLElement>("[data-marks]")){
  const mode=panel.dataset.marks!;
  const train=mode==="train";
  const slider=(name:string,label:string,min:number,max:number,step:number,start:number)=>
    `<label style="display:block">${label} <b data-read="${name}">${start}</b>
      <input style="margin:0" type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${start}"></label>`;
  const weight=slider("weight","Weight",0,16,0.5,8);
  const controls:Record<string,string>={
    line:weight+slider("bias","Bias",0,30,1,20),
    slope:slider("weight","Weight",6,14,0.5,8),
    square:slider("error","Middle error (marks)",-5,5,1,-4)+slider("gap","Distance on each side",0.1,1,0.1,1),
    hours:slider("hours","Study hours",1,3,1,1),
    chain:slider("increase","Weight increase",0.01,0.1,0.01,0.1),
    shift:slider("bias","Bias (marks)",16,26,1,20),
    both:slider("updates","Completed updates",0,6,1,0),
    train:slider("rate","Learning rate",0.01,0.25,0.01,0.1),
    bend:slider("weight","Weight",-10,10,0.5,10)+slider("bias","Bias",0,100,1,20),
    stack:slider("hours","Study hours",0,10,1,8),
    extra:slider("hours","Study hours",0,10,1,4),
    trace:slider("hours","Study hours",0,10,1,8),
    network:slider("hours","Study hours",0,10,1,8)+'<label><input style="width:22px;height:22px" type="checkbox" name="second"> Use second neuron</label>',
    activations:slider("hours","Study hours",0,10,0.5,4),
    sigmoid:slider("hours","Study hours",0,8,0.5,4),
    softmax:["A","B","C","D"].map((grade,index)=>slider(grade,"Score for "+grade,-2,5,0.5,3-index)).join("")
  };
  panel.innerHTML=`<div style="display:grid;grid-template-columns:${train?"1fr":"minmax(0, 1.5fr) minmax(0, 1fr)"};align-items:center;gap:${mode==="activations"?30:2}px">
    <div data-plot style="min-width:0;display:grid;grid-template-columns:${train?"1fr 1fr":"1fr"}"></div>
    <div style="display:${train?"flex":"grid"};align-items:center;gap:12px;justify-content:space-between">
    <div>${controls[mode]}</div>
    <div style="display:flex;white-space:nowrap;gap:8px">${train?'<button data-back>Previous</button><button data-step>Next step</button><button data-auto>Auto train</button>':""}<button data-reset>Reset</button></div>
    <output style="max-width:${train?390:480}px" aria-live="polite"></output></div></div>`;
  const plot=panel.querySelector<HTMLElement>("[data-plot]")!;
  const output=panel.querySelector("output")!;
  const inputs=Array.from(panel.querySelectorAll("input"));
  const value=(name:string)=>Number(inputs.find(input=>input.name===name)?.value);
  const auto=panel.querySelector<HTMLButtonElement>("[data-auto]");
  const back=panel.querySelector<HTMLButtonElement>("[data-back]");
  const next=panel.querySelector<HTMLButtonElement>("[data-step]");
  const history=[8];
  let timer:number|undefined;
  function stop(){
    window.clearInterval(timer);
    timer=undefined;
    if(auto)auto.textContent="Auto train";
  }
  function draw(){
    for(const label of panel.querySelectorAll<HTMLElement>("[data-read]")){
      label.textContent=String(value(label.dataset.read!));
    }
    const w=train?history[history.length-1]!:value("weight");
    const hours=value("hours");
    const bias=value("bias");
    if(mode==="shift"){
      const predict=(time:number)=>8*time+bias;
      plot.innerHTML=marksGraph("Study hours","Marks · dots show records",0,4,0,60,predict,exam,true);
      output.innerHTML=`Prediction = 8 × hours + ${bias}<br>At bias 20 we got 28, 36, 44.<br><b>Now we get ${exam.map(([time])=>predict(time)).join(", ")}.</b>`;
    } else if(mode==="both"){
      // Rebuild the short run from the original guess when the student goes back.
      const steps=value("updates");
      let weight=8, intercept=20;
      for(let step=0;step<=steps;step++){
        const errors=exam.map(([time,mark])=>weight*time+intercept-mark);
        const weightSlope=errors.reduce((sum,e,i)=>sum+2*e*exam[i]![0],0)/errors.length;
        const biasSlope=errors.reduce((sum,e)=>sum+2*e,0)/errors.length;
        const nextWeight=weight-0.1*weightSlope, nextBias=intercept-0.1*biasSlope;
        if(step===steps){
          const loss=errors.reduce((sum,e)=>sum+e*e,0)/errors.length;
          const fmt=(n:number)=>n.toFixed(4).replace("-","−");
          plot.style.paddingRight="24px";
          plot.innerHTML=lessonTable([
            ["Step "+step,"Weight","Bias"],
            ["Current value",fmt(weight),fmt(intercept)],
            ["Gradient",fmt(weightSlope),fmt(biasSlope)],
            ["Next value",fmt(nextWeight),fmt(nextBias)]
          ]);
          output.innerHTML=`<b>Current mean loss = ${fmt(loss)}</b><br>Weight change = ${fmt(-0.1*weightSlope)}<br>Bias change = ${fmt(-0.1*biasSlope)}`;
        }
        weight=nextWeight;
        intercept=nextBias;
      }
    } else if(mode==="square"){
      const error=value("error"), gap=value("gap");
      const left=error-gap, right=error+gap;
      const change=right*right-left*left;
      const fmt=(n:number)=>String(+n.toFixed(2)).replace("-","−");
      plot.innerHTML=marksGraph("Error (marks)","Penalty (squared marks)",-6,6,0,36,
        e=>e*e,[[left,left*left],[right,right*right]],false,false,true);
      output.innerHTML=`Error ${fmt(left)} gives ${fmt(left*left)}. Error ${fmt(right)} gives ${fmt(right*right)}.<br>
        Penalty change = ${fmt(right*right)} − ${fmt(left*left)} = ${fmt(change)}<br>
        <b>Slope = ${fmt(change)} ÷ ${fmt(2*gap)} = ${fmt(change/(2*gap))}</b>`;
    } else if(mode==="chain"){
      plot.style.paddingRight="24px";
      const [time,actual]=exam[2]!;
      const increase=value("increase");
      const error=8*time+20-actual;
      const change=increase*time;
      const next=error+change;
      const estimate=change*2*error;
      const measured=next*next-error*error;
      const fmt=(n:number)=>String(+n.toFixed(4)).replace("-","−");
      plot.innerHTML=lessonTable([
        ["Third student","Calculation"],
        ["Error increase",`${increase} × ${time} = ${fmt(change)}`],
        ["New error",`${fmt(error)} + ${fmt(change)} = ${fmt(next)}`],
        ["Estimated change",`${fmt(change)} × (${fmt(2*error)}) = ${fmt(estimate)}`],
        ["New penalty",`(${fmt(next)})² = ${fmt(next*next)}`],
        ["Actual change",`${fmt(next*next)} − 64 = ${fmt(measured)}`]
      ]);
      output.innerHTML=`Using the combined slope gives the same estimate.<br><b>${increase} × (−48) = ${fmt(estimate)}</b><br>Gap = ${fmt(Math.abs(measured-estimate))} squared marks`;
    } else if(mode==="hours"){
      const actual=exam[hours-1]![1];
      const before=8*hours+20, after=8.1*hours+20;
      const rise=(after-before).toFixed(1);
      plot.innerHTML=marksGraph("Weight increase (marks per hour)","Prediction increase (marks)",0,0.4,0,1.2,
        delta=>delta*hours,[[0,0],[0.1,0.1*hours]]);
      output.innerHTML=`Recorded mark = ${actual}<br>Prediction moves from ${before} to ${after.toFixed(1)}.<br>
        Error moves from ${before-actual} to ${(after-actual).toFixed(1)}.<br>
        <b>Slope = ${rise} ÷ 0.1 = ${hours}</b>`;
    } else if(mode==="softmax"){
      const grades=["A","B","C","D"];
      const amounts=grades.map(grade=>Math.exp(value(grade)));
      const total=amounts.reduce((sum,item)=>sum+item,0);
      plot.innerHTML=amounts.map((amount,index)=>{
        const share=100*amount/total;
        return `<div style="display:grid;grid-template-columns:40px 1fr 100px;align-items:center;gap:12px;margin:12px 0">
          <b>${grades[index]}</b><div style="background:var(--panel)"><div style="height:34px;width:${share}%;background:var(--cyan)"></div></div>${share.toFixed(1)}%</div>`;
      }).join("");
      output.textContent="A gets "+amounts[0]!.toFixed(2)+" ÷ "+total.toFixed(2)+" of the total.";
    } else if(mode==="activations"){
      const score=hours-6;
      plot.innerHTML=lessonTable([
        ["Neuron","Activation","Output"],
        ["linear_neuron","identity",String(score)],
        ["relu_neuron","relu",String(Math.max(0,score))],
        ["sigmoid_neuron","sigmoid",(1/(1+Math.exp(-score))).toFixed(3)]
      ]);
      output.textContent="Score = "+hours+" × 1 − 6 = "+score;
    } else if(mode==="sigmoid"){
      const chance=(x:number)=>100/(1+Math.exp(-(x-3.5)));
      plot.innerHTML=marksGraph("Study hours","Pass probability (%)",0,8,0,100,chance,[[hours,chance(hours)]]);
      output.textContent=hours+" − 3.5 = "+(hours-3.5)+". Sigmoid gives "+chance(hours).toFixed(1)+"%.";
    } else if(mode==="stack"){
      const hidden=2*hours;
      const observed=curvedExam.find(([time])=>time===hours);
      plot.style.paddingRight="24px";
      plot.innerHTML=lessonTable([
        ["Path","Calculation"],
        ["One neuron",`10 × ${hours} + 20 = ${10*hours+20}`],
        ["First of two",`2 × ${hours} + 0 = ${hidden}`],
        ["Second of two",`5 × ${hidden} + 20 = ${5*hidden+20}`]
      ]);
      output.innerHTML=`<b>Both predict ${10*hours+20} marks.</b><br>`+
        (observed?`Recorded mark = ${observed[1]}`:"No recorded mark for this time.");
    } else if(mode==="extra"){
      const extra=Math.max(0,hours-6);
      plot.innerHTML=marksGraph("Study hours","Hours beyond six",0,10,0,4,x=>Math.max(0,x-6),[[hours,extra]]);
      output.innerHTML=`Score = ${hours} − 6 = ${hours-6}<br><b>ReLU = max(0, ${hours-6}) = ${extra}</b><br>Extra hours = ${extra}`;
    } else if(mode==="trace"){
      const extra=Math.max(0,hours-6);
      plot.style.paddingRight="20px";
      plot.innerHTML=networkDiagram(hours);
      output.innerHTML=`All hours add ${hours} × 10 = ${hours*10}.<br>Extra hours subtract ${extra} × 20 = ${extra*20}.<br>
        <b>${10*hours} − ${20*extra} + 20 = ${10*hours-20*extra+20} marks</b>`;
    } else if(mode==="network" || mode==="bend"){
      const useSecond=panel.querySelector<HTMLInputElement>("[name=second]")?.checked;
      const second=(x:number)=>useSecond?Math.max(0,x-6):0;
      const predict=(x:number)=>mode==="bend"?w*x+bias:20+10*Math.max(0,x)-20*second(x);
      const low=Math.min(0,Math.floor(predict(10)/40)*40);
      const high=Math.max(120,Math.ceil(predict(10)/40)*40);
      plot.innerHTML=marksGraph("Study hours","Marks · dots show records",0,10,low,high,predict,curvedExam,true);
      if(mode==="network"){
        // Outline the selected prediction, keeping the six recorded dots visible.
        plot.querySelector("svg")!.insertAdjacentHTML("beforeend",
          `<circle cx="${66+45*hours}" cy="${242-202*predict(hours)/120}" r="12" stroke="currentColor" stroke-width="3" fill="none"/>`);
      }
      output.textContent=mode==="bend"?"At 6 hours the line gives "+predict(6)+" marks. At 8 it gives "+predict(8)+".":
        "20 + 10 × "+hours+" − 20 × "+second(hours)+" = "+predict(hours)+" marks";
    } else if(mode==="line"){
      plot.innerHTML=marksGraph("Study hours","Exam marks",0,4,0,100,x=>w*x+bias,[[1,30],[2,40],[3,50]],true);
      output.textContent="At 4 hours, "+w+" × 4 + "+bias+" = "+(w*4+bias)+" marks.";
    } else {
      const loss=examLoss(w);
      const span=Math.max(4,Math.ceil(Math.abs(w-10)/4)*4);
      const top=Math.max(100,Math.ceil(loss/100)*100);
      const low=Math.min(0,Math.floor((20+4*w)/40)*40);
      const high=Math.max(80,Math.ceil((20+4*w)/40)*40);
      const curve=marksGraph("Weight (marks per hour)","MSE (squared marks)",10-span,10+span,0,top,examLoss,[[w,loss]]);
      plot.innerHTML=train?marksGraph("Study hours","Marks · dots show records",0,4,low,high,x=>w*x+20,exam,true)+curve:curve;
      output.textContent=(train?"Step "+(history.length-1)+" · w "+w.toFixed(3)+" · ":"")+"MSE "+loss.toFixed(2)+" · gradient "+examGradient(w).toFixed(2);
      if(back && next && auto){
        back.disabled=history.length===1;
        next.disabled=auto.disabled=history.length>=11;
        if(next.disabled)stop();
      }
    }
  }
  function advance(){
    if(history.length>=11)return;
    const w=history[history.length-1]!;
    history.push(w-value("rate")*examGradient(w));
    draw();
  }
  panel.addEventListener("input",()=>{stop();history.length=1;draw()});
  panel.querySelector("[data-reset]")!.addEventListener("click",()=>{
    stop();
    for(const field of inputs){
      field.value=field.defaultValue;
      field.checked=field.defaultChecked;
    }
    history.length=1;
    draw();
  });
  back?.addEventListener("click",()=>{stop();if(history.length>1)history.pop();draw()});
  next?.addEventListener("click",()=>{stop();advance()});
  auto?.addEventListener("click",()=>{
    if(timer!==undefined){stop();return}
    auto.textContent="Pause";
    timer=window.setInterval(advance,800);
  });
  draw();
}

// Class 4. Keep the controls in place as the numbers change, including keyboard focus.
type SavedPrediction = {prompt:string,ids:number[],heads:number[][],top:[string,number][]};
function lessonBars(labels:string[], shares:number[], decimals=1) {
  return labels.map((label,index)=>{
    const percent=100*shares[index]!;
    return `<div style="display:grid;grid-template-columns:150px 1fr 120px;gap:12px;align-items:center;margin:8px 0">
      <span>${label}</span><div style="background:var(--panel);height:22px"><div style="width:${percent}%;height:100%;background:var(--cyan)"></div></div>
      <b>${percent.toFixed(decimals)}%</b></div>`;
  }).join("");
}
function lessonShares(amounts:number[]){
  const total=amounts.reduce((sum,value)=>sum+value,0);
  return amounts.map(value=>value/total);
}
function lessonTable(rows:string[][]){
  return "<table>"+rows.map((row,i)=>{
    const tag=i?"td":"th";
    return "<tr>"+row.map(value=>"<"+tag+">"+value+"</"+tag+">").join("")+"</tr>";
  }).join("")+"</table>";
}
// The whole-number practice rows in bonus/02_attention.py replace the decimal lookup example.
function practiceRow(word:string,first:number,second:number){
  return {word,first,second,query:[first+second,2*first],key:[second,first],value:20*first+10*second};
}
const practiceRows=[practiceRow("interested",0,1),practiceRow("in",1,1),practiceRow("machine",1,0),
  practiceRow("repairing",0,2),practiceRow("the",0,1)];
for(const lab of document.querySelectorAll<HTMLElement>("[data-classroom]")){
  const name=lab.dataset.classroom!;
  const run:SavedPrediction[]=JSON.parse(decodeURIComponent(lab.dataset.run||"%5B%5D"));
  const words=["i","am","interested","in","machine","learning"];
  const choices=["learning","today","vision"];
  const lastThree=words.slice(2,5);
  const button=(id:string,label:string)=>`<button data-action="${id}">${label}</button>`;
  const slider=(id:string,label:string,value:number,min:number,max:number,step=1)=>
    `<label style="display:block">${label} <b data-number="${id}"></b>
      <input style="margin:0" type="range" name="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const toggle=(id:string,label:string,checked=false)=>
    `<label><input name="${id}" type="checkbox" style="width:20px;height:20px" ${checked?"checked":""}> ${label}</label>`;
  const swap=button("swap","Switch sentence");
  const controls:Record<string,string>={
    counts:choices.map((word,i)=>button("vote"+i,"+1 "+word)).join(""),
    target:button("answer","Show answer")+button("advance","Next question"),
    tokens:swap+button("unit","Characters / words"),
    savedWord:swap+button("unit","Third or last word"),
    relabel:button("swap","Change the label"),
    rowhistory:button("startRow","Before training")+button("firstRow","After 1 update")+button("lastRow","After 31 updates"),
    lookup:words.slice(0,5).map((word,i)=>button("item"+i,word)).join(""),
    position:button("move","Move machine"),
    beforeMix:swap,
    afterMix:swap,
    makeQkv:practiceRows.map((row,i)=>button("row"+i,row.word)).join(""),
    share:slider("points","Points for interested",70,0,100),
    qkv:slider("first","Q · first entry =",1,0,3)+slider("second","Q · second entry =",2,0,3)+slider("key","K · first entry for in =",1,0,3)+slider("middle","V · value for in =",30,0,40)+toggle("scale","Scale by √2"),
    mask:slider("row","Query position",2,0,4)+toggle("mask","Hide future words",true),
    heads:swap+button("head","Switch head"),
    block:button("back","Previous")+button("advance","Next layer"),
    generate:button("answer","Predict")+button("advance","Append winner")+button("auto","Auto generate"),
    sample:slider("temperature","Temperature",1,0.2,2,0.1)+toggle("top","Keep only top 2")+button("draw","Sample a word")
  };
  const side=["qkv","mask","sample","share"].includes(name);
  lab.innerHTML=`<div style="display:${side?"grid":"flex"};grid-template-columns:300px 1fr;flex-direction:column-reverse;align-items:center;gap:22px">
    <div style="display:${side?"grid":"flex"};align-items:center;gap:12px">${controls[name]}${button("reset","Reset")}</div>
    <div data-display style="width:100%;text-align:center" aria-live="polite"></div></div>`;
  const display=lab.querySelector<HTMLElement>("[data-display]")!;
  const field=(id:string)=>lab.querySelector<HTMLInputElement>('[name="'+id+'"]')!;
  const number=(id:string)=>Number(field(id).value);
  const control=(id:string)=>lab.querySelector<HTMLButtonElement>('[data-action="'+id+'"]');
  let index=0, sentence=0, selected=4, head=0;
  let selectedPractice=2;
  let revealed=false, characters=false;
  let votes=[6,3,2], sampled="";
  let timer:number|undefined;
  function pause(){
    window.clearInterval(timer);
    timer=undefined;
    const auto=control("auto");
    if(auto)auto.textContent="Auto generate";
  }
  function render(){
    for(const label of lab.querySelectorAll<HTMLElement>("[data-number]")){
      label.textContent=String(number(label.dataset.number!));
    }
    let html="";
    if(name==="counts"){
      html=lessonBars(choices,lessonShares(votes))+`<b>${votes.join(" + ")} = ${votes.reduce((a,b)=>a+b)} votes</b>`;
      html+=`<div>${choices.map((word,i)=>word+" "+votes[i]).join(" · ")}</div>`;
    } else if(name==="target"){
      const training=[...words,"&lt;end&gt;"];
      html=`<div class="formula">${words.slice(0,index+1).join(" ")} → ${revealed?training[index+1]:"?"}<small>Question ${index+1} of 6 · Each new question reveals one more input word.</small></div>`;
      control("advance")!.disabled=!revealed||index===5;
    } else if(name==="tokens"){
      const record=run[sentence]!;
      const units=record.prompt.toLowerCase().split(" ");
      const shown=characters?record.prompt.toLowerCase().split("").map(c=>c===" "?"␣":c):units;
      html="<b>"+record.prompt+" · "+shown.length+" tokens</b><p>"+
        shown.map((unit,i)=>characters?("["+unit+"]"):button("item"+i,unit)).join(" ")+"</p>";
      html+=characters?"␣ represents a space. Each character is one token here.":
        "Position "+selected+" · "+units[selected]+" → ID "+record.ids[selected]+" · All IDs ["+record.ids.join(", ")+"]";
    } else if(name==="savedWord"){
      const row=characters?(sentence?["repairing","45","1.11, 0.09"]:["interested","8","2.10, 0.83"]):["machine","0","1.84, 1.60"];
      html=`<div class="formula">I am ${sentence?"repairing the":"interested in"} machine<small>Saved classroom model · 2 of 16 numbers shown</small></div>`+
        lessonTable([["Word","Token ID","Start of the learned row"],row]);
    } else if(name==="relabel"){
      const id=sentence?7:0;
      html=`<div class="formula">I am interested in machine<small>Same word · ${sentence?"Pretend":"Original"} ID ${id}</small></div>`+
        lessonTable([["Word","Weight","ID","Bias","Score"],["machine","10",String(id),"0",`10 × ${id} + 0 = ${10*id}`]]);
    } else if(name==="rowhistory"){
      const snapshots=[
        ["Before training","1.9269","1.4873"],
        ["After 1 update","1.9167","1.4971"],
        ["After 31 updates","1.8415","1.5991"]
      ];
      const current=snapshots[index]!;
      html=`<b>Recorded CPU run · ${current[0]} · 2 of 16 numbers shown</b>`+
        lessonTable([["Word","ID","First number","Second number"],
          ["machine","0",`${current[1]}`,`${current[2]}`]])+
        `<div style="margin-top:12px">Starting pair [1.9269, 1.4873] → Current pair <b>[${current[1]}, ${current[2]}]</b></div>`;
    } else if(name==="lookup"){
      const vectors=["[0.3, 0.2]","[0.4, 0.1]","[0.9, 0.5]","[0.2, 0.7]","[0.6, 0.2]"];
      const ids=[6,7,8,9,0];
      const id=ids[selected];
      html=`<b>${words[selected]} → ID ${id} → ${vectors[selected]}</b>`+
        lessonTable([["Word",...words.slice(0,5)],["ID",...ids.map(String)],
          ["Hand-made row",...vectors.map((pair,i)=>i===selected?"<b>✓ "+pair+"</b>":pair)]]);
    } else if(name==="position"){
      html=`<div class="formula">${sentence?"machine learning":"i am interested in machine"}<small>machine · position ${sentence?0:4} counting from zero</small></div>`+
        lessonTable([["Word vector","Position vector","Add matching entries","Result"],["[0.6, 0.2]",sentence?"[0.2, 0.1]":"[0.1, 0.3]",sentence?"0.6 + 0.2, 0.2 + 0.1":"0.6 + 0.1, 0.2 + 0.3",sentence?"[0.8, 0.3]":"[0.7, 0.5]"]]);
    } else if(name==="beforeMix"){
      html=`<div class="formula">I am ${sentence?"repairing the":"interested in"} machine<small>machine · ID 0 · position 4</small></div>`+
        lessonTable([["Word row","Position row","Input at machine"],["[0.6, 0.2]","[0.1, 0.3]","[0.7, 0.5]"]]);
    } else if(name==="makeQkv"){
      const row=practiceRows[selectedPractice]!;
      const {word,first,second,query,key,value}=row;
      html=`<b>${word} · practice input [${first}, ${second}]</b>`+
        lessonTable([["Rule","Calculation","Result"],
          ["Q · add, then double the first input",`[${first} + ${second}, 2 × ${first}]`,`[${query.join(", ")}]`],
          ["K · swap the two inputs",`[${second}, ${first}]`,`[${key.join(", ")}]`],
          ["V · multiply and add",`20 × ${first} + 10 × ${second}`,String(value)]]);
    } else if(name==="afterMix"){
      const rows=sentence?[practiceRows[3]!,practiceRows[4]!,practiceRows[2]!]:practiceRows.slice(0,3);
      const query=practiceRows[2]!.query;
      const scores=rows.map(row=>query[0]!*row.key[0]!+query[1]!*row.key[1]!);
      const shares=lessonShares(scores.map(score=>Math.exp(score)));
      const result=rows.reduce((sum,row,i)=>sum+shares[i]!*row.value,0);
      html=`<b>I am ${rows.map(row=>row.word).join(" ")} · Q at machine = [${query.join(", ")}]</b>`+
        lessonTable([["Word","Input","K","Score","Share","V"],...rows.map((row,i)=>
          [row.word,`[${row.first}, ${row.second}]`,`[${row.key.join(", ")}]`,String(scores[i]),(shares[i]!*100).toFixed(1)+"%",String(row.value)])])+
        `<b>Mixed information at machine = ${result.toFixed(2)}</b>`;
    } else if(name==="share"){
      const chosen=number("points");
      const rest=Math.round((100-chosen)/3);
      html="<b>Human guess · 100 points in total</b>"+lessonBars(lastThree,[chosen/100,rest/100,(100-chosen-rest)/100])+"Split the remaining points about 1 to 2.";
    } else if(name==="qkv"){
      const first=number("first"),second=number("second");
      const divisor=field("scale").checked?Math.sqrt(2):1;
      const matches=[first,first*number("key")+second,second];
      const weights=lessonShares(matches.map(score=>Math.exp(score/divisor)));
      const values=[10,number("middle"),20];
      const keys=["1, 0",number("key")+", 1","0, 1"];
      const parts=weights.map((weight,i)=>weight*values[i]!);
      html=lessonTable([["Word","Key","Match","Share","Value","Part"],...lastThree.map((word,i)=>
        [word,keys[i]!,String(matches[i]),'<div style="border-bottom:6px solid var(--cyan);width:'+(100*weights[i]!).toFixed(2)+'%">'+(100*weights[i]!).toFixed(1)+"%</div>",String(values[i]),parts[i]!.toFixed(2)])]);
      html+=`<p>Q = [${first}, ${second}] · Divide by ${divisor.toFixed(3)} before softmax</p><b>Combined value = ${parts.reduce((a,b)=>a+b).toFixed(2)}</b>`;
    } else if(name==="mask"){
      const pos=number("row"), protect=field("mask").checked;
      const visible=words.slice(0,5);
      html=lessonTable([["Query ↓",...visible],...visible.map((word,i)=>[i===pos?"▶ "+word:word,...visible.map((_,j)=>{
        const status=j<=i?"✓":protect?"×":"leak";
        return i===pos?'<b style="background:var(--panel);padding:4px 9px">'+status+"</b>":status;
      })])])+`<b>${words[pos]} predicts ${words[pos+1]}</b> · ✓ visible · × hidden`;
    } else if(name==="heads"){
      const row=run[sentence]!;
      html="<b>Head "+(head+1)+" · Query at the final word of “"+row.prompt+"”</b>"+lessonBars(row.prompt.split(" "),row.heads[head]!,3);
    } else if(name==="block"){
      const steps=[
        ["Word IDs","[6, 7, 8, 9, 0]","Five positions in one sentence."],
        ["Embedding + position","5 × 16 numbers","Add a position row to each word row."],
        ["Two attention heads","2 × 8 numbers per word","Each head combines values from visible positions. Join their results."],
        ["Add and normalize","5 × 16 numbers","Add the input back. Adjust each row to a comparable scale."],
        ["Feed-forward network","16 → 32 → 16","At each word, a linear layer, ReLU and another linear layer transform its numbers."],
        ["Add and normalize again","5 × 16 numbers","Keep the earlier signal and add the hidden network’s result. Normalize each row."],
        ["Output layer","5 × 51 scores","Use the last row to predict the next word. Softmax converts scores into probabilities."]
      ];
      const step=steps[index]!;
      html=`<b>Stage ${index+1} of 7 · ${step[0]}</b><div class="formula">${step[1]}<small>${step[2]}</small></div>`;
      control("back")!.disabled=index===0;
      control("advance")!.disabled=index===steps.length-1;
    } else if(name==="generate"){
      const current=run[3+index]!;
      const done=index===run.length-4;
      html="<b>"+current.prompt+"</b>";
      html+=revealed?lessonBars(current.top.map(([word])=>word==="<end>"?"End":word),current.top.map(([,p])=>p)):"<p>Which word will win?</p>";
      if(done&&revealed){html+="End marker selected. Stop here.";pause()}
      control("advance")!.disabled=!revealed||done;
      control("auto")!.disabled=done&&revealed;
    } else if(name==="sample"){
      const weights=lessonShares([3,2,1].map(score=>field("top").checked&&score===1?0:Math.exp(score/number("temperature"))));
      if(sampled==="draw"){
        const random=Math.random();
        let total=0;
        for(let i=0;i<3;i++){
          total+=weights[i]!;
          if(random<total){sampled=choices[i]!;break}
        }
      }
      html="<b>Scores 3, 2, 1</b>"+lessonBars(choices,weights)+"Greedy picks learning. "+(sampled?"Sample picked "+sampled+".":"Try a draw.");
    }
    display.innerHTML=html;
  }
  lab.addEventListener("input",()=>{sampled="";render()});
  lab.addEventListener("click",event=>{
    const action=(event.target as HTMLElement).closest("button")?.dataset.action;
    if(!action)return;
    if(action==="auto"){
      if(timer!==undefined){pause();return}
      control("auto")!.textContent="Pause";
      timer=window.setInterval(()=>{
        if(revealed)index++;
        revealed=!revealed;
        render();
      },900);
      return;
    }
    pause();
    if(action==="reset"){
      selectedPractice=2;
      index=sentence=head=0;selected=4;votes=[6,3,2];characters=revealed=false;sampled="";
      for(const input of lab.querySelectorAll("input")){
        input.value=input.defaultValue;input.checked=input.defaultChecked;
      }
    }
    if(action.startsWith("vote")){
      const item=Number(action.slice(4));
      votes[item]=votes[item]!+1;
    }
    if(action.startsWith("item"))selected=Number(action.slice(4));
    if(action.startsWith("row"))selectedPractice=Number(action.slice(3));
    if(action==="swap"||action==="move")sentence=1-sentence;
    if(action==="startRow")index=0;
    if(action==="firstRow")index=1;
    if(action==="lastRow")index=2;
    if(action==="head")head=1-head;
    if(action==="unit")characters=!characters;
    if(action==="advance"){index++;revealed=false}
    if(action==="back")index--;
    if(action==="answer")revealed=true;
    if(action==="draw")sampled="draw";
    render();
    if(action.startsWith("item")&&name==="tokens")control(action)?.focus({preventScroll:true});
  });
  render();
}

// Slide the same two-by-two filter over a two-row image, one column at a time.
for (const panel of document.querySelectorAll<HTMLElement>("[data-cnn]")) {
  const pixels = [0, 0, 1, 1];
  panel.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-evenly;gap:30px">
    <div><b>Pixels under the filter</b><div data-patch></div></div>
    <div><b>Fixed filter</b><div data-filter></div></div>
    <div><b>Multiply, add, then apply ReLU</b><div data-response aria-live="polite"></div></div>
    </div><div style="text-align:center;margin-top:20px">
    <button>Left</button> <button>Middle</button> <button>Right</button></div>`;
  function showPatch(start:number){
    const cell=(value:number,selected:boolean,pixel=false)=>{
      const bright="light-dark(var(--paper),var(--ink))";
      const fill=pixel?(value?bright:"var(--navy)"):"var(--panel)";
      const ink=pixel?(value?"var(--navy)":bright):"var(--ink)";
      const border=selected?"4px solid var(--coral)":"1px solid var(--muted)";
      return `<span style="display:inline-grid;place-items:center;width:60px;height:50px;text-align:center;margin:2px;background:${fill};color:${ink};border:${border}">${value}</span>`;
    };
    const row=pixels.map((value,index)=>cell(value,index===start||index===start+1,true)).join("");
    const filter=cell(-1,false)+cell(1,false);
    panel.querySelector("[data-patch]")!.innerHTML=row+"<br>"+row;
    panel.querySelector("[data-filter]")!.innerHTML=filter+"<br>"+filter;
    const left=pixels[start]!, right=pixels[start+1]!;
    const sum=right-left;
    panel.querySelector("[data-response]")!.innerHTML=
      `Each row gives ${left} × (−1) + ${right} × 1 = ${sum}<br>Two rows give ${sum} + ${sum} = ${2*sum}<br><b>Response = ${Math.max(0,2*sum)}</b>`;
    panel.querySelectorAll("button").forEach((button,i)=>button.setAttribute("aria-pressed",String(i===start)));
  }
  panel.querySelectorAll("button").forEach((button,i)=>button.addEventListener("click",()=>showPatch(i)));
  showPatch(0);
}

// Compare only the weights tried so far. Leave the full curve for the next lesson.
for (const lab of document.querySelectorAll<HTMLElement>("[data-trials]")) {
  const guesses = [10, 10.1, 10.2, 10.3, 10.4, 10.5, 10.25, 10.2857];
  lab.innerHTML = `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:32px;align-items:center">
    <div data-trial-chart></div>
    <div style="display:grid;gap:14px">
      <output aria-live="polite"></output>
      <div><button data-trial-next></button> <button data-trial-reset>Reset</button></div>
      <label>Choose a weight <b data-trial-number></b>
        <input type="range" style="margin:0" min="10" max="10.5" step="0.0001" value="10">
      </label>
      <button data-trial-try>Test my guess</button>
    </div></div>`;
  const chart = lab.querySelector<HTMLElement>("[data-trial-chart]")!;
  const next = lab.querySelector<HTMLButtonElement>("[data-trial-next]")!;
  const slider = lab.querySelector("input")!;
  const number = lab.querySelector<HTMLElement>("[data-trial-number]")!;
  const result = lab.querySelector("output")!;
  const tested = new Map<number, number>();
  let index = 0;
  function testGuess(weight:number) {
    const loss = examLoss(weight);
    tested.set(weight, loss);
    const dots = Array.from(tested.entries()).sort((left,right)=>left[0]-right[0]);
    const best = dots.reduce((previous,current)=>current[1]<previous[1]?current:previous);
    chart.innerHTML = marksGraph("Weight (marks per hour)", "MSE (squared marks)", 10, 10.5, 3.58, 4.02, examLoss, dots, false, true);
    result.innerHTML = `Trial ${weight.toFixed(4)} · MSE ${loss.toFixed(4)}<br><b>Best so far ${best[0].toFixed(4)} · MSE ${best[1].toFixed(4)}</b>`;
    const upcoming = guesses[index+1];
    next.disabled = upcoming === undefined;
    next.textContent = upcoming === undefined ? "List complete" : "Try "+upcoming;
    number.textContent = slider.value = weight.toFixed(4);
  }
  next.addEventListener("click",()=>testGuess(guesses[++index]!));
  slider.addEventListener("input",()=>{number.textContent=Number(slider.value).toFixed(4)});
  lab.querySelector("[data-trial-try]")!.addEventListener("click",()=>testGuess(Number(slider.value)));
  lab.querySelector("[data-trial-reset]")!.addEventListener("click",()=>{
    tested.clear();
    index=0;
    testGuess(guesses[0]!);
  });
  testGuess(guesses[0]!);
}
