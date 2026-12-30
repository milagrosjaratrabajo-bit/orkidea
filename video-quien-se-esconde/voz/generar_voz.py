"""Narración: python3 generar_voz.py <carpeta-modelo-piper-es> [whisper-dir]  -> voz/*.wav y voice.js"""
import sys,json,glob,os,subprocess,numpy as np,sherpa_onnx as so
here=os.path.dirname(os.path.abspath(__file__)); M=sys.argv[1]
L=json.load(open(here+'/lineas.json'))
PITCH=1.16
from piper_tts import PiperVoice,SynthesisConfig
t=PiperVoice.load(glob.glob(M+'/*.onnx')[0]); cfg=SynthesisConfig(length_scale=1.5,noise_scale=0.6,noise_w_scale=0.7)
asr=None
if len(sys.argv)>2:
    W=sys.argv[2]; asr=so.OfflineRecognizer.from_whisper(encoder=W+'/base-encoder.int8.onnx',decoder=W+'/base-decoder.int8.onnx',tokens=W+'/base-tokens.txt',language='es',num_threads=4)
out={}
for k,s in L.items():
    cs=list(t.synthesize(s,cfg)); x=np.concatenate([c.audio_float_array for c in cs]); sr=cs[0].sample_rate
    idx=np.where(np.abs(x)>0.015)[0]; x=x[max(0,idx[0]-int(.02*sr)):idx[-1]+int(.08*sr)]
    x=x/np.abs(x).max()*0.9
    # voz de pollito: tono mas agudo (el remuestreo tambien acelera, compensando length_scale=1.5)
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(int(sr*PITCH)),'-ac','1','-i','-','-ar','48000',f'{here}/{k}.wav'],input=x.astype('f4').tobytes(),check=True)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{here}/{k}.wav','-f','f32le','-ar','16000','-'],capture_output=True).stdout,'f4')
    n=len(y)/16000; e=[float(np.sqrt(np.mean(y[int(i*16000/30):int((i+1)*16000/30)]**2)+1e-9)) for i in range(int(n*30))]
    m=max(e); out[k]=dict(text=s,dur=round(n,3),env=[round(min(1,v/m*1.2),2) for v in e])
    h=''
    if asr: st=asr.create_stream(); st.accept_waveform(16000,np.concatenate([np.zeros(4000,'f4'),y,np.zeros(8000,'f4')])); asr.decode_stream(st); h=st.result.text
    print(k,round(n,2),s,'|',h)
open(here+'/../voice.js','w').write('(function(){const V='+json.dumps(out,ensure_ascii=False)+";if(typeof module!=='undefined')module.exports=V;else globalThis.VOICE=V;})();\n")
