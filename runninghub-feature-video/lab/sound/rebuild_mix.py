# 仅用于本包的 Motion08。新片需重找干净鼓点、语音间隙和片尾重音。
from pathlib import Path
import argparse,sys
if __name__!='__main__':
    raise ImportError('请把它作为独立工具运行')
root=Path(__file__).resolve().parent
p=argparse.ArgumentParser(description='用内置的 Motion08 原始声音复现两个混音版本。')
p.add_argument('output',type=Path,help='新建的结果目录，不覆盖已有目录')
args=p.parse_args()
outdir=args.output.resolve()
import numpy as np, subprocess
def read(src):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-map','0:a:0','-ac','2','-ar','48000','-f','f32le','-']),np.float32).reshape(-1,2)
x=read(root/'seed.wav')
y=read(root/'foley.m4a')[:len(x)]
def db(v):return 20*np.log10(np.maximum(v,1e-6))
def level(v):return db(np.sqrt(np.mean(v**2)))
if x.shape!=y.shape or x.shape!=(1968000,2):
    sys.exit('音源不符，请用随附的两条原件。')
outdir.mkdir(parents=True,exist_ok=False)

# V1
from math import pi
sr=48000
assert x.shape==y.shape==(1968000,2)
def p(t):return int(round(t*sr))
def gain(d):return 10**(d/20.)
def envelope(points):
    return np.interp(np.arange(len(x)),[p(q) for q,_ in points],[gain(db) for _,db in points]).astype(np.float32)[:,None]
def add(target,clip,start,end,dest,db=0,att=.006,rel=.028):
    a=p(start); b=p(end); j=p(dest); n=min(b-a,len(target)-j,len(clip)-a)
    sig=clip[a:a+n].copy()
    u=min(p(att),n);z=min(p(rel),n)
    if u:sig[:u]*=np.sin(np.linspace(0,pi/2,u))[:,None]**2
    if z:sig[-z:]*=np.cos(np.linspace(0,pi/2,z))[:,None]**2
    target[j:j+n]+=sig*gain(db)
bed=np.zeros_like(x);fx=np.zeros_like(x)
# Keep dialogue intact. Make the edit at the drum pickup before the final sentence.
add(bed,x,0,31.287,0,0,0,.032)
add(bed,x,31.722,36.241,31.247,0,.026,.075)
# Return after the original on-set Cut. Shift the last accent to the phone shutter.
add(bed,x,36.205,40.39,36.824,.15,.028,.105)
bed*=envelope([(0,0),(3.5,0),(3.68,.38),(4.85,.4),(5,0),(10.64,0),(10.91,.7),(12,.75),(12.32,0),
 (21.92,0),(22.36,.9),(23.72,1.1),(24,0),(25.12,0),(25.42,.7),(26.72,.35),(27,-1.8),(27.60,-2),(27.91,-.45),(28.58,.05),(28.78,-2.3),(29.02,-2.3),(29.21,.2),(30.05,-.1),(30.36,-1.6),(30.7,-1.35),(31.02,0),(33.92,0),(34.04,1.45),(34.33,.75),(35.4,.4),(36,0),(40.4,0),(40.54,.6),(41,0)])
