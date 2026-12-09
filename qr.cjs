const fs=require('fs'),path=require('path');
const QRCode=require('./vendor/QRCode'),levels=require('./vendor/QRCode/QRErrorCorrectLevel');
function createQR(value){let q=new QRCode(-1,levels.M);q.addData(value);q.make();let n=q.getModuleCount(),d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" width="640" height="640" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
module.exports={createQR};
if(require.main===module){let v=process.argv[2]||'otrodnyh://gift/demo-2026',file=process.argv[3]||'QR.svg';fs.writeFileSync(file,createQR(v));console.log(file)}
