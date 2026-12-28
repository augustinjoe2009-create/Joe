import sys,json,soundfile as sf,numpy as np
R=sys.argv[1]; L=json.load(open(R+"/src/lines.json")); sr=22050; t=np.zeros(60*sr)
for i,l in enumerate(L):
    a,_=sf.read(f"{R}/out_siwis/{i:02d}.wav"); a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.1
    n=int(.008*sr); a[:n]*=np.linspace(0,1,n); a[-n:]*=np.linspace(1,0,n)
    s=int(l["t"]*sr); assert not t[s:s+len(a)].any(), i; t[s:s+len(a)]+=a
sf.write(R+"/voix.wav",t*.6,sr)