# Pull back only the very first, synthetic camera transient.
bed[:p(.221)]*=np.interp(np.arange(p(.221)),[0,p(.15),p(.22)],[.42,.54,1.])[:,None]
# Actual source Foley. Keep the different degrees of contact clear.
def orig(a,b,d,att=.012,rel=.036):add(fx,y,a,b,a,d,att,rel)
for a,b,d in [(0,.34,-5.6),(.691,1.029,-6.2),(1.433,1.771,-5.8),(2.372,2.65,-7.5),(3.56,4.13,-2.4),
 (5.45,5.82,-5.7),(6.25,6.62,-5.9),(7.26,7.75,-9.5),(8.10,8.45,-10.2),(8.59,8.99,-8.7),(9.49,9.72,.5),(9.96,10.21,.7),(10.458,10.81,-1.1),
 (10.87,11.56,-8.9),(11.78,12.23,-2.2),(12.5,13.145,-11),(13.49,13.8,-3.8),(13.922,14.44,-1.5),(15.37,16.07,-13.9),
 (16.362,16.785,-2),(16.80,17.26,-4.5),(17.67,17.995,-5.8),(18.049,18.271,-7.3),(18.285,18.83,-8.8),(18.87,19.35,-4.5),
 (20.118,20.38,-1.2),(20.82,21.14,-.2),(21.50,21.77,1.6),(21.79,22.9,-.4),(23.95,25.45,.1),
 (25.52,26.87,-3.3),(26.87,28.41,-5.8),(28.56,29.73,-8.5),(29.82,31.60,-6.8),
 (33.979,34.31,-2.45),(35.27,36.27,2.8)]:
    orig(a,b,d,0 if a==0 else .009,.025)
orig(36.23,37.89,-2.7,.052,.33)
orig(38.97,40.39,-4,.18,.14)
orig(40.39,41,2.6,.04,.065)
# Re-use short percussion transients from this exact generated take for physical accents.
def hit(t,a,b,off,level,rel):
    add(fx,x,a,b,t-off,level,min(.004,off),rel)
for t,d in [(0.007,-1.0),(.75,-5.4),(1.50,-3.7),(16.4167,-2.7)]:
    hit(t,4.231,4.463,.007,d,.095)
for t,d in [(13.998,-4.6),(18.337,-6.3),(25.5,-5.6),(40.548,-2.4)]:
    hit(t,11.011,11.224,.010,d,.092)
hit(34.042,2.378,2.813,.013,-3.2,.234)
# A short, bright version of the original camera shutter on the final phone snap.
shot=read(root.parent.parent/'studio/public/extras/motion08/shutter3.wav')
k=round(np.argmax(abs(shot).max(axis=1)[:p(.125)])/sr,4)
add(fx,shot,0,.228,40.54-k,-10.5,.004,.057)
# Widen the existing stereo image sparingly in the two musical reveals.
spread=envelope([(0,.35),(21.6,.35),(22.2,1.75),(24.8,1.75),(25.47,.45),(33.99,.3),(34.1,1.55),(35.7,.5),(36.83,1.7),(40.98,1.7)])
mid=bed.mean(1,keepdims=True)
bed=mid+spread*(bed-mid)
out=bed+fx
print('pre',out.shape,'max',db(np.max(abs(out))),level(out))
ff='ffmpeg'
def emit(path,pre,filter):
    subprocess.run([ff,'-hide_banner','-nostdin','-loglevel','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-af',filter,'-ar','48000','-c:a','pcm_s24le','-map_metadata','-1',str(path)],input=pre.astype('<f4').tobytes(),check=True)
# Gentle presence on small speakers, then a look-ahead ceiling before encoding.
mix=outdir/'mix-v1.wav'

emit(mix,out,'highpass=f=27:p=2,bass=g=1.35:f=91:t=q:w=0.83,equalizer=f=275:t=q:w=1.12:g=-0.65,treble=g=0.85:f=5200,volume=3.75dB,aresample=96000,alimiter=limit=0.827:attack=4:release=72:level=false:latency=true,aresample=48000,apad=whole_len=1968000,atrim=end_sample=1968000')
assert read(mix).shape==x.shape

# V2
from math import pi
sr=48000
assert x.shape==y.shape==(1968000,2)
def p(t):return int(round(t*sr))
def gain(d):return 10**(d/20.)
def envelope(points):
    return np.interp(np.arange(len(x)),[p(q) for q,_ in points],[gain(db) for _,db in points]).astype(np.float32)[:,None]
def add(target,clip,start,end,dest,db=0,att=.006,rel=.028):
    a=p(start); b=p(end); j=p(dest); n=min(b-a,len(target)-j,len(clip)-a)
    sig=clip[a:a+n].copy()
    u=min(p(att),n);z=min(p(rel),n)
    if u:sig[:u]*=np.sin(np.linspace(0,pi/2,u))[:,None]**2
    if z:sig[-z:]*=np.cos(np.linspace(0,pi/2,z))[:,None]**2
    target[j:j+n]+=sig*gain(db)
