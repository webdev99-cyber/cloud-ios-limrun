import fs from 'node:fs';
const api=process.env.PUBLIC_BACKEND_URL, token=process.env.CLIENT_ACCESS_TOKEN;
if(!api||!token) throw new Error('Set PUBLIC_BACKEND_URL and CLIENT_ACCESS_TOKEN.');
const page=`<meta charset=utf-8><meta name=viewport content="width=device-width"><body style="background:#000;color:#fff">Loading…<script>CLOUD_IOS_API=${JSON.stringify(api)};CLOUD_IOS_AUTH=${JSON.stringify(token)};(async()=>{for(let i=0;i<40;i++){try{const r=await fetch(CLOUD_IOS_API+'/player'),h=await r.text();if(r.ok&&h.includes('id="player"')){document.open();document.write(h);document.close();return}}catch{}await new Promise(f=>setTimeout(f,3000))}document.body.textContent='Your phone is not reachable. Please refresh.'})()</script>`;
const url='data:text/html,'+page.replace(/[%# \n]/g,c=>encodeURIComponent(c));
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/short-url.txt',url+'\n');
console.log(url.length+' characters');
