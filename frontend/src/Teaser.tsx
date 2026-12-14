export const ytId=(s?:string)=>s?.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
export default function Teaser({url,title}:{url?:string,title:string}){
  const id=ytId(url);
  if(!id) return null;
  // No allow-popups in the sandbox, so clicks in the player can't leave the site.
  return <iframe key={id} className="teaser" title={title+' teaser'} src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${id}&rel=0`}
    allow="autoplay; encrypted-media; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation"/>;
}
