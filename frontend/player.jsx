import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{RemoteControl}from'@limrun/ui/lite';
const API=window.CLOUD_IOS_API;
const AUTH=window.CLOUD_IOS_AUTH;
function Player(){const [session,setSession]=useState(null),[status,setStatus]=useState('Ready'),[busy,setBusy]=useState(false);
async function start(){setBusy(true);setStatus('Starting iOS simulator…');try{const r=await fetch(API+'/sessions/start',{method:'POST',headers:{Authorization:'Bearer '+AUTH}});const d=await r.json();if(!r.ok)throw Error(d.error||'Could not start');setSession(d);setStatus('Connecting…')}catch(e){setStatus(e.message)}finally{setBusy(false)}}
async function stop(){if(!session)return;setBusy(true);setStatus('Stopping…');try{await fetch(API+'/sessions/'+encodeURIComponent(session.id)+'/stop',{method:'POST',headers:{Authorization:'Bearer '+AUTH}});setSession(null);setStatus('Stopped')}catch(e){setStatus('Could not stop the simulator.')}finally{setBusy(false)}}
useEffect(()=>()=>{if(session)fetch(API+'/sessions/'+encodeURIComponent(session.id)+'/stop',{method:'POST',headers:{Authorization:'Bearer '+AUTH},keepalive:true}).catch(()=>{})},[]);
return <><div className="viewer">{session?<RemoteControl url={session.endpointWebSocketUrl} token={session.token} sessionId={session.id} showFrame speakerMuted />:<div className="placeholder"><b>iOS simulator screen</b><span>Start a session to connect.</span></div>}</div><div className="controls"><button disabled={busy||!!session} onClick={start}>{busy&&!session?'Starting…':'Start iOS'}</button><button className="secondary" disabled={busy||!session} onClick={stop}>Stop session</button></div><div className="status" role="status" aria-live="polite">{status}</div></>}
createRoot(document.getElementById('player')).render(<Player/>);
