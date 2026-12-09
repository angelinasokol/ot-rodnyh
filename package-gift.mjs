import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import qr from './qr.cjs';
import {validateGift} from '../src/gift.ts';
const source=process.argv[2],output=process.argv[3]||'gift-output';
if(!source){console.error('Usage: node scripts/package-gift.mjs <personalized-album.html> [output-directory]');process.exit(1)}
const html=fs.readFileSync(source,'utf8'),match=html.match(/<script id="album-data">([\s\S]*?)<\/script>/);if(!match)throw Error('Файл не является альбомом «Наш 2026».');
const code=match[1].trim(),prefix='window.ALBUM=';
let config;
if(code.startsWith(prefix)){config=JSON.parse(code.slice(prefix.length).replace(/;\s*$/,''))}else{throw Error('Сначала сохраните персональный альбом через мастерскую.')}
const id=crypto.randomBytes(16).toString('hex'),gift=validateGift({schema:1,kind:'year2026',id,config},id);fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,id+'.json'),JSON.stringify(gift));fs.writeFileSync(path.join(output,'QR.txt'),'otrodnyh://gift/'+id+'\n');fs.writeFileSync(path.join(output,'QR.svg'),qr.createQR('otrodnyh://gift/'+id));console.log('ID: '+id+'\nQR: otrodnyh://gift/'+id+'\nПодготовлен файл '+path.join(output,id+'.json')+'. Разместите его в настроенном хранилище по HTTPS.');

