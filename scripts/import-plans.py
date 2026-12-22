"""Build a portable copy of the student-facing parts of the weekend plan export."""
import html
import json
import re
import sys
from pathlib import Path

folder = Path(sys.argv[1])
plans = []
for number in range(1, 14):
    source, = folder.glob(f"Module {number} -*html")
    markup = source.read_text(encoding="utf-8")
    classes = []
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", markup, re.S):
        cells = []
        for cell in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S):
            text = html.unescape(re.sub(r"<[^>]*>", " ", cell))
            text = " ".join(text.split()).replace("do—and do not—mean", "can and cannot mean").replace("—", " · ")
            text = re.sub(r"; ([a-z])", lambda match: ". " + match.group(1).upper(), text).replace("; ", ". ")
            for old, new in [("Ask students to ", ""), ("Have students explain", "Explain"), ("Give students a deliberately messy dataset. Ask them to profile", "Profile a messy dataset for"), ("Live-code", "Write"), ("Avoid spending this session on prompt engineering or RAG, which come later.", ""), ("trainer challenges", "the trainer challenges")]:
                text = text.replace(old,new)
            cells.append(re.sub(r"\. ([a-z])", lambda match: ". "+match.group(1).upper(), text).replace("Type()", "type()").strip())
        if len(cells) < 8 or cells[0] not in {"1", "2", "3", "4", "5"}:
            continue
        topics = [item.strip() for item in cells[4].split("•") if item.strip()]
        classes.append(dict(title=cells[2], goal=cells[3], topics=topics if cells[0] != "5" else [], practice=cells[5] if cells[0] != "5" else "", evidence=cells[7]))
    if len(classes) != 5:
        raise ValueError(source.name)
    plans.append(classes)
output = Path(__file__).resolve().parents[1] / "src/guide/classes.json"
output.write_text(json.dumps(plans, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
