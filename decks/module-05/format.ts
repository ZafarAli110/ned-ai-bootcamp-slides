import type { Slide } from "../../src/types.ts";

export type Chapter = [string, string, Slide[]];
export function makeCourse(){
  const chapters: Chapter[] = [];
  let part = "start";
  let eyebrow = "Saturday";
  let timing = "";
  let lessons: Slide[] = [];
  function chapter(id:string, label:string, time:string){
    part=id;
    eyebrow=label;
    timing=time;
    lessons=[];
    chapters.push([id,label,lessons]);
  }
  function add(slide:Slide){
    lessons.push({...slide,part,eyebrow,notes:timing+" · "+slide.notes});
  }
  function table(id:string,title:string,definition:string,columns:string[],rows:string[][],takeaway:string,notes:string){
    add({id,layout:"table",title,definition,columns,rows,takeaway,notes});
  }
  function ask(id:string,title:string,subtitle:string,accent:string,notes:string){
    add({id,layout:"big",title,subtitle:subtitle+" "+accent,notes});
  }
  function flow(id:string,title:string,definition:string,steps:[string,string][],takeaway:string,notes:string){
    add({id,layout:"sequence",title,definition,steps:steps.map(([label,text])=>({label,text})),takeaway,notes});
  }
  function panel(id:string,title:string,question:string,panelHtml:string,conclusion:string,notes:string){
    add({id,layout:"workshop",title,question,panelHtml,conclusion,notes});
  }
  function lab(id:string,title:string,prompt:string,items:string[],notes:string){
    add({id,layout:"exercise",title,prompt,items,notes});
  }
  function section(id:string,title:string,subtitle:string,notes:string){
    add({id,layout:"section",title,subtitle,notes});
  }
  function explain(
    id:string,
    title:string,
    definition:string,
    points:{label:string;text:string;example?:string}[],
    takeaway:string,
    notes:string
  ){
    add({id,layout:"explain",title,definition,points,takeaway,notes});
  }
  const escape=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  function py(id:string,title:string,question:string,code:string,output:string,conclusion:string,notes:string){
    panel(id,title,question,'<pre data-python>'+escape(code)+'</pre><div class="result"><b>TRACE</b>'+escape(output)+'</div>',conclusion,notes);
  }
  function shell(id:string,title:string,windowLabel:string,lines:string[],callout:string,notes:string){
    add({id,layout:"code",lang:"shell",title,window:windowLabel,code:lines,callout,notes});
  }
  return {chapters,chapter,table,ask,flow,panel,lab,py,shell,section,explain};
}
export const {chapters,chapter,table,ask,flow,panel,lab,py,shell,section,explain}=makeCourse();
export const box=(label:string,value:string)=>'<div style="flex:1;padding:24px;background:var(--panel);border-top:5px solid var(--cyan);white-space:pre-line"><b>'+label+'</b><div style="margin-top:14px">'+value+'</div></div>';
export const control='style="background:var(--panel);color:var(--ink);font:inherit;padding:12px 18px;border:2px solid var(--cyan);border-radius:9px;cursor:pointer"';
export function range(key:string,min:number,max:number,value:number,label:string,body:string){
  return '<div data-experiment="'+key+'" style="width:95%;display:grid;gap:22px"><label>'+label+' <input aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" value="'+value+'" style="width:48%"> <b data-value>'+value+'</b></label>'+body+'<div><button '+control+' data-reset>Reset</button> <output aria-live="polite"></output></div></div>';
}
