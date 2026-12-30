#!/usr/bin/env python3
"""محاذاة السكريبت مع الصوت على مستوى الكلمة.

يطلع timestamps للكلمات بـWhisper، يطابقها مع كلمات السكريبت (تسامح مع أخطاء الـASR)،
وبعدها كل سطر سكريبت بياخد بداية ونهاية من الكلام الحقيقي.
لو المطابقة ضعيفة، بيقول ده صريح في الحقل confidence بدل ما يخترع توقيت.
"""
import argparse, json, re, sys, unicodedata

def norm(w: str) -> str:
    w = unicodedata.normalize("NFKD", w or "")
    w = "".join(c for c in w if not unicodedata.combining(c))
    w = w.replace("ـ", "")
    w = re.sub(r"[^\w\u0600-\u06FF]", "", w)
    w = w.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
    w = w.replace("ى", "ي").replace("ة", "ه")
    return w.strip()

def similar(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    if a in b or b in a:
        return 0.8
    import difflib
    return difflib.SequenceMatcher(None, a, b).ratio()

def align(script_lines, words, min_score=0.45):
    """Global alignment (Needleman-Wunsch) between the script's words and the ASR words.

    Matching the two sequences as a whole keeps the timeline from drifting: a word the ASR
    misheard costs a gap, not a shift of every line after it.
    """
    script_words = []          # (line index, token)
    for i, line in enumerate(script_lines):
        for t in line.split():
            n = norm(t)
            if n:
                script_words.append((i, n))
    n, m = len(script_words), len(words)
    GAP = -0.6
    score = [[0.0] * (m + 1) for _ in range(n + 1)]
    move = [[0] * (m + 1) for _ in range(n + 1)]     # 0 diag, 1 up (script gap), 2 left (asr gap)
    for i in range(1, n + 1):
        score[i][0] = score[i - 1][0] + GAP
        move[i][0] = 1
    for j in range(1, m + 1):
        score[0][j] = score[0][j - 1] + GAP
        move[0][j] = 2
    asr_norm = [norm(w["word"]) for w in words]
    for i in range(1, n + 1):
        si = script_words[i - 1][1]
        for j in range(1, m + 1):
            sim = similar(si, asr_norm[j - 1])
            diag = score[i - 1][j - 1] + (sim if sim >= min_score else -0.5)
            up = score[i - 1][j] + GAP
            left = score[i][j - 1] + GAP
            best = max(diag, up, left)
            score[i][j] = best
            move[i][j] = 0 if best == diag else (1 if best == up else 2)

    pairs = []                 # (line index, asr index)
    i, j = n, m
    while i > 0 and j > 0:
        mv = move[i][j]
        if mv == 0:
            if similar(script_words[i - 1][1], asr_norm[j - 1]) >= min_score:
                pairs.append((script_words[i - 1][0], j - 1))
            i -= 1; j -= 1
        elif mv == 1:
            i -= 1
        else:
            j -= 1
    pairs.reverse()

    out = []
    for li in range(len(script_lines)):
        idxs = [j for (l, j) in pairs if l == li]
        if not idxs:
            out.append({"start": None, "end": None, "matched": 0, "score": 0.0})
        else:
            out.append({
                "start": words[idxs[0]]["start"],
                "end": words[idxs[-1]]["end"],
                "matched": len(idxs),
                "score": round(len(idxs) / max(1, len(script_lines[li].split())), 3),
            })
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("job")
    ap.add_argument("--model", default="base")
    ap.add_argument("--out", default="/tmp/aligned.json")
    args = ap.parse_args()

    job = json.load(open(args.job, encoding="utf-8"))
    lines = [s["text"] for s in job["scenes"]]

    from faster_whisper import WhisperModel
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(args.audio, language="ar", word_timestamps=True, vad_filter=False)
    words = []
    for seg in segments:
        for w in (seg.words or []):
            words.append({"start": float(w.start), "end": float(w.end), "word": w.word})

    res = align(lines, words)
    total = len(lines)
    ok = sum(1 for r in res if r["matched"] > 0)
    confidence = round(ok / total, 3) if total else 0.0

    # scenes get the real windows; gaps between lines go to the previous scene
    scenes = []
    for i, (s, r) in enumerate(zip(job["scenes"], res)):
        scenes.append({**s, "_start": r["start"], "_end": r["end"], "_score": r["score"]})
    # fill missing windows from the neighbours
    for i, s in enumerate(scenes):
        if s["_start"] is None:
            prev = next((scenes[k]["_end"] for k in range(i - 1, -1, -1) if scenes[k]["_end"] is not None), 0.0)
            s["_start"] = prev
    for i, s in enumerate(scenes):
        if s["_end"] is None:
            nxt = next((scenes[k]["_start"] for k in range(i + 1, len(scenes)) if scenes[k]["_start"] is not None), words[-1]["end"] if words else 0.0)
            s["_end"] = max(s["_start"] + 0.3, nxt)
    # make the timeline continuous: each scene ends where the next begins
    for i in range(len(scenes) - 1):
        scenes[i]["_end"] = max(scenes[i]["_start"] + 0.3, scenes[i + 1]["_start"])
    if scenes:
        scenes[-1]["_end"] = max(scenes[-1]["_start"] + 0.3, words[-1]["end"] if words else scenes[-1]["_end"])

    out = {
        "confidence": confidence,
        "words": len(words),
        "scenes": [
            {**{k: v for k, v in s.items() if not k.startswith("_")},
             "startMs": int(round(s["_start"] * 1000)), "endMs": int(round(s["_end"] * 1000))}
            for s in scenes
        ],
    }
    json.dump(out, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({"confidence": confidence, "words": len(words),
                      "timeline": [[round(s["_start"], 2), round(s["_end"], 2)] for s in scenes]}, ensure_ascii=False))

if __name__ == "__main__":
    main()