bed=np.zeros_like(x);fx=np.zeros_like(x)
# Restore the original drum fill from the take, keeping the V1 line in place.
add(bed,x,0,31.716,0,0,0,.044)
add(bed,x,32.070,36.241,31.595,0,.095,.075)
# The original mix has a brass stab here. Keep it beneath the spoken pickup.
partial=np.zeros_like(x)
add(partial,x,31.658,32.175,31.658,0,.045,.125)
bed+=partial*envelope([(31.65,0),(31.74,-2.8),(31.82,-5.8),(31.872,-4.6),(31.973,-4.1),(32.175,-7.0)])
# Keep the kit going across the profiles with an instrumental bar from the same Seed Audio take.
# Match the first downbeat to 31.88 and the end of the bar to the photo. Only the backing is conformed.
groove=np.zeros_like(x)
def bar(start,end,dest,scale):
    a=p(start); b=p(end); size=round((b-a)*scale)
    pos=np.arange(size)/scale
    idx=a+pos.astype(np.int64)
    r=(pos-(idx-a))[:,None]
    q0,q1,q2,q3=[x[idx+k] for k in (-1,0,1,2)]
    snd=q1+.5*r*(q2-q0+r*(2*q0-5*q1+4*q2-q3+r*(3*(q1-q2)+q3-q0)))
    add(groove,snd,0,size/sr,dest,0,.105,.057)
bar(25.552,27.699,31.809,1.027)
# Emphasise the backbeat that already marks the entrance of the fill.
add(groove,x,30.297,30.528,31.337,-4.8,.012,.075)
bed+=groove*envelope([(31.32,0),(31.6,0),(31.80,-7),(32.02,-2.2),(32.27,-1.9),(32.41,-2.8),(32.56,-3.1),(32.90,-2.8),(33.11,-2.6),(33.395,-4.6),(33.51,-5.9),(33.76,-5.9),(33.89,-4.7),(34.02,-4.7)])
# Return after the original on-set Cut. Shift the last accent to the phone shutter.
add(bed,x,36.205,40.39,36.824,.15,.028,.105)
bed*=envelope([(0,0),(3.5,0),(3.68,.38),(4.85,.4),(5,0),(10.64,0),(10.91,.7),(12,.75),(12.32,0),
 (21.92,0),(22.36,.9),(23.72,1.1),(24,0),(25.12,0),(25.42,.7),(26.72,.35),(27,-1.8),(27.60,-2),(27.91,-.45),(28.58,.05),(28.78,-2.3),(29.02,-2.3),(29.21,.2),(30.05,-.1),(30.36,-1.6),(30.7,-1.35),(31.02,0),(33.92,0),(34.04,1.45),(34.33,.75),(35.4,.4),(36,0),(40.4,0),(40.54,.6),(41,0)])
# Pull back only the very first, synthetic camera transient.
bed[:p(.221)]*=np.interp(np.arange(p(.221)),[0,p(.15),p(.22)],[.42,.54,1.])[:,None]
# Actual source Foley. Keep the different degrees of contact clear.
def orig(a,b,d,att=.012,rel=.036):add(fx,y,a,b,a,d,att,rel)
for a,b,d in [(0,.34,-5.6),(.691,1.029,-6.2),(1.433,1.771,-5.8),(2.372,2.65,-7.5),(3.56,4.13,-2.4),
 (5.45,5.82,-5.7),(6.25,6.62,-5.9),(7.26,7.75,-9.5),(8.10,8.45,-10.2),(8.59,8.99,-8.7),(9.49,9.72,.5),(9.96,10.21,.7),(10.458,10.81,-1.1),
 (10.87,11.56,-8.9),(11.78,12.23,-2.2),(12.5,13.145,-11),(13.49,13.8,-3.8),(13.922,14.44,-1.5),(15.37,16.07,-13.9),
 (16.362,16.785,-2),(16.80,17.26,-4.5),(17.67,17.995,-5.8),(18.049,18.271,-7.3),(18.285,18.83,-8.8),(18.87,19.35,-4.5),
 (20.118,20.38,-1.2),(20.82,21.14,-.2),(21.50,21.77,1.6),(21.79,22.9,-.4),(23.95,25.45,.1),
 (25.52,26.87,-3.3),(26.87,28.41,-5.8),(28.56,29.73,-8.5),(29.82,31.60,-6.8),
 (33.979,34.31,-2.45),(35.27,36.27,2.8)]:
    orig(a,b,d,0 if a==0 else .009,.025)
