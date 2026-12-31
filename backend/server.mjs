import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import { Limrun } from '@limrun/api';

if (!process.env.LIM_API_KEY) throw new Error('Set LIM_API_KEY in the backend environment.');
if (!process.env.ACCESS_TOKEN) throw new Error('Set ACCESS_TOKEN in the backend environment.');
const lim = new Limrun();
// Build the player once at startup, without any URL or token inside it.
process.env.PLAYER_RUNTIME_CONFIG='1';
await import('../build.mjs');
const playerHtml=fs.readFileSync(new URL('../client-built.html',import.meta.url),'utf8');
const app = express();
app.use(cors({origin: '*', methods: ['GET','POST','OPTIONS'], allowedHeaders: ['Content-Type','Authorization']}));
app.use(express.json({limit:'8kb'}));
app.use((req,res,next)=>{
  if((req.path==='/health' || req.path==='/player') && req.method==='GET') return next();
  if(req.get('authorization') !== `Bearer ${process.env.ACCESS_TOKEN}`) return res.status(401).json({error:'Unauthorized.'});
  next();
});
app.get('/health', (_req,res)=>res.json({ok:true,provider:'limrun',platform:'android'}));
app.get('/player', (_req,res)=>res.set('Cache-Control','no-cache').type('html').send(playerHtml));
app.post('/sessions/start', async (_req,res)=>{
  try {
    const instance = await lim.androidInstances.create({
      wait:true,
      reuseIfExists:true,
      metadata:{displayName:'Cloud Android with F-Droid and Aurora',labels:{app:'cloud-android-data-page',session:'persistent-aurora'}},
      spec:{model:'phone',inactivityTimeout:'24h',hardTimeout:'0',initialAssets:[
        {kind:'App',source:'URL',url:'https://f-droid.org/repo/org.fdroid.fdroid_2000053.apk'},
        {kind:'App',source:'URL',url:'https://f-droid.org/repo/com.aurora.store_76.apk'}
      ]}
    });
    const id=instance.metadata.id;
    const endpointWebSocketUrl=instance.status.endpointWebSocketUrl;
    const token=instance.status.streamToken || instance.status.token;
    if(!endpointWebSocketUrl || !token) { await lim.androidInstances.delete(id); throw new Error('Limrun did not return stream credentials.'); }
    res.json({id,endpointWebSocketUrl,token});
  } catch(e) { console.error('Limrun session start failed:',e?.message||'unknown'); res.status(502).json({error:'Could not start the Android emulator. Check the Limrun key and free trial balance.'}); }
});
app.post('/sessions/:id/stop', async (req,res)=>{
  // The browser detaches on navigation. Keep the device alive so Aurora's
  // installed apps and account session survive reloads and reconnects.
  res.json({ok:true,persistent:true});
});
const port=Number(process.env.PORT||8787);
app.listen(port,'0.0.0.0',()=>console.log(`Cloud Android backend listening on ${port}`));
