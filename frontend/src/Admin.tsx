import {useEffect,useState,FormEvent} from 'react';
import api from './api';
import Analytics from './Analytics';
import {Pencil,Trash2} from 'lucide-react';
export const tabs=['Analytics','Movies','Theaters','Screens','Shows','Tickets'];
type Field=[string,string,string?,[number,string][]?];
const when=(s:string)=>s.slice(0,16).replace('T',' ');
const optional=['rating','posterUrl','trailerUrl','description'];

function Input({f:[name,label,type='text',opts],value}:{f:Field,value?:any}){
  return <label>{label}{opts?<select name={name} defaultValue={value} required>{opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
    :<input name={name} type={type} step={name==='rating'?'0.1':undefined} defaultValue={value} required={!optional.includes(name)}/>}</label>;
}

function Crud({path,items,fields,row,reload,noAdd}:{path:string,items:any[],fields:Field[],row:(x:any)=>string,reload:()=>Promise<void>,noAdd?:boolean}){
  const [edit,setEdit]=useState<any>(), [msg,setMsg]=useState(''), [n,setN]=useState(0);
  const run=async(f:()=>Promise<void>)=>{ try{ setMsg(''); await f(); await reload(); }catch(e:any){ setMsg(e.message); } };
  function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); const data=new FormData(e.currentTarget);
    run(async()=>{
      const file=data.get('file') as File|null; data.delete('file');
      const body:any=Object.fromEntries(data);
      if(file?.size){ const up=new FormData(); up.append('file',file); body.posterUrl=(await api('/admin/upload',up)).url; }
      await api(`/admin/${path}${edit?'/'+edit.id:''}`,body,edit?'PUT':'POST'); setEdit(undefined); setN(n+1); setMsg('Saved');
    });
  }
  return <>{(!noAdd||edit)&&<form className="panel" key={edit?.id??'new'+n} onSubmit={save}><h3>{edit?'Edit':'Add'} {path.slice(0,-1)}</h3>
    {fields.map(f=><Input key={f[0]} f={f} value={edit?.[f[0]]}/>)}
    {path==='movies'&&<label>Or upload a poster from your computer<input type="file" name="file" accept="image/png,image/jpeg,image/webp"/></label>}
    <button className="primary">Save</button>{edit&&<button type="button" onClick={()=>setEdit(undefined)}>Cancel</button>}</form>}
    <p role="status">{msg}</p>
    <div className="panel">{!items.length&&<p>Nothing here yet.</p>}{items.map(x=><div className="item" key={x.id}><span>{row(x)}</span>
      <button onClick={()=>{setEdit(x);scrollTo(0,0)}}><Pencil size={16}/>Edit</button>
      <button onClick={()=>confirm('Delete this record?')&&run(()=>api(`/admin/${path}/${x.id}`,undefined,'DELETE'))}><Trash2 size={16}/>Delete</button></div>)}</div></>;
}

function Multi({label,type,values,set}:{label:string,type:string,values:string[],set:(v:string[])=>void}){
  const [v,setV]=useState('');
  return <label>{label}<input type={type} value={v} onChange={e=>setV(e.target.value)}/>
    <button type="button" disabled={!v} onClick={()=>set([...new Set([...values,v])].sort())}>Add {type}</button>
    {values.map(x=><button type="button" key={x} className="on" aria-label={'Remove '+x} onClick={()=>set(values.filter(y=>y!==x))}>{x} ×</button>)}</label>;
}

function SeatEditor({screens,name,reload}:{screens:any[],name:(id:number)=>string,reload:()=>Promise<void>}){
  const [id,setId]=useState(0), [off,setOff]=useState<string[]>([]), [msg,setMsg]=useState('');
  const s=screens.find(x=>x.id===id);
  const choose=(v:number)=>{ setId(v); setMsg(''); setOff(screens.find(x=>x.id===v)?.blocked?.split(',').filter(Boolean)||[]); };
  return <div className="panel map"><h3>Seat layout</h3>
    <label>Screen<select value={id} onChange={e=>choose(Number(e.target.value))}><option value={0}>Choose a screen</option>{screens.map(x=><option key={x.id} value={x.id}>{name(x.id)}</option>)}</select></label>
    {s&&<><p>Click a seat to remove it or add it back. Use removed seats to make aisles.</p>
      {Array.from({length:s.rowCount},(_,r)=>String.fromCharCode(65+r)).map(L=><div className="row" key={L}><span>{L}</span>{Array.from({length:s.colCount},(_,c)=>{ const seat=L+(c+1), gone=off.includes(seat);
        return <button key={seat} className={'seat'+(gone?'':' on')} aria-label={seat} aria-pressed={!gone} onClick={()=>setOff(gone?off.filter(x=>x!==seat):[...off,seat])}>{c+1}</button>})}</div>)}
      <button className="primary" onClick={()=>api('/admin/screens/'+id,{...s,blocked:off.join(',')},'PUT').then(reload).then(()=>setMsg('Saved')).catch(e=>setMsg(e.message))}>Save layout</button><p role="status">{msg}</p></>}
  </div>;
}

