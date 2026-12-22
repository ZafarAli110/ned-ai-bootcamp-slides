import { chromium } from "playwright";
import { team, course, certification, guideUrl } from "../src/guide/course";
import plans from "../src/guide/classes.json";
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:15px/1.38 Arial;color:#13334a}section{height:297mm;padding:15mm;display:flex;flex-direction:column;break-after:page}section:last-child{break-after:auto}small,footer{color:#146661;font:bold 12px Arial;letter-spacing:1px}h1{font:bold 36px/1.1 Arial;margin:14px 0}p{margin:0 0 15px}a{color:#075e68}aside{display:flex;gap:12px;margin-bottom:14px}address{font:14px/1.6 Arial;background:#e6f4f1;flex:1;padding:13px}article{border-top:1px solid #aec8cc;padding:12px 0;display:grid;grid-template-columns:45px 1fr;gap:8px}strong{color:#146661;font-size:21px}b{font-size:17px}em{display:block;color:#38596b;font-style:normal;font-size:14px}footer{margin-top:auto;border-top:2px solid #166;margin-bottom:0;padding-top:10px}
</style>${[course.slice(0, 6), course.slice(6)]
    .map(
      (
        list,
        i,
      ) => `<section><small>PSEB / NED UNIVERSITY · WEEKEND BOOTCAMP · ${i + 1} / 2</small><h1>${i ? "From agents to job readiness" : "AI Engineering · Curriculum"}</h1><p>${i ? "Use Module 11 to show a working application. In Module 12, review every AI-103 objective, practise exam scenarios and plan your next lab." : "Start with Python, work with real data and build AI applications. The course supports preparation for " + certification + " (AI-103)."}</p>
${i ? "" : `<aside>${team.map((t) => `<address><small>${t.role.toUpperCase()}</small><br><b>${t.name}</b><br><a href="mailto:${t.email}">${t.email}</a><br><a href="https://github.com/${t.github}">GitHub</a> · <a href="https://www.linkedin.com/in/${t.linkedin}/">LinkedIn</a></address>`).join("")}</aside>`}
${list.map((m) => `<article><strong>${String(m.n).padStart(2, "0")}</strong><div><b>${m.title}</b><br>${m.summary}<em>${plans[m.n - 1]![4]!.title.replace(/^(Week 1 Integration )?Project: /, "")}</em></div></article>`).join("")}
<footer>13 MODULES · SATURDAY AND SUNDAY · 9:00 AM TO 5:00 PM · <a href="${guideUrl}">AI-103 STUDY GUIDE</a></footer></section>`,
    )
    .join("")}`);
  if (
    await p
      .locator("section")
      .evaluateAll((nodes) =>
        nodes.some((el) => el.scrollHeight > el.clientHeight + 1),
      )
  )
    throw Error("Outline overflow");
  await p.pdf({
    path: "assets/ai-engineering-curriculum-outline.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
} finally {
  await browser.close();
}
