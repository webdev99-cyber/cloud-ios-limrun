import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{RemoteControl}from'@limrun/ui/lite';
const API=window.CLOUD_IOS_API;
const AUTH=window.CLOUD_IOS_AUTH;
function Player(){const [session,setSession]=useState(null),[error,setError]=useState(false);
useEffect(()=>{let active=true;let startedId=null;const headers={Authorization:'Bearer '+AUTH};async function boot(){try{const r=await fetch(API+'/sessions/start',{method:'POST',headers});const d=await r.json();if(!r.ok)throw Error();startedId=d.id;if(!active){fetch(API+'/sessions/'+encodeURIComponent(d.id)+'/stop',{method:'POST',headers,keepalive:true}).catch(()=>{});return}setSession(d)}catch{if(active)setError(true)}}boot();return()=>{active=false;if(startedId)fetch(API+'/sessions/'+encodeURIComponent(startedId)+'/stop',{method:'POST',headers,keepalive:true}).catch(()=>{})}},[]);
if(error)return <div className="loading"><div className="message">Couldn't load iPhone. Refresh to try again.</div></div>;
if(!session)return <div className="loading"><div className="spinner" aria-hidden="true"/><div className="message">Loading iPhone…</div></div>;
return <div className="phone"><RemoteControl url={session.endpointWebSocketUrl} token={session.token} sessionId={session.id} showFrame speakerMuted /></div>}
createRoot(document.getElementById('player')).render(<Player/>);
