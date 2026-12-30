import express from 'express';
import cors from 'cors';
import { Limrun } from '@limrun/api';

if (!process.env.LIM_API_KEY) throw new Error('Set LIM_API_KEY in the backend environment.');
if (!process.env.ACCESS_TOKEN) throw new Error('Set ACCESS_TOKEN in the backend environment.');
const lim = new Limrun();
const app = express();
app.use(cors({origin: '*', methods: ['GET','POST','OPTIONS'], allowedHeaders: ['Content-Type','Authorization']}));
app.use(express.json({limit:'8kb'}));
app.use((req,res,next)=>{
  if(req.path==='/health' && req.method==='GET') return next();
  if(req.get('authorization') !== `Bearer ${process.env.ACCESS_TOKEN}`) return res.status(401).json({error:'Unauthorized.'});
  next();
});
const sessions = new Map();
app.get('/health', (_req,res)=>res.json({ok:true,provider:'limrun',platform:'android'}));
app.post('/sessions/start', async (_req,res)=>{
  try {
    const instance = await lim.androidInstances.create({
      wait:true,
      reuseIfExists:false,
      metadata:{displayName:'Cloud Android with F-Droid and Aurora',labels:{app:'cloud-android-data-page',session:crypto.randomUUID()}},
      spec:{model:'phone',inactivityTimeout:'30m',hardTimeout:'2h',initialAssets:[
        {kind:'App',source:'URL',url:'https://f-droid.org/repo/org.fdroid.fdroid_2000053.apk'},
        {kind:'App',source:'URL',url:'https://f-droid.org/repo/com.aurora.store_76.apk'}
      ]}
    });
    const id=instance.metadata.id;
    const endpointWebSocketUrl=instance.status.endpointWebSocketUrl;
    const token=instance.status.streamToken || instance.status.token;
    if(!endpointWebSocketUrl || !token) { await lim.androidInstances.delete(id); throw new Error('Limrun did not return stream credentials.'); }
    sessions.set(id, true);
    res.json({id,endpointWebSocketUrl,token});
  } catch(e) { console.error('Limrun session start failed:',e?.message||'unknown'); res.status(502).json({error:'Could not start the Android emulator. Check the Limrun key and free trial balance.'}); }
});
app.post('/sessions/:id/stop', async (req,res)=>{
  const id=req.params.id;
  if(!sessions.has(id)) return res.status(404).json({error:'Session not found on this server.'});
  try { await lim.androidInstances.delete(id); sessions.delete(id); res.json({ok:true}); }
  catch { res.status(502).json({error:'Could not stop the emulator.'}); }
});
const port=Number(process.env.PORT||8787);
app.listen(port,'0.0.0.0',()=>console.log(`Cloud Android backend listening on ${port}`));
