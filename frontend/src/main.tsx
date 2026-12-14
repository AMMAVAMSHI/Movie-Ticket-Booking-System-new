import {useEffect,useState,FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {QRCodeSVG} from 'qrcode.react';
import './styles.css';
import Reviews from './Reviews';
import {Star,Search} from 'lucide-react';
import {Flame,Monitor,Sun,Moon,Film,Building2,Armchair,CalendarDays,Ticket,BarChart3} from 'lucide-react';
const tabIcons:any={Analytics:BarChart3,Movies:Film,Theaters:Building2,Screens:Armchair,Shows:CalendarDays,Tickets:Ticket};
import {useTilt,Carousel} from './Three';
import api from './api';
import Admin,{tabs} from './Admin';
import Teaser,{ytId} from './Teaser';

const time=(s:string)=>new Date(s).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
const date=(s:string)=>new Date(s).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
function Poster({m}:{m:any}){ return <div className="poster">{m.title}{m.posterUrl&&<img key={m.posterUrl} src={m.posterUrl} alt="" onError={e=>e.currentTarget.style.display='none'}/>}</div>; }

const icons={system:Monitor,light:Sun,dark:Moon};
const Logo=()=><svg width="30" height="32" viewBox="0 0 30 32" aria-hidden="true"><circle cx="15" cy="13" r="10" fill="none" stroke="var(--blue)" strokeWidth="5"/><path d="M5 30h20" stroke="#14b8a6" strokeWidth="3"/></svg>;

function Auth({signup,onSubmit,onSwitch}:{signup:boolean,onSubmit:(v:any)=>Promise<void>,onSwitch:()=>void}){
  const [show,setShow]=useState(false), [msg,setMsg]=useState(''), [busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); setMsg(''); setBusy(true);
    try{ await onSubmit(Object.fromEntries(new FormData(e.currentTarget))); }catch(x:any){ setMsg(x.message); setBusy(false); }
  }
  return <div className="auth">
    <div><h1>{signup?'Lights down.':'Welcome back.'}<span>{signup?'Your seat is waiting.':'Pick up where you left off.'}</span></h1>
      <p>Sign in to book seats, see your tickets or cancel a booking.</p>
      <ul><li>Seats held for 5 minutes while you pay</li><li>QR ticket as soon as you book</li><li>Passwords are stored as one-way hashes</li></ul></div>
    <form className="panel" onSubmit={submit}><h2>{signup?'Create account':'Sign in'}</h2>
      <p>{signup?'Already registered?':'New to CineBook?'} <button type="button" className="link" onClick={onSwitch}>{signup?'Sign in':'Create an account'}</button></p>
      <label>Email<input name="email" type="email" placeholder="john@example.com" autoComplete="email" required/></label>
      <label>Password<span className="pw"><input name="password" type={show?'text':'password'} placeholder={signup?'8 or more characters':'Your password'} minLength={signup?8:undefined} autoComplete={signup?'new-password':'current-password'} required/>
        <button type="button" className="link" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></span></label>
      <button className="primary wide" disabled={busy}>{signup?'Create account':'Sign in'}</button>
      {msg&&<p className="error" role="alert">{msg}</p>}</form></div>;
}

