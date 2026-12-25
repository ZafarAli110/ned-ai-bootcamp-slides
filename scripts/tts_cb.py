# Chatterbox text-to-speech for NED AI Bootcamp visual explainers.
# Usage: ~/.local/share/chatterbox-tts/.venv/bin/python scripts/tts_cb.py lines.json out_dir [exaggeration] [cfg_weight] [only_ids]
# lines.json: [{"id": "neural-networks-0", "say": "text to speak"}, ...]
# Voices up to TTS_MAX_NEW (capped at 3) missing lines per process to keep Apple Silicon MPS memory bounded.
import gc
import json
import os
import re
import sys
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.tts import ChatterboxTTS

lines = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
out_dir = Path(sys.argv[2])
exaggeration = float(sys.argv[3]) if len(sys.argv) > 3 else 0.45
cfg_weight = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
only = set(sys.argv[5].split(",")) if len(sys.argv) > 5 and sys.argv[5] else None
out_dir.mkdir(parents=True, exist_ok=True)

device = "mps" if torch.backends.mps.is_available() else "cpu"
try:
    model = ChatterboxTTS.from_pretrained(device=device)
except Exception as error:
    print(f"falling back to cpu: {error}", file=sys.stderr)
    device = "cpu"
    model = ChatterboxTTS.from_pretrained(device=device)

torch.manual_seed(7)
GAP = torch.zeros(1, int(model.sr * 0.25))
MAX_NEW = min(int(os.environ.get("TTS_MAX_NEW", "3")), 3)
MAX_GPU_BYTES = 10e9
voiced = 0
durations = {}

for line in lines:
    line_id = line["id"]
    if only and line_id not in only:
        continue
    target = out_dir / f"{line_id}.wav"
    if target.exists() and not only:
        info = ta.info(str(target))
        durations[line_id] = round(info.num_frames / info.sample_rate, 3)
        continue
    if voiced >= MAX_NEW:
        continue
    if device == "mps" and voiced and torch.mps.driver_allocated_memory() > MAX_GPU_BYTES:
        print(
            f"stopping batch early: GPU memory {torch.mps.driver_allocated_memory() / 1e9:.1f} GB",
            file=sys.stderr,
        )
        MAX_NEW = voiced
        continue

    sentences = [part.strip() for part in re.split(r"(?<=[.!?])\s+", line["say"]) if part.strip()]
    pieces = []
    for idx, sentence in enumerate(sentences):
        with torch.inference_mode():
            wav = model.generate(sentence, exaggeration=exaggeration, cfg_weight=cfg_weight)
        pieces.append(wav.detach().cpu())
        del wav
        if device == "mps":
            torch.mps.empty_cache()
        if idx < len(sentences) - 1:
            pieces.append(GAP)

    audio = torch.cat(pieces, dim=1)
    ta.save(str(target), audio, model.sr)
    durations[line_id] = round(audio.shape[1] / model.sr, 3)
    print(f"{line_id:<32} {durations[line_id]:6.2f}s", file=sys.stderr)
    voiced += 1
    del audio, pieces
    gc.collect()
    if device == "mps":
        torch.mps.empty_cache()

print(json.dumps(durations))
