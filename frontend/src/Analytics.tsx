import {useEffect,useState} from 'react';
import api from './api';

function Bars({title,data}:{title:string,data:[string,number][]}){
  const max=Math.max(1,...data.map(d=>d[1]));
  return <div className="panel wideP"><h3>{title}</h3><div className="chart"><div className="bars">{data.map(([name,v],k)=>
    <div className="col" key={name}><b>{v}</b><div className="bar" style={{'--h':8+v/max*180+'px','--c':`hsl(${220+k*67} 75% 58%)`} as any}><i className="side"/><i className="top"/></div><small>{name}</small></div>)}</div></div></div>;
}

export default function Analytics({db}:{db:any}){
  const [all,setAll]=useState<any[]>([]), [error,setError]=useState(''), [turn,setTurn]=useState(-25);
  useEffect(()=>{ const load=()=>api('/bookings').then(setAll).catch(e=>setError(e.message)); load(); const t=setInterval(load,15000); return ()=>clearInterval(t); },[]);
  const find=(list:any[],id:number)=>list.find(x=>x.id===id);
  const sold=all.filter(b=>b.status==='CONFIRMED').map(b=>{ const s=find(db.shows,b.showId);
    return {movie:s?.movieId,theater:find(db.screens,s?.screenId)?.theaterId,n:b.seats.split(', ').length,total:b.total}; });
  const sum=(l:typeof sold)=>l.reduce((a,x)=>a+x.n,0);
  const perMovie=(l:typeof sold)=>db.movies.map((m:any)=>[m.title,sum(l.filter(x=>x.movie===m.id))] as [string,number]).sort((a:any,b:any)=>b[1]-a[1]);
  const top=perMovie(sold)[0];
  return <div style={{'--turn':turn+'deg'} as any}>
    {error&&<p className="error">{error}</p>}
    <div className="split">{[['Tickets sold',sum(sold)],['Revenue','₹'+sold.reduce((a,x)=>a+x.total,0)],['Cancelled bookings',all.filter(b=>b.status==='CANCELLED').length],['Top movie',top?.[1]?top[0]:'No sales yet']].map(([l,v])=><div className="panel stat" key={l}><small>{l}</small><h2>{v}</h2></div>)}</div>
    <label>Rotate charts <input type="range" min={-45} max={45} value={turn} onChange={e=>setTurn(Number(e.target.value))}/></label>
    <Bars title="Tickets by movie, all theaters" data={perMovie(sold)}/>
    {db.theaters.map((t:any)=>{ const l=sold.filter(x=>x.theater===t.id); return <Bars key={t.id} title={`${t.name}, ${t.city}: ${sum(l)} tickets`} data={perMovie(l)}/>})}
  </div>;
}
