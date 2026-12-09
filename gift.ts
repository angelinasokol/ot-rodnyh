export type GiftPage={year:string;title:string;author:string;text:string;photo:string;photos:string[];video:string;audio:string;secret:string;artifact:number};
export type AlbumConfig={title:string;recipient:string;dedication:string;sender:string;pages:GiftPage[];final:{title:string;text:string;photo:string;video:string;audio:string}};
export type GiftPackage={schema:1;kind:'year2026';id:string;config:AlbumConfig};
export const DEMO_ID='demo-2026';
export const MAX_PACKAGE=96*1024*1024;
const ID=/^[a-zA-Z0-9_-]{8,80}$/;
export function parseGiftQR(raw:string):string|null {
 const input=raw.trim();
 if(input===DEMO_ID)return DEMO_ID;
 if(ID.test(input))return input;
 const m=input.match(/^otrodnyh:\/\/gift\/([a-zA-Z0-9_-]{8,80})\/?$/i);
 return m?m[1]:null;
}
const short=(v:unknown,size:number):string=>typeof v==='string'?v.slice(0,size):'';
function object(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Неверный формат подарка.');return v as Record<string,unknown>}
function media(v:unknown,kind:'image'|'video'|'audio'):string{
 if(v==null||v==='')return '';
 if(typeof v!=='string'||v.length>MAX_PACKAGE)throw Error('Некорректный медиафайл.');
 const formats={image:'(?:jpeg|png|webp|gif)',video:'(?:mp4|webm|quicktime)',audio:'(?:mpeg|mp4|wav|x-wav|ogg|webm)'};
 const prefix=new RegExp('^data:'+kind+'/'+formats[kind]+';base64,');
 if(!prefix.test(v)||!/^[-A-Za-z0-9+/=\r\n]+$/.test(v.slice(v.indexOf(',')+1)))throw Error('Медиа в подарке должно быть встроено в безопасном формате.');
 return v;
}
export function validateGift(raw:unknown,expectedId:string):GiftPackage{
 const root=object(raw);
 if(root.schema!==1||root.kind!=='year2026'||root.id!==expectedId||!ID.test(expectedId))throw Error('Не удалось распознать этот подарок.');
 const c=object(root.config),pages=c.pages;
 if(!Array.isArray(pages)||pages.length!==8)throw Error('Подарок должен содержать восемь моментов года.');
 const normalized=pages.map((rawPage,i)=>{const p=object(rawPage);const photos=Array.isArray(p.photos)?p.photos:[];if(photos.length>5)throw Error('Слишком много фотографий на странице.');return {year:short(p.year,40),title:short(p.title,90)||'Воспоминание '+(i+1),author:short(p.author,50),text:short(p.text,700),photo:media(p.photo,'image'),photos:photos.map(x=>media(x,'image')).filter(Boolean),video:media(p.video,'video'),audio:media(p.audio,'audio'),secret:short(p.secret,240),artifact:p.artifact===3?3:1}});
 const f=object(c.final);
 return {schema:1,kind:'year2026',id:expectedId,config:{title:short(c.title,65)||'Наш 2026',recipient:short(c.recipient,100),dedication:short(c.dedication,220),sender:short(c.sender,100),pages:normalized,final:{title:short(f.title,80)||'Здравствуй, 2027!',text:short(f.text,900),photo:media(f.photo,'image'),video:media(f.video,'video'),audio:media(f.audio,'audio')}}}
}
export function makeAlbumHtml(template:string,config:AlbumConfig):string {
 const marker=/<script id="album-data">[\s\S]*?<\/script>/;
 if(!marker.test(template))throw Error('Шаблон подарка не найден.');
 const escaped=JSON.stringify(config).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 return template.replace(marker,()=>'<script id="album-data">window.ALBUM='+escaped+';</script>');
}
export function giftUrl(base:string,id:string):string{
 if(!ID.test(id))throw Error('Неверный код подарка.');
 if(!base)throw Error('Сервер персональных подарков ещё не подключён. Попробуйте демо.');
 let url:URL;try{url=new URL(base)}catch{throw Error('Неверный адрес сервера подарков.')}
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Сервер подарков должен использовать защищённый HTTPS.');
 url.pathname=url.pathname.replace(/\/+$/,'')+'/'+encodeURIComponent(id)+'.json';return url.toString();
}
