import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{RemoteControl}from'@limrun/ui/lite';
const API=window.CLOUD_IOS_API;
const AUTH=window.CLOUD_IOS_AUTH;
function Player(){const [session,setSession]=useState(null),[status,setStatus]=useState('Waking the free server…'),[error,setError]=useState(false),[muted,setMuted]=useState(true);
useEffect(()=>{let active=true;let startedId=null;const headers={Authorization:'Bearer '+AUTH};async function boot(){const deadline=Date.now()+120000;try{while(active&&Date.now()<deadline){try{const r=await fetch(API+'/health',{signal:AbortSignal.timeout(20000),cache:'no-store'});if(r.ok)break}catch{}if(Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,2500))}if(!active)return;if(Date.now()>=deadline)throw Error('wake timeout');setStatus('Connecting to Android…');const r=await fetch(API+'/sessions/start',{method:'POST',headers,signal:AbortSignal.timeout(90000)});const d=await r.json();if(!r.ok||!d.id||!d.endpointWebSocketUrl||!d.token)throw Error('session start failed');startedId=d.id;if(!active){fetch(API+'/sessions/'+encodeURIComponent(d.id)+'/stop',{method:'POST',headers,keepalive:true}).catch(()=>{});return}setSession(d)}catch{if(active)setError(true)}}boot();return()=>{active=false;if(startedId)fetch(API+'/sessions/'+encodeURIComponent(startedId)+'/stop',{method:'POST',headers,keepalive:true}).catch(()=>{})}},[]);
if(error)return <div className="loading"><div className="message">This site can’t connect to the Android phone right now. Please refresh in a minute.</div></div>;
if(!session)return <div className="loading"><div className="spinner" aria-hidden="true"/><div className="message">{status}</div></div>;
// Browsers only allow sound after a touch or click, so the first one turns it on.
const unmute=()=>setMuted(false);
return <div className="phone" onPointerUpCapture={unmute} onTouchEndCapture={unmute} onKeyDownCapture={unmute}><RemoteControl url={session.endpointWebSocketUrl} token={session.token} sessionId={session.id} showFrame speakerMuted={muted} /></div>}
createRoot(document.getElementById('player')).render(<Player/>);
