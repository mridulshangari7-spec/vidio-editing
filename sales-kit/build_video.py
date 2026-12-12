import json, subprocess, os
K = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(K)
V = json.load(open(f"{K}/vid.json"))
os.makedirs(f"{K}/aw", exist_ok=True); os.makedirs(f"{K}/seg", exist_ok=True)
def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
segs = []
for v in V:
    wav = f"{K}/aw/{v['id']}.wav"
    if not os.path.exists(wav):
        subprocess.run([f"{S}/venv/bin/piper", "-m", f"{S}/tts/hi_IN-priyamvada-medium.onnx", "--length-scale", "1.08", "-f", wav], input=v["hi"].encode(), check=True, capture_output=True)
    d = dur(wav) + 0.9
    out = f"{K}/seg/{v['id']}.mp4"
    # 0.35s silence before speech, fade in/out of picture
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", f"{K}/frames/{v['id']}.png", "-i", wav,
        "-filter_complex", f"[0:v]scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.25,fade=t=out:st={d-0.25:.2f}:d=0.25[v];[1:a]adelay=350|350,apad,aformat=sample_rates=44100:channel_layouts=stereo[a]",
        "-map", "[v]", "-map", "[a]", "-t", f"{d:.2f}", "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "128k", out], check=True)
    segs.append((v, out, d))
# full video
with open(f"{K}/seg/list.txt", "w") as f:
    for v, o, d in segs:
        if v["id"].startswith("v"): f.write(f"file '{o}'\n")
full = f"{K}/Infinity-Training-Video-Hindi.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{K}/seg/list.txt", "-c", "copy", "-movflags", "+faststart", full], check=True)
# product reels: intro-less single product clips + end card
os.makedirs(f"{K}/reels", exist_ok=True)
names = {"r03": "NFC-Card", "r04": "A4-Stand", "r05": "Link-Page", "r06": "All-in-One", "r07": "Menu-Ordering", "r08": "Hotel", "r09": "Gym-Software", "r10": "Website", "v11": "Visiting-Card-and-more"}
end = f"{K}/seg/r99.mp4"
for v, o, d in segs:
    if v["id"] in names:
        lst = f"{K}/seg/r_{v['id']}.txt"; open(lst, "w").write(f"file '{o}'\nfile '{end}'\n")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", f"{K}/reels/{v['id'][1:]}-{names[v['id']]}.mp4"], check=True)
print("total", round(sum(d for v, _, d in segs if v["id"].startswith("v")), 1), "s")
