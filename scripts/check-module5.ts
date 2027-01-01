import {chromium} from "playwright";
import {strict as assert} from "node:assert";
import {pathToFileURL} from "node:url";
import {slides} from "../decks/module-05-day-1.ts";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1400,height:900}});
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text())});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("dist/module-05-day-1/index.html").href);
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}*{transition:none!important}"});
  assert.equal(await page.locator(".slide").count(),slides.length);
  assert(slides.every(slide=>slide.notes));
  assert(slides.length <= 45, `Expected <= 45 slides, got ${slides.length}`);
  const visible=async(id:string)=>page.waitForFunction(target=>{
    const rect=document.getElementById(target)!.getBoundingClientRect();
    return rect.top<100 && rect.bottom>500;
  },id,{timeout:2500});
  await page.keyboard.press("ArrowRight");
  await visible("weekend");
  await page.keyboard.press("n");
  await page.waitForFunction(()=>document.querySelector("#notesPanel")?.textContent?.includes("9:00 AM"));
  await page.keyboard.press("n");
  for(const button of await page.locator("#map [data-go]").all()){
    await page.keyboard.press("o");
    await visible("map");
    await button.click();
    await visible((await button.getAttribute("data-go"))!);
  }
  await page.keyboard.press("a");
  await visible("bootcamp-outline");
  for(const theme of ["light","dark"]){
    await page.evaluate(name=>document.documentElement.dataset.theme=name,theme);
    for(const [key,values] of Object.entries({heat:[[1,"80.9%"],[2,"60.0%"],[4,"Temperature 2"]],budget:[[0,"90 free"],[40,"50 fit"],[90,"50 short"]]})){
      const root=page.locator('[data-experiment="'+key+'"]');
      const slider=root.locator("input");
      const start=await slider.inputValue();
      for(const [value,text] of values){
        await slider.fill(String(value));
        assert((await root.innerText()).includes(String(text)),key+" "+text);
      }
      await root.locator("button").click();
      assert.equal(await slider.inputValue(),start);
    }
    const history=page.locator("[data-history] button");
    await history.click();
    assert((await page.locator("[data-sent]").innerText()).includes("Zafar"));
    await history.click();
    assert(!(await page.locator("[data-sent]").innerText()).includes("Zafar"));
    for(const version of [1,0]){
      await page.locator("[data-version]").nth(version).click();
      assert((await page.locator("[data-grade]").innerText()).includes("V"+(version+1)));
    }
    const checks=["ID matches","evidence fails","category is required","forbidden","closing brace"];
    for(const [index,button] of (await page.locator("[data-case]").all()).entries()){
      await button.click();
      assert((await page.locator("[data-status]").innerText()).includes(checks[index]!));
    }
    assert.deepEqual(await page.locator(".slide main").evaluateAll(mains=>mains.filter(main=>main.scrollHeight>main.clientHeight+2 || main.scrollWidth>main.clientWidth+2).map(main=>main.closest(".slide")!.id)),[]);
    console.log(theme,"passed (" + slides.length + " slides)");
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