export default function Admin({tab,db,reload}:{tab:string,db:any,reload:()=>Promise<void>}){
  const [screens,setScreens]=useState<number[]>([]), [dates,setDates]=useState<string[]>([]), [times,setTimes]=useState<string[]>([]);
  const [msg,setMsg]=useState(''), [filter,setFilter]=useState(''), [bookings,setBookings]=useState<any[]>([]), [q,setQ]=useState('');
  const loadTickets=()=>api('/bookings').then(setBookings).catch(e=>setMsg(e.message));
  useEffect(()=>{ if(tab==='Tickets') loadTickets(); },[tab]);
  const find=(list:any[],id:number)=>list.find(x=>x.id===id);
  const screenName=(id:number)=>{ const s=find(db.screens,id); return `${find(db.theaters,s?.theaterId)?.name}, ${s?.name}`; };
  const movieOpts:[number,string][]=db.movies.map((m:any)=>[m.id,m.title]);
  const prices:Field[]=[['format','Format (2D, 3D, IMAX)'],['silver','Silver ₹','number'],['gold','Gold ₹','number'],['premium','Premium ₹','number']];

  async function schedule(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    try{
      const r=await api('/admin/shows/bulk',{...Object.fromEntries(new FormData(e.currentTarget)),screenIds:screens,dates,times});
      setMsg(`Created ${r.created} shows.`+(r.skipped.length?' Skipped: '+r.skipped.join('; '):'')); await reload();
    }catch(x:any){ setMsg(x.message); }
  }

  return <><h1>{tab}</h1>
    {tab==='Analytics'&&<Analytics db={db}/>}
    {tab==='Movies'&&<Crud path="movies" items={db.movies} reload={reload} row={m=>`${m.title} (${m.language}, ${m.duration} min)`}
      fields={[['title','Title'],['language','Language'],['genre','Genre'],['certificate','Certificate'],['duration','Minutes','number'],['posterUrl','Poster image URL'],['trailerUrl','YouTube teaser link or iframe code'],['description','Synopsis'],['rating','CineBook rating (0 to 5)','number']]}/>}
    {tab==='Theaters'&&<Crud path="theaters" items={db.theaters} reload={reload} row={t=>`${t.name}, ${t.address}, ${t.city}`} fields={[['name','Name'],['city','City'],['address','Address']]}/>}
    {tab==='Screens'&&<Crud path="screens" items={db.screens} reload={reload} row={s=>`${screenName(s.id)} (${s.rowCount} × ${s.colCount} seats)`}
      fields={[['theaterId','Theater','',db.theaters.map((t:any)=>[t.id,t.name])],['name','Screen name'],['rowCount','Rows','number'],['colCount','Seats per row','number']]}/>}
    {tab==='Screens'&&<SeatEditor screens={db.screens} name={screenName} reload={reload}/>}
    {tab==='Shows'&&<><form className="panel" onSubmit={schedule}><h3>Schedule shows</h3>
        <Input f={['movieId','Movie','',movieOpts]}/>
        <fieldset><legend>Theaters and screens</legend>{db.screens.map((s:any)=><label className="check" key={s.id}><input type="checkbox" checked={screens.includes(s.id)} onChange={e=>setScreens(e.target.checked?[...screens,s.id]:screens.filter(i=>i!==s.id))}/>{screenName(s.id)}</label>)}
          <small>A theater appears here once it has a screen.</small></fieldset>
        <Multi label="Dates" type="date" values={dates} set={setDates}/><Multi label="Show times" type="time" values={times} set={setTimes}/>
        {prices.map(f=><Input key={f[0]} f={f}/>)}
        <button className="primary">Create {screens.length*dates.length*times.length} shows</button><p role="status">{msg}</p></form>
      <div className="panel"><label>Show list for<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All movies</option>{movieOpts.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
      <Crud noAdd path="shows" reload={reload} items={db.shows.filter((s:any)=>!filter||s.movieId===Number(filter)).sort((a:any,b:any)=>a.startsAt.localeCompare(b.startsAt))}
        row={s=>`${find(db.movies,s.movieId)?.title}, ${screenName(s.screenId)}, ${when(s.startsAt)}, ₹${s.silver}/${s.gold}/${s.premium}`}
        fields={[['movieId','Movie','',movieOpts],['screenId','Screen','',db.screens.map((s:any)=>[s.id,screenName(s.id)])],['startsAt','Starts','datetime-local'],...prices]}/></>}
    {tab==='Tickets'&&<div className="panel"><input placeholder="Search booking ID or email" value={q} onChange={e=>setQ(e.target.value)}/><p role="status">{msg}</p>
      {bookings.filter(b=>`${b.code} ${b.email}`.toLowerCase().includes(q.toLowerCase())).map(b=>{ const s=find(db.shows,b.showId); return <div className="item" key={b.code}>
        <span>{b.code}, {b.email}, {find(db.movies,s?.movieId)?.title}, {s&&when(s.startsAt)}, seats {b.seats}, ₹{b.total}, {b.status}</span>
        {b.status==='CONFIRMED'&&<button onClick={()=>confirm('Cancel this ticket?')&&api(`/bookings/${b.code}/cancel`,{}).then(loadTickets).catch(e=>setMsg(e.message))}>Cancel ticket</button>}</div>})}</div>}
  </>;
}
