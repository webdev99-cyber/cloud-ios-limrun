import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {gzipSync} from 'node:zlib';
const root=path.dirname(new URL(import.meta.url).pathname);
const require=createRequire(import.meta.url);
const uiRoot=path.dirname(require.resolve('@limrun/ui/package.json'));
const remoteControlCss=fs.readFileSync(path.join(uiRoot,'dist/index.css'),'utf8');
const api=process.env.PUBLIC_BACKEND_URL||'http://127.0.0.1:8787';
const result=await build({entryPoints:[path.join(root,'frontend/player.jsx')],bundle:true,format:'iife',platform:'browser',target:['chrome110','safari16'],write:false,minify:true,define:process.env.PLAYER_RUNTIME_CONFIG?{}:{'window.CLOUD_IOS_API':JSON.stringify(api),'window.CLOUD_IOS_AUTH':JSON.stringify(process.env.CLIENT_ACCESS_TOKEN||'')},loader:{'.css':'text'}});
let html=fs.readFileSync(path.join(root,'client.html'),'utf8');
const inlineBundle=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
html=html.replace('<!-- PLAYER_BUNDLE -->',()=>`<script>${inlineBundle}</script>`);
html=html.replace('<!-- REMOTE_CONTROL_CSS -->',()=>`<style>${remoteControlCss}</style>`);
const dist=path.join(root,'dist');fs.mkdirSync(dist,{recursive:true});
fs.writeFileSync(path.join(root,'client-built.html'),html);
const compressed=gzipSync(Buffer.from(html),{level:9}).toString('base64');
const bootstrap=`<!doctype html><meta charset="utf-8"><script>(async()=>{try{const bytes=Uint8Array.from(atob(${JSON.stringify(compressed)}),c=>c.charCodeAt(0));const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));const html=await new Response(stream).text();document.open();document.write(html);document.close()}catch{document.body.textContent='This page could not start the Android phone. Please refresh in Chrome.'}})()</script>`;
// Keep the single-line data URL under Chrome's roughly 512 KB omnibox input
// limit. The gzip payload is already base64; percent-encoding only the outer
// HTML wrapper avoids expanding that payload by another third.
fs.writeFileSync(path.join(dist,'ios-emulator.txt'),'data:text/html;charset=utf-8,'+encodeURIComponent(bootstrap)+'\n');
console.log('Built dist/ios-emulator.txt. Copy its full single line into Chrome.');
