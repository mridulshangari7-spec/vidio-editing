import json, subprocess, sys, os
D = os.path.dirname(os.path.abspath(__file__))
rec, out = sys.argv[1], sys.argv[2]
d = json.load(open(f"{D}/{rec}.json")); sc = d["scenes"]
start = max(0, sc[0]["at"] - 0.3); end = d["end"] + 0.8
ins = ["-ss", f"{start:.2f}", "-to", f"{end:.2f}", "-i", d["video"]]; flt = []; labs = []
for i, s in enumerate(sc, 1):
    ins += ["-i", f"{D}/aud/{s['id']}.wav"]
    ms = int((s["at"] - start + 0.45) * 1000)
    flt.append(f"[{i}:a]aresample=48000,adelay={ms}|{ms},aformat=channel_layouts=stereo[a{i}]"); labs.append(f"[a{i}]")
flt.append(f"{''.join(labs)}amix=inputs={len(labs)}:normalize=0,loudnorm=I=-16:TP=-1.5[a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(flt), "-map", "0:v", "-map", "[a]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest", out], check=True)
print(out, round(end - start, 1), "s")
