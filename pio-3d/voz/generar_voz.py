"""Voz natural (Supertonic 3). python3 generar_voz.py <carpeta-supertonic> [carpeta-whisper]"""
import sys,json,os,subprocess,numpy as np,sherpa_onnx as so
here=os.path.dirname(os.path.abspath(__file__)); D=sys.argv[1].rstrip('/')+'/'; L=json.load(open(here+'/lineas.json'))
q=lambda n:D+n
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4,supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=q('duration_predictor.int8.onnx'),text_encoder=q('text_encoder.int8.onnx'),vector_estimator=q('vector_estimator.int8.onnx'),vocoder=q('vocoder.int8.onnx'),tts_json=q('tts.json'),unicode_indexer=q('unicode_indexer.bin'),voice_style=q('voice.bin')))))
# personaje: (voz, velocidad). Sin cambiar el tono: asi suena natural.
R={'pio':(1,0.82),'vaca':(2,0.92),'rana':(3,0.88),'cerdo':(6,0.9),'elefante':(9,0.9)}
asr=None
if len(sys.argv)>2: W=sys.argv[2]; asr=so.OfflineRecognizer.from_whisper(encoder=W+'/base-encoder.int8.onnx',decoder=W+'/base-decoder.int8.onnx',tokens=W+'/base-tokens.txt',language='es',num_threads=4)
norm=lambda s:''.join(c for c in s.lower().translate(str.maketrans('áéíóú','aeiou')) if c.isalnum())
def f16(x,sr): n=int(len(x)*16000/sr); return np.interp(np.arange(n)*sr/16000,np.arange(len(x)),x).astype('f4')
import difflib; out={}; NUM={'1':'uno','2':'dos','3':'tres'}
for k,(who,s) in L.items():
    sid,sp=R[who]; best=None
    for i in range(4 if asr else 1): # varias tomas; se queda la que mejor se entiende
        g=so.GenerationConfig(); g.sid=sid; g.speed=sp; g.num_steps=16; g.extra={'lang':'es'}; a=tts.generate(s,g); x=np.array(a.samples,'f4'); sr=a.sample_rate
        idx=np.where(np.abs(x)>0.012*max(1e-3,np.abs(x).max())/0.5)[0]; x=x[max(0,idx[0]-int(.03*sr)):idx[-1]+int(.12*sr)]; h=''; r=1
        if asr: st=asr.create_stream(); st.accept_waveform(16000,np.concatenate([np.zeros(5000,'f4'),f16(x,sr),np.zeros(8000,'f4')])); asr.decode_stream(st); h=st.result.text; z=norm(h); z=NUM.get(z,z); r=difflib.SequenceMatcher(None,norm(s),z).ratio()
        if best is None or r>best[0]: best=(r,x,h)
        if r>0.97: break
    r,x,h=best; x=x/np.abs(x).max()*0.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','48000',f'{here}/{k}.wav'],input=x.tobytes(),check=True)
    y=f16(x,sr); n=len(y)/16000; e=[float(np.sqrt(np.mean(y[int(j*16000/30):int((j+1)*16000/30)]**2)+1e-9)) for j in range(int(n*30))]; m=max(e)
    out[k]=dict(who=who,text=s,dur=round(n,3),env=[round(min(1,v/m*1.2),2) for v in e]); print(k,who,round(n,2),'%.2f'%r,s,'|',h)
open(here+'/../voice.js','w').write('(function(){const V='+json.dumps(out,ensure_ascii=False)+";if(typeof module!=='undefined')module.exports=V;else globalThis.VOICE=V;})();\n")
