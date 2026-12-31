import {makeCourse,control} from "./format.ts";
export {box, control} from "./format.ts";
export const {chapters,chapter,table,ask,flow,panel,lab,py,shell,section,explain}=makeCourse();
export const buttons=(labels:string[])=>labels.map((label,index)=>'<button type="button" '+control+' data-choice="'+index+'">'+label+'</button>').join(" ");
export function experiment(name:string,labels:string[]){
  return '<div style="width:96%;display:grid;gap:18px" data-sunday="'+name+'"><div>'+buttons(labels)+'</div><div data-view aria-live="polite" style="display:flex;align-items:center;gap:18px"></div></div>';
}
