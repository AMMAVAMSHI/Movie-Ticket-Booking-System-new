export default async function api(path:string,body?:unknown,method=body?'POST':'GET'){
  const t=localStorage.getItem('token'), file=body instanceof FormData;
  const r=await fetch('/api'+path,{method,headers:{...(file?{}:{'Content-Type':'application/json'}),...(t?{Authorization:'Bearer '+t}:{})},body:file?body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.message||'Request failed. Try again.');
  return d;
}
