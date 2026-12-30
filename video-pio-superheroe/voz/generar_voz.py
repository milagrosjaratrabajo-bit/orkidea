"""python3 generar_voz.py <claude-high> <ald-medium> [whisper-dir]"""
import sys,json,glob,os,subprocess,numpy as np
from piper_tts import PiperVoice,SynthesisConfig
here=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(here+'/lineas.json'))
V=[PiperVoice.load(glob.glob(p+'/*.onnx')[0]) for p in sys.argv[1:3]]
# personaje: (modelo, tono, lentitud)
R={'pio':(0,1.16,1.5),'vaca':(0,0.96,1.25),'rana':(1,1.42,1.75),'cerdo':(0,1.34,1.75),'elefante':(0,0.80,1.05)}
asr=None
if len(sys.argv)>3:
    import sherpa_onnx as so; W=sys.argv[3]; asr=so.OfflineRecognizer.from_whisper(encoder=W+'/base-encoder.int8.onnx',decoder=W+'/base-decoder.int8.onnx',tokens=W+'/base-tokens.txt',language='es',num_threads=4)
out={}
for k,(who,s) in L.items():
    v,P,ls=R[who]; cs=list(V[v].synthesize(s,SynthesisConfig(length_scale=ls,noise_scale=0.6,noise_w_scale=0.7)))
    x=np.concatenate([c.audio_float_array for c in cs]); sr=cs[0].sample_rate; idx=np.where(np.abs(x)>0.015)[0]; x=x[max(0,idx[0]-int(.02*sr)):idx[-1]+int(.08*sr)]; x=x/np.abs(x).max()*0.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(int(sr*P)),'-ac','1','-i','-','-ar','48000',f'{here}/{k}.wav'],input=x.astype('f4').tobytes(),check=True)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{here}/{k}.wav','-f','f32le','-ar','16000','-'],capture_output=True).stdout,'f4')
    n=len(y)/16000; e=[float(np.sqrt(np.mean(y[int(i*16000/30):int((i+1)*16000/30)]**2)+1e-9)) for i in range(int(n*30))]; m=max(e)
    out[k]=dict(who=who,text=s,dur=round(n,3),env=[round(min(1,q/m*1.2),2) for q in e]); h=''
    if asr: st=asr.create_stream(); st.accept_waveform(16000,np.concatenate([np.zeros(4000,'f4'),y,np.zeros(8000,'f4')])); asr.decode_stream(st); h=st.result.text
    print(k,who,round(n,2),s,'|',h)
open(here+'/../voice.js','w').write('(function(){const V='+json.dumps(out,ensure_ascii=False)+";if(typeof module!=='undefined')module.exports=V;else globalThis.VOICE=V;})();\n")
