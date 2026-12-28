import sys, json, glob, os, soundfile as sf, numpy as np
from piper import PiperVoice, SynthesisConfig
R,voice,sid=sys.argv[1],sys.argv[2],int(sys.argv[3])
v=PiperVoice.load(glob.glob(f"{R}/vits-piper-fr_FR-{voice}-medium/*.onnx")[0])
o=f"{R}/out_{voice}"; os.makedirs(o,exist_ok=True)
for i,l in enumerate(json.load(open(f"{R}/src/lines.json"))):
    cfg=SynthesisConfig(speaker_id=sid if v.config.num_speakers>1 else None,length_scale=l.get("len",1.0),noise_scale=0.6,noise_w_scale=0.7)
    ch=list(v.synthesize(l["say"],cfg)); sr=ch[0].sample_rate; parts=[]
    for c in ch:
        s=c.audio_float_array; nz=np.where(np.abs(s)>0.012)[0]; s=s[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.07*sr)]
        if parts: parts.append(np.zeros(int(l.get("gap",.28)*sr)))
        parts.append(s)
    s=np.concatenate(parts); sf.write(f"{o}/{i:02d}.wav",s,sr); d=len(s)/sr
    print(f"{i:02d} t={l['t']:5.2f} fin={l['t']+d:5.2f} max={l['max']:5.2f} {'DEPASSE' if l['t']+d>l['max'] else ''}")
