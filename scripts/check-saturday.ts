import assert from "node:assert/strict";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {chromium} from "playwright";


const browser = await chromium.launch();
try {
  const p = await browser.newPage({viewport:{width:1400,height:900}});
  const errors:string[]=[];
  p.on("pageerror", e=>errors.push(e.message));
  await p.route("https://**/*",route=>route.abort());
  await p.goto(pathToFileURL(resolve("dist/module-03-day-1/index.html")).href);
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator(".slide").count(),await p.locator(".slide-notes").count());
  assert.equal(await p.locator(".slide").first().getAttribute("id"),"module-intro");
  assert.equal(await p.locator("[download]").count(),0);
  assert.equal(await p.locator("#chapters .chapter-list [data-go]").count(),14);
  assert.equal(await p.locator("#landscape svg text").count(),7);
  const beforeReveal=await p.locator(".slide main").allInnerTexts();
  const reveal=beforeReveal.findIndex(text=>text.includes("Did you predict 18 minutes?"));
  assert.ok(reveal>0);
  assert.doesNotMatch(beforeReveal.slice(0,reveal).join(" "),/\b18[ -]min/i);
  const guess=p.locator("#wait-guess");
  await guess.fill("8");
  await guess.press("Enter");
  assert.match(await p.locator(".prediction-form output").innerText(),/prepare/);
  await guess.fill("18");
  await p.locator(".prediction-form [type=submit]").click();
  await p.waitForFunction(()=>Math.abs(document.querySelector("#prediction-reveal")!.getBoundingClientRect().top)<2);
  assert.match(await p.locator("#prediction-reveal").innerText(),/congratulations/i);
  assert.equal(await guess.inputValue(),"");
  for(const id of ["saturday-plan","sunday-plan","practice-four"]){
    assert.match(await p.locator("#"+id).innerText(),/1:00 PM to 2:00 PM/);
  }
  assert.doesNotMatch(await p.locator("body").textContent() ?? "",/\b(?:1[3-9]|2[0-3]):[0-5]\d\b/);
  const urls = await p.locator("#lab-repo a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
  assert.deepEqual(urls,["https://github.com/ZafarAli110/ned-ai-bootcamp","https://github.com/ZafarAli110/ned-ai-bootcamp-slides"]);
  for(const choice of await p.locator("[data-city]").all()){
    await choice.evaluate(el=>(el as HTMLElement).click());
    assert.match(await p.locator("#tokens output").innerText(),/Islamabad 94%/);
  }
  await p.keyboard.press("o");
  await p.waitForTimeout(800);
  await p.keyboard.press("n");
  assert.match(await p.locator("#notesPanel").innerText(),/repository links/);
  await p.keyboard.press("n");
  const weight=p.locator("#tune input").first();
  await weight.focus();
  await p.keyboard.press("ArrowRight");
  assert.equal(await weight.inputValue(),"1.5");
  await p.keyboard.press("Escape");
  assert.equal(await weight.evaluate(el=>el===document.activeElement),false);
  for(const theme of ["light","dark"] as const){
    await p.emulateMedia({colorScheme:theme});
    await p.waitForTimeout(350);
    const issues=await p.evaluate(()=>{
      const fails:string[]=[];
      const luminance=(rgb:string)=>rgb.match(/[\d.]+/g)!.slice(0,3).reduce((sum,c,i)=>{
        const v=Number(c)/255;
        return sum+[0.2126,0.7152,0.0722][i]!*(v<=0.04045?v/12.92:((v+.055)/1.055)**2.4);
      },0);
      for(const el of document.querySelectorAll<HTMLElement>(".ws-panel pre")){
        const css=getComputedStyle(el);
        const a=luminance(css.color),b=luminance(css.backgroundColor);
        if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)<4.5 || el.scrollWidth>el.clientWidth+1)
          fails.push(el.closest("section")!.id);
      }
      for(const btn of document.querySelectorAll<HTMLElement>(".menu [data-go]"))
        if(!document.getElementById(btn.dataset.go!)) fails.push(btn.dataset.go!);
      return fails;
    });
    assert.deepEqual(issues,[]);
    const plotted=p.locator("#plot-orders svg circle");
    assert.equal(await plotted.count(),1);
    for(const index of [1,2]){
      await p.locator(`[data-order="${index}"]`).evaluate(el=>(el as HTMLElement).click());
      assert.equal(await plotted.count(),index+1);
    }
    await p.locator("[data-clear-orders]").evaluate(el=>(el as HTMLElement).click());
    for(const minutes of [16,20,18]){
      await p.locator(`[data-minutes="${minutes}"]`).evaluate(el=>(el as HTMLElement).click());
      assert.match(await p.locator("#place-prediction output").innerText(),minutes===18?/Exactly/:/Try/);
    }
    await p.locator("[data-retry]").evaluate(el=>(el as HTMLElement).click());
    assert.equal(await p.locator("#place-prediction svg circle").count(),3);
    for(const km of [0,3,4,5,6]){
      await p.locator("[data-distance]").fill(String(km));
      assert.equal(await p.locator("#equal-steps output").innerText(),`Kitchen 10 min + ride ${2*km} min = ${10+2*km} minutes from checkout.`);
    }
    await p.locator("[data-home-distance]").evaluate(el=>(el as HTMLElement).click());
    assert.equal(await p.locator("[data-distance]").inputValue(),"3");
    for(const id of ["tune","noisy"]){
      await p.locator("#"+id+" [data-fit]").evaluate(el=>(el as HTMLElement).click());
      assert.equal(await p.locator("#"+id+" output").textContent(),id==="tune"?"4 km → 18.00 min  ·  Total miss 0.00 min":"4 km → 17.96 min  ·  MSE 2.21");
      await p.locator("#"+id+" [data-reset]").evaluate(el=>(el as HTMLElement).click());
      assert.match(await p.locator("#"+id+" output").innerText(),/10.00 min/);
    }
    for(const [cut,expected] of [["0.35","51,2,1,6"],["0.5","51,2,4,3"],["1","53,0,7,0"]] as const){
      await p.locator("[data-cut]").fill(cut);
      assert.equal((await p.locator("#live-cut td strong").allTextContents()).join(","),expected);
    }
    for(const button of await p.locator("[data-depth]").all()){
      await button.evaluate(el=>(el as HTMLElement).click());
      const scores=(await p.locator("#depth .bars strong").allTextContents()).map(Number);
      assert.equal(scores.join(","),await button.getAttribute("data-depth"));
    }
  }
  assert.deepEqual(errors,[]);
  console.log("Saturday checks passed for notes, chapters, materials, code visibility, line fitting, thresholds and depth.");
} finally {
  await browser.close();
}
