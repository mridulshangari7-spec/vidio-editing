import json, sys, os, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(D)
voice = sys.argv[1] if len(sys.argv) > 1 else "hf_beta"
k = Kokoro(f"{S}/kok/kokoro-v1.0.onnx", f"{S}/kok/voices-v1.0.bin")
os.makedirs(f"{D}/aud", exist_ok=True); dur = {}
for s in json.load(open(f"{D}/script.json")):
    a, sr = k.create(s["hi"], voice=voice, speed=1.0, lang="hi")
    a = a / max(1e-6, np.abs(a).max()) * 0.9
    sf.write(f"{D}/aud/{s['id']}.wav", a, sr); dur[s["id"]] = round(len(a) / sr, 2)
json.dump(dur, open(f"{D}/dur.json", "w"), indent=0); print(dur, sum(dur.values()))