function App(){
  useTilt(); const [flat,setFlat]=useState(false);
  const [lang,setLang]=useState(''), [saved,setSaved]=useState<number[]>(JSON.parse(localStorage.getItem('saved')||'[]'));
  const toggle=(id:number)=>{ const n=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]; setSaved(n); localStorage.setItem('saved',JSON.stringify(n)); };
  const [page,setPage]=useState(localStorage.getItem('role')==='ADMIN'?'admin':'home'), [tab,setTab]=useState('Analytics'), [hero,setHero]=useState<number>(), [db,setDb]=useState<any>({movies:[],theaters:[],screens:[],shows:[]});
  const [movie,setMovie]=useState<any>(), [show,setShow]=useState<any>(), [day,setDay]=useState('');
  const [taken,setTaken]=useState<string[]>([]), [picked,setPicked]=useState<string[]>([]), [quote,setQuote]=useState<any>();
  const [coupon,setCoupon]=useState(''), [method,setMethod]=useState('UPI'), [list,setList]=useState<any[]>([]);
  const [role,setRole]=useState(localStorage.getItem('role')), [error,setError]=useState(''), [q,setQ]=useState(''), [city,setCity]=useState('');
  const [theme,setTheme]=useState(localStorage.getItem('theme')||'system');

  useEffect(()=>{ document.documentElement.dataset.theme=theme; localStorage.setItem('theme',theme); },[theme]);
  const load=()=>api('/catalog').then(setDb).catch(e=>setError(e.message));
  useEffect(()=>{load()},[]);
  useEffect(()=>{ window.scrollTo(0,0) },[page,tab,movie?.id]);
  const has=(...v:any[])=>v.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const halls=q.trim()?db.theaters.filter((t:any)=>has(t.name,t.address,t.city)):[];
  const playing=(t:any)=>db.movies.filter((m:any)=>db.shows.some((s:any)=>s.movieId===m.id&&new Date(s.startsAt)>new Date()&&db.screens.find((x:any)=>x.id===s.screenId)?.theaterId===t.id));
  const found=(m:any)=>has(m.title,m.genre,m.language)||halls.some((t:any)=>playing(t).includes(m));
  const search=(v:string)=>{ setQ(v); if(page!=='home') setPage('home'); };
  const go=(p:string)=>{setError('');setPage(p)};
  const run=async(f:()=>Promise<void>)=>{ try{setError('');await f()}catch(e:any){setError(e.message)} };
  const screenOf=(s:any)=>db.screens.find((x:any)=>x.id===s.screenId);
  const theaterOf=(s:any)=>db.theaters.find((x:any)=>x.id===screenOf(s)?.theaterId);
  const movieOf=(s:any)=>db.movies.find((x:any)=>x.id===s?.movieId);
  const future=db.shows.filter((s:any)=>new Date(s.startsAt)>new Date()).sort((a:any,b:any)=>a.startsAt.localeCompare(b.startsAt));
  const mine=future.filter((s:any)=>s.movieId===movie?.id&&(!city||theaterOf(s)?.city===city));
  const days:string[]=[...new Set<string>(mine.map((s:any)=>s.startsAt.slice(0,10)))];
  const d=days.includes(day)?day:days[0];

  const openSeats=(s:any)=>run(async()=>{ if(!role) return go('login'); setShow(s); setPicked([]); setTaken(await api(`/shows/${s.id}/seats`)); go('seats'); });
  const history=()=>run(async()=>{ setList(await api('/bookings')); go('bookings'); });
  const auth=(path:string)=>async(v:any)=>{ const r=await api('/auth/'+path,v); localStorage.setItem('token',r.token); localStorage.setItem('role',r.role); setRole(r.role); go(r.role==='ADMIN'?'admin':'home'); };
  const add=(p:string)=>async(v:any)=>{ await api('/admin/'+p,v); await load(); };

  const sc=show&&screenOf(show);
  return <>
    <header><button className="brand" onClick={()=>go('home')}><Logo/>CineBook</button>
      {role!=='ADMIN'&&<select aria-label="City" value={city} onChange={e=>setCity(e.target.value)}><option value="">All cities</option>{[...new Set<string>(db.theaters.map((t:any)=>t.city))].map(c=><option key={c}>{c}</option>)}</select>}
      {role==='ADMIN'?tabs.map(t=>{ const Icon=tabIcons[t]; return <button key={t} className={page==='admin'&&tab===t?'on':''} onClick={()=>{setTab(t);go('admin')}}><Icon size={18}/>{t}</button> })
        :<><button className={['home','movie','seats','pay'].includes(page)?'on':''} onClick={()=>{setQ('');go('home')}}>Movies</button>{role&&<button className={page==='bookings'?'on':''} onClick={history}>My tickets</button>}</>}
      {role!=='ADMIN'&&<label className="find"><Search size={18}/><input aria-label="Search movies or theaters" placeholder="Search movies or theaters" value={q} onChange={e=>search(e.target.value)}/></label>}
      <span className="grow"/>
      <span className="toggle">{Object.entries(icons).map(([k,Icon])=><button key={k} aria-label={k+' theme'} aria-pressed={theme===k} className={theme===k?'on':''} onClick={()=>setTheme(k)}><Icon size={20}/></button>)}</span>
      {role?<button onClick={()=>{localStorage.removeItem('token');localStorage.removeItem('role');setRole(null);go('home')}}>Log out</button>
        :<><button className={page==='login'?'on':''} onClick={()=>go('login')}>Log in</button><button className={'signup'+(page==='signup'?' current':'')} onClick={()=>go('signup')}>Sign up</button></>}
    </header>
    <main key={page}>
    {error&&<p className="error" role="alert">{error}</p>}

    {page==='home'&&!q&&(()=>{ const t=db.movies.filter((m:any)=>ytId(m.trailerUrl)), m=t.find((x:any)=>x.id===hero)||t[0]; return <section>
      <Carousel movies={db.movies} open={x=>{setMovie(x);go('movie')}}/>
      {m&&<>
      <Teaser url={m.trailerUrl} title={m.title}/>
      {t.length>1&&<nav className="days">{t.map((x:any)=><button key={x.id} className={x.id===m.id?'on':''} onClick={()=>setHero(x.id)}>{x.title}</button>)}</nav>}</>}</section> })()}
    {page==='home'&&<><h1>Movies {city&&'in '+city}</h1>
      {halls.map((t:any)=><section className="panel wideP" key={t.id}><h3>{t.name}</h3><small>{t.address}, {t.city}</small><nav className="days">{playing(t).map((m:any)=><button key={m.id} onClick={()=>{setMovie(m);go('movie')}}>{m.title}</button>)}{!playing(t).length&&<span>No upcoming shows.</span>}</nav></section>)}
      {q&&!db.movies.some(found)&&!halls.length&&<p>No movie or theater matches “{q}”.</p>}
      <nav className="days">{['',...new Set<string>(db.movies.map((m:any)=>m.language)),'Saved'].map(l=><button key={l} className={lang===l?'on':''} onClick={()=>setLang(l)}>{l||'All'}</button>)}</nav>
      <div className="grid">{db.movies.filter((m:any)=>(!lang||(lang==='Saved'?saved.includes(m.id):m.language===lang))&&found(m)).map((m:any)=>
        <article className="card" key={m.id}><button className="open" onClick={()=>{setMovie(m);go('movie')}}><Poster m={m}/><span className="offer">₹50 off with FIRST50</span></button>
          <div className="info"><div><b>{m.title}</b><small>{m.certificate} | {m.language}</small><small>{m.genre}</small>{saved.includes(m.id)&&<small className="hyped">You’re hyped!</small>}</div>
          <button className={saved.includes(m.id)?'on':''} aria-label={'Save '+m.title} aria-pressed={saved.includes(m.id)} onClick={()=>toggle(m.id)}><Flame size={20}/></button></div></article>)}</div></>}

    {page==='movie'&&movie&&<><div className="detail"><div><h1>{movie.title}</h1><h3>{movie.certificate} | {movie.genre}</h3><p>{movie.language}, {movie.duration} min{movie.rating!=null&&<>, <Star size={16}/> {movie.rating} of 5 CineBook rating</>}</p><p>{movie.description}</p>
        <button className="book" onClick={()=>document.getElementById('showtimes')?.scrollIntoView({behavior:'smooth'})}>Book now</button></div><Poster m={movie}/></div>
      <Teaser url={movie.trailerUrl} title={movie.title}/>
      <h2 id="showtimes">Showtimes</h2>
      <nav className="days">{days.map(x=><button key={x} className={x===d?'on':''} onClick={()=>setDay(x)}>{date(x+'T00:00')}</button>)}</nav>
      {!days.length&&<p>No upcoming shows here. Try another city.</p>}
      {db.theaters.map((t:any)=>{ const s=mine.filter((x:any)=>x.startsAt.startsWith(d)&&theaterOf(x)?.id===t.id); return s.length>0&&<section key={t.id}><h3>{t.name}</h3><small>{t.address}, {t.city}</small>
        <div className="times">{s.map((x:any)=><button key={x.id} onClick={()=>openSeats(x)}><em>₹{Math.min(x.silver,x.gold,x.premium)} onwards</em><span><b>{time(x.startsAt)}</b><small>{x.format}</small></span></button>)}</div></section>})}</>}

    {page==='movie'&&movie&&<Reviews movieId={movie.id} role={role} login={()=>go('login')}/>}

    {page==='seats'&&sc&&<><h2>{movieOf(show).title}</h2><p>{theaterOf(show).name}, {date(show.startsAt)}, {time(show.startsAt)}</p>
      <button onClick={()=>setFlat(!flat)}>{flat?'3D view':'Top view'}</button>
      <div className={'hall'+(flat?' flat':'')}><div className="plane">{Array.from({length:sc.rowCount},(_,i)=>sc.rowCount-1-i).map(r=>{ const L=String.fromCharCode(65+r), tier=Math.floor(r*3/sc.rowCount);
        return <div key={L} style={{'--z':sc.rowCount-1-r} as any}>{(r===sc.rowCount-1||Math.floor((r+1)*3/sc.rowCount)!==tier)&&<h4>{['Silver','Gold','Premium'][tier]}: ₹{[show.silver,show.gold,show.premium][tier]}</h4>}
          <div className="row"><span>{L}</span>{Array.from({length:sc.colCount},(_,c)=>{ const id=L+(c+1), x=taken.includes(id), on=picked.includes(id);
            if(sc.blocked?.split(',').includes(id)) return <i key={id} className="gap"/>;
            return <button key={id} aria-label={id} aria-pressed={on} disabled={x} className={'seat'+(on?' on':'')} onClick={()=>setPicked(on?picked.filter(p=>p!==id):[...picked,id].slice(0,10))}>{x?'×':c+1}</button>})}</div></div>})}
        <div className="screen">Screen this way</div></div></div>
      <button className="primary bar" disabled={!picked.length} onClick={()=>run(async()=>{ setQuote(await api(`/shows/${show.id}/hold`,{seats:picked,coupon})); go('pay'); })}>Continue with {picked.length} seats</button></>}

    {page==='pay'&&quote&&<div className="panel"><h2>Booking summary</h2><p><b>{movieOf(show).title}</b><br/>{theaterOf(show).name}, {theaterOf(show).address}<br/>{date(show.startsAt)}, {time(show.startsAt)}<br/>Seats {quote.seats.join(', ')}</p>
      <p>Tickets ₹{quote.subtotal}<br/>Convenience fee incl. GST ₹{quote.fee}<br/>Discount ₹{quote.discount}</p><h3>Total ₹{quote.total}</h3><small>Seats held until {time(quote.expiresAt)}</small>
      <label>Coupon<input value={coupon} onChange={e=>setCoupon(e.target.value)}/></label>
      <button onClick={()=>run(async()=>setQuote(await api(`/shows/${show.id}/hold`,{seats:picked,coupon})))}>Apply coupon</button>
      <label>Pay with (demo, no money moves)<select value={method} onChange={e=>setMethod(e.target.value)}><option>UPI</option><option>Card</option></select></label>
      <button className="primary" onClick={()=>run(async()=>{ setList([await api(`/shows/${show.id}/pay`,{method,coupon})]); go('bookings'); })}>Pay and book</button>
      <button onClick={()=>run(async()=>{ await api(`/shows/${show.id}/hold`,undefined,'DELETE'); await openSeats(show); })}>Change seats</button></div>}

    {page==='bookings'&&<><h1>Tickets</h1>{!list.length&&<p>No bookings yet. Pick a movie to start.</p>}{list.map((b:any)=>{ const s=db.shows.find((x:any)=>x.id===b.showId); return <div className="panel ticket" key={b.code}>
      <QRCodeSVG value={b.code} size={112} marginSize={2}/><div><h3>{movieOf(s)?.title}</h3><p>{s&&`${theaterOf(s)?.name}, ${date(s.startsAt)}, ${time(s.startsAt)}`}<br/>Seats {b.seats}<br/>{b.code}, ₹{b.total}, {b.status}</p>
      {b.status==='CONFIRMED'&&role!=='ADMIN'&&<button onClick={()=>run(async()=>{ await api(`/bookings/${b.code}/cancel`,{}); setList(await api('/bookings')); })}>Cancel booking</button>}</div></div>})}</>}

    {(page==='login'||page==='signup')&&<Auth key={page} signup={page==='signup'} onSubmit={auth(page==='signup'?'register':'login')} onSwitch={()=>go(page==='login'?'signup':'login')}/>}

    {page==='admin'&&role==='ADMIN'&&<Admin key={tab} tab={tab} db={db} reload={load}/>}
    </main>
    <footer><div><b>CineBook</b><p>Movie tickets, seat by seat. Payments in this demo are simulated.</p></div>
      <div><b>Explore</b><button className="link" onClick={()=>{setQ('');go('home')}}>Movies</button>{role&&role!=='ADMIN'&&<button className="link" onClick={history}>My tickets</button>}</div>
      <div><b>Theaters</b>{db.theaters.slice(0,5).map((t:any)=><button className="link" key={t.id} onClick={()=>{search(t.name);window.scrollTo(0,0)}}>{t.name}</button>)}</div></footer></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
