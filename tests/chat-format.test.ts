import { expect, test } from "bun:test";
import { formatAiReply } from "../src/chat-format";

test("Equations belong to the EDA step that introduced them", () => {
  const html = formatAiReply(String.raw`1. **Count:** Five tickets
2. **Mean:** $2+4+4+4+10 = 24$

$$ \text{Mean} = \frac{24}{5} = 4.8 \text{ hours} $$

3. **Median:** The third value
\[
\text{Median} = 4
\]`);
  expect(html.match(/<ol\b/g)).toHaveLength(1);
  expect(html.match(/<li>/g)).toHaveLength(3);
  expect(html.match(/<math\b/g)).toHaveLength(3);
  expect(html.match(/class="ai-equation ai-display"/g)).toHaveLength(2);
  expect(html).toContain("<mfrac><mn>24</mn><mn>5</mn></mfrac>");
  expect(html).toContain("</span></li><li><strong>Median:");
});
test("Inline and fenced code, prices and incomplete equations remain readable", () => {
  const html = formatAiReply(
    "Price: $5 or $10. `$x$`\n```python\nprint('$x$')\n```\n3. Continue\n$unfinished",
  );
  expect(html).not.toContain("<math");
  expect(html).toContain("<code>$x$</code>");
  expect(html).toContain("print('$x$')");
  expect(html).toContain('ol start="3"');
  expect(html).toContain("$unfinished");
});
test("TeX cannot inject links or HTML and malformed formulas fall back to escaped text", () => {
  const html = formatAiReply(
    String.raw`\(\sqrt{x}\) $\href{javascript:alert(1)}{link}$ $\broken{<img src=x>}$`,
  );
  expect(html).toContain("<msqrt>");
  expect(html).not.toMatch(/<a\b|<img\b|<script\b/);
  expect(html).toContain("&lt;img");
});
test("Only https Markdown links render as safe external anchors", () => {
  const html = formatAiReply(
    "Watch [3Blue1Brown](https://www.youtube.com/watch?v=Ilg3gGewQ5U) and ignore [bad](javascript:alert(1)).",
  );
  expect(html).toContain(
    '<a class="ai-inline-link" href="https://www.youtube.com/watch?v=Ilg3gGewQ5U" target="_blank" rel="noopener noreferrer">3Blue1Brown</a>',
  );
  expect(html).not.toMatch(/<a[^>]+javascript:/i);
  expect(html).toContain("[bad](javascript:alert(1))");
});
