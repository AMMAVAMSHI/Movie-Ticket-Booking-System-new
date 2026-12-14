import {useEffect,useState,FormEvent} from 'react';
import {Star} from 'lucide-react';
import api from './api';

export default function Reviews({movieId,role,login}:{movieId:number,role:string|null,login:()=>void}){
  const [list,setList]=useState<any[]>([]), [msg,setMsg]=useState('');
  const load=()=>api(`/movies/${movieId}/reviews`).then(setList).catch(e=>setMsg(e.message));
  useEffect(()=>{load()},[movieId]);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); const f=e.currentTarget;
    try{ await api(`/movies/${movieId}/reviews`,Object.fromEntries(new FormData(f))); f.reset(); setMsg('Review posted'); load(); }catch(x:any){ setMsg(x.message); }
  }
  const avg=list.reduce((a,r)=>a+r.stars,0)/(list.length||1);
  return <section className="reviews"><h2>Reviews</h2>
    <p>{list.length?<><Star size={18}/> {avg.toFixed(1)} of 5 from {list.length} reviews</>:'No reviews yet.'}</p>
    {!role&&<button onClick={login}>Log in to write a review</button>}
    {role==='CUSTOMER'&&<form className="panel" onSubmit={submit}>
      <label>Your rating<select name="stars" defaultValue="5">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} of 5</option>)}</select></label>
      <label>Your review<textarea name="comment" maxLength={500} rows={3} required/></label><button className="primary">Post review</button></form>}
    <p role="status">{msg}</p>
    {list.map(r=><div className="item" key={r.id}><b>{r.name}</b><b><Star size={14}/> {r.stars}</b><span>{r.comment}</span>
      {role==='ADMIN'&&<button onClick={()=>api('/reviews/'+r.id,undefined,'DELETE').then(load).catch(e=>setMsg(e.message))}>Remove</button>}</div>)}
  </section>;
}
