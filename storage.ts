import {Asset} from 'expo-asset';
import {File,Paths} from 'expo-file-system';
import {DEMO_ID,MAX_PACKAGE,makeAlbumHtml,validateGift,giftUrl,parseGiftQR} from './gift';
export type CurrentGift={id:string;title:string;uri:string};
const assetRef=require('../assets/year2026.html');
const storage=new File(Paths.document,'otrodnyh-current.json');
const fileFor=(id:string)=>new File(Paths.document,'otrodnyh-'+id+'.html');
async function template(){let a=Asset.fromModule(assetRef);await a.downloadAsync();if(!a.localUri)throw Error('Не удалось открыть встроенный альбом.');return new File(a.localUri).text()}
export async function getCurrent():Promise<CurrentGift|null>{
 try{if(!storage.exists)return null;const raw=JSON.parse(await storage.text());if(typeof raw.id!=='string'||typeof raw.title!=='string'||parseGiftQR(raw.id)!==raw.id)return null;const file=fileFor(raw.id);if(!file.exists)return null;return{id:raw.id,title:raw.title,uri:file.uri}}catch{return null}
}
export async function downloadGift(id:string,progress:(s:string)=>void):Promise<CurrentGift>{
 if(parseGiftQR(id)!==id)throw Error('Неверный код подарка.');
 const previous=await getCurrent();
 progress('Открываю альбом…');const base=await template();let html=base,title='Наш 2026';
 if(id!==DEMO_ID){const url=giftUrl(process.env.EXPO_PUBLIC_GIFT_API||'',id);progress('Загружаю ваш подарок…');const res=await fetch(url,{headers:{Accept:'application/json'},redirect:'error'});if(!res.ok)throw Error(res.status===404?'Подарок не найден. Проверьте QR-код.':'Не удалось загрузить подарок.');const size=Number(res.headers.get('content-length')||0);if(size>MAX_PACKAGE)throw Error('Подарок слишком большой.');const data=await res.text();if(data.length>MAX_PACKAGE)throw Error('Подарок слишком большой.');const pkg=validateGift(JSON.parse(data),id);html=makeAlbumHtml(base,pkg.config);title=pkg.config.title}
 progress('Сохраняю на устройстве…');
 const destination=fileFor(id),tmp=new File(Paths.document,'otrodnyh-pending.html');
 if(tmp.exists)tmp.delete();tmp.create({overwrite:true});await tmp.write(html);
 if(destination.exists)destination.delete();await tmp.move(destination);
 storage.create({overwrite:true});await storage.write(JSON.stringify({id,title}));
 if(previous&&previous.id!==id){try{let old=fileFor(previous.id);if(old.exists)old.delete()}catch{}}
 return{id,title,uri:destination.uri};
}
