import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';

export function useTilt(){
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last:HTMLElement|null=null;
    const reset=()=>['--rx','--ry','--mx','--my'].forEach(v=>last?.style.removeProperty(v));
    const move=(e:PointerEvent)=>{
      const el=(e.target as Element).closest<HTMLElement>('.card,.ticket,.auth .panel,.hero .poster');
      if(el!==last){ reset(); last=el; }
      if(!el) return;
      const r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      el.style.setProperty('--ry',(x-.5)*18+'deg'); el.style.setProperty('--rx',(.5-y)*14+'deg');
      el.style.setProperty('--mx',x*100+'%'); el.style.setProperty('--my',y*100+'%');
    };
    addEventListener('pointermove',move);
    return ()=>removeEventListener('pointermove',move);
  },[]);
}

export function Carousel({movies,open}:{movies:any[],open:(m:any)=>void}){
  const [p,setP]=useState(0), [paused,setPaused]=useState(false);
  const n=movies.length;
  useEffect(()=>{
    if(paused||n<2) return;
    let id=0, last=performance.now();
    const tick=(now:number)=>{ const step=Math.min(now-last,100)/4500; last=now; setP(v=>v+step); id=requestAnimationFrame(tick); };
    id=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(id);
  },[paused,n]);
  if(!n) return null;
  const wrap=(x:number)=>((x%n)+n)%n, front=wrap(Math.round(p));
  return <section className="stage">
    <div className="ring">{movies.map((m,k)=>{
      let d=wrap(k-p); if(d>n/2) d-=n;
      const a=Math.abs(d), o=Math.max(0,Math.min(1,(1.5-a)*2))*(1-.25*Math.min(a,1));
      return <button key={m.id} aria-label={'Open '+m.title} tabIndex={o?0:-1} className={'slide'+(k===front?' front':'')} onClick={()=>open(m)}
        style={{transform:`translateX(${d*108}%) translateZ(${-a*140}px) rotateY(${-d*32}deg)`,opacity:o,pointerEvents:o>.2?'auto':'none'}}>
        <span className="poster">{m.title}{m.posterUrl&&<img src={m.posterUrl} alt="" onError={e=>e.currentTarget.style.display='none'}/>}</span></button>})}
    </div>
    <div className="controls"><button aria-label="Previous movie" onClick={()=>setP(Math.round(p)-1)}><ChevronLeft/></button>
      <button className="primary" onClick={()=>open(movies[front])}>Book {movies[front].title}</button>
      <button aria-label="Next movie" onClick={()=>setP(Math.round(p)+1)}><ChevronRight/></button>
      <button onClick={()=>setPaused(!paused)}>{paused?'Play':'Pause'}</button></div>
  </section>;
}