orig(36.23,37.89,-2.7,.052,.33)
orig(38.97,40.39,-4,.18,.14)
orig(40.39,41,2.6,.04,.065)
# Re-use short percussion transients from this exact generated take for physical accents.
def hit(t,a,b,off,level,rel):
    add(fx,x,a,b,t-off,level,min(.004,off),rel)
for t,d in [(0.007,-1.0),(.75,-5.4),(1.50,-3.7),(16.4167,-2.7)]:
    hit(t,4.231,4.463,.007,d,.095)
for t,d in [(13.998,-4.6),(18.337,-6.3),(25.5,-5.6),(40.548,-2.4)]:
    hit(t,11.011,11.224,.010,d,.092)
hit(34.042,2.378,2.813,.013,-3.2,.234)
# A short, bright version of the original camera shutter on the final phone snap.
shot=read(root.parent.parent/'studio/public/extras/motion08/shutter3.wav')
k=round(np.argmax(abs(shot).max(axis=1)[:p(.125)])/sr,4)
add(fx,shot,0,.228,40.54-k,-10.5,.004,.057)
# Widen the existing stereo image sparingly in the two musical reveals.
spread=envelope([(0,.35),(21.6,.35),(22.2,1.75),(24.8,1.75),(25.47,.45),(33.99,.3),(34.1,1.55),(35.7,.5),(36.83,1.7),(40.98,1.7)])
mid=bed.mean(1,keepdims=True)
bed=mid+spread*(bed-mid)
out=bed+fx
print('pre',out.shape,'max',db(np.max(abs(out))),level(out))
ff='ffmpeg'
def emit(path,pre,filter):
    subprocess.run([ff,'-hide_banner','-nostdin','-loglevel','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-af',filter,'-ar','48000','-c:a','pcm_s24le','-map_metadata','-1',str(path)],input=pre.astype('<f4').tobytes(),check=True)
# Gentle presence on small speakers, then a look-ahead ceiling before encoding.
mix=outdir/'mix-v2.wav'

emit(mix,out,'highpass=f=27:p=2,bass=g=1.35:f=91:t=q:w=0.83,equalizer=f=275:t=q:w=1.12:g=-0.65,treble=g=0.85:f=5200,volume=3.75dB,aresample=96000,alimiter=limit=0.827:attack=4:release=72:level=false:latency=true,aresample=48000,apad=whole_len=1968000,atrim=end_sample=1968000')
# Preserve the approved master sample for sample outside this passage, including the photo shutter.
original=read(outdir/'mix-v1.wav')
revision=read(mix)
assert original.shape==revision.shape==x.shape
left=p(31.230);right=p(34.038)
w=np.ones(right-left)
edge=p(.014)
w[:edge]=np.sin(np.linspace(0,pi/2,edge))**2
w[-edge:]=w[:edge][::-1]
locked=original.copy()
locked[left:right]+=(revision[left:right]-original[left:right])*w[:,None]
emit(mix,locked,'anull')
result=read(mix)
assert np.array_equal(result[:left],original[:left]) and np.array_equal(result[right:],original[right:])

if not np.array_equal(result[:left],original[:left]) or not np.array_equal(result[right:],original[right:]): sys.exit('混音修订范围越界')
print('完成，31.230 至 34.038 秒外两版 WAV 逐采样一致。')
