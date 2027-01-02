import {chromium} from "playwright";
import {strict as assert} from "node:assert";
import {pathToFileURL} from "node:url";
import {slides} from "../decks/module-05-day-2.ts";
import {mkdirSync} from "node:fs";

const browser=await chromium.launch();
try{
  const page=await browser.newPage({viewport:{width:1400,height:900}});
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("dist/module-05-day-2/index.html").href);
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}*{transition:none!important}"});
  assert.equal(await page.locator(".slide").count(),slides.length);
  assert(slides.every(slide=>slide.notes));
  const visible=(id:string)=>page.waitForFunction(target=>{
    const rect=document.getElementById(target)!.getBoundingClientRect();
    return rect.top<100 && rect.bottom>500;
  },id,{timeout:2500});
  await page.keyboard.press("ArrowRight");
  await visible("sun-order");
  await page.keyboard.press("n");
  await page.waitForFunction(()=>document.querySelector("#notesPanel")?.textContent?.includes("vote"),undefined,{timeout:2500});
  await page.keyboard.press("n");
  for(const button of await page.locator("#sun-map [data-go]").all()){
    await page.keyboard.press("o");
    await visible("sun-map");
    await button.click();
    await visible((await button.getAttribute("data-go"))!);
  }
  await page.keyboard.press("a");
  await visible("bootcamp-outline");
  const files=page.locator("[data-sunday-files] a");
  assert.equal(await files.count(),5);
  mkdirSync(".tmp/sunday-examples",{recursive:true});
  for(const link of await files.all()){
    const event=page.waitForEvent("download");
    await link.click();
    const file=await event;
    await file.saveAs(".tmp/sunday-examples/"+file.suggestedFilename());
  }
  const traces={
    chain:["Dictionary","Prepared prompt","AIMessage","order_id","Review flag"],
    request:["200","422","502","503","504","Mismatch"],
    policy:["delivery","missing number","False","invented","clarify"]
  };
  for(const theme of ["light","dark"]){
    await page.evaluate(name=>document.documentElement.dataset.theme=name,theme);
    const slider=page.locator("[data-scale] input");
    await slider.press("ArrowRight");
    assert.match(await page.locator("[data-scale] output").innerText(),/6 ÷ √40 ≈ 0.949/);
    await page.locator("[data-scale] button").click();
    assert.equal(await slider.inputValue(),"1");
    for(const [id,values] of Object.entries(traces)){
      const root=page.locator('[data-sunday="'+id+'"]');
      assert.equal(await root.locator("button").count(),values.length);
      for(const [index,expected] of values.entries()){
        await root.locator("button").nth(index).click();
        assert((await root.locator("[data-view]").innerText()).includes(expected),expected);
        assert(await root.evaluate(el=>{
          const main=el.closest("main")!;
          return main.scrollHeight<=main.clientHeight+2 && main.scrollWidth<=main.clientWidth+2;
        }));
      }
    }
    assert.deepEqual(await page.locator(".slide main").evaluateAll(mains=>mains.filter(main=>main.scrollHeight>main.clientHeight+2 || main.scrollWidth>main.clientWidth+2).map(main=>main.closest(".slide")!.id)),[]);
    console.log("Sunday "+theme+" passed");
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
