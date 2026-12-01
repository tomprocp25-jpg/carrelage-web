/* Petit générateur PDF autonome (A4, Helvetica, images JPEG). Aucune dépendance. */
(function(){
const WR=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const CP={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const SPECIAL={'€':556,'×':584,'²':333,'³':333,'°':400,'«':556,'»':556,'’':222,'‘':222,'“':333,'”':333,'–':556,'—':1000,'…':1000,'œ':944,'Œ':1000,'•':350};
function clean(s){return String(s??'').replace(/[   ]/g,' ').replace(/−/g,'-').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/[\r\t]/g,' ')}
function cw(ch,b){const c=ch.charCodeAt(0);const T=b?WB:WR;if(c>=32&&c<=126)return T[c-32];if(SPECIAL[ch])return SPECIAL[ch];const base=ch.normalize('NFD')[0];const bc=base.charCodeAt(0);if(bc>=32&&bc<=126)return T[bc-32];return 556}
function tw(s,size,b){s=clean(s);let w=0;for(const ch of s)w+=cw(ch,b);return w*size/1000*25.4/72}
function enc(s){s=clean(s);let o='';for(const ch of s){const c=ch.charCodeAt(0);let k=CP[ch]!=null?CP[ch]:(c<256?c:63);const x=String.fromCharCode(k);o+=(x==='\\'||x==='('||x===')')?'\\'+x:x}return o}
function jpegInfo(bin){const b=i=>bin.charCodeAt(i)&255;let i=2;while(i<bin.length){if(b(i)!==0xFF){i++;continue}const m=b(i+1);if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC)return{h:(b(i+5)<<8)+b(i+6),w:(b(i+7)<<8)+b(i+8),c:b(i+9)};i+=2+((b(i+2)<<8)+b(i+3))}return{w:1,h:1,c:3}}
class Pdf{
 constructor(){this.pages=[];this.imgs=[];this.H=297;this.k=72/25.4}
 page(){this.c=[];this.pages.push(this.c);return this}
 X(x){return(x*this.k).toFixed(2)}Y(y){return((this.H-y)*this.k).toFixed(2)}
 col(r,s){return r.map(v=>(v/255).toFixed(3)).join(' ')+(s?' RG':' rg')}
 width(s,size,bold){return tw(s,size||10,bold)}
 text(s,x,y,o={}){const size=o.size||10,b=!!o.bold;s=clean(s);const w=tw(s,size,b);let tx=x;if(o.align==='right')tx=x-w;else if(o.align==='center')tx=x-w/2;
  this.c.push(`BT /F${b?2:1} ${size} Tf ${this.col(o.color||[20,18,16])} ${this.X(tx)} ${this.Y(y)} Td (${enc(s)}) Tj ET`)}
 wrap(s,maxW,size,bold){const out=[];for(const para of clean(s).split('\n')){let line='';for(const word of para.split(' ')){const t=line?line+' '+word:word;if(tw(t,size,bold)<=maxW||!line)line=t;else{out.push(line);line=word}
   while(tw(line,size,bold)>maxW&&line.length>1){let k=line.length;while(k>1&&tw(line.slice(0,k),size,bold)>maxW)k--;out.push(line.slice(0,k));line=line.slice(k)}}out.push(line)}return out}
 line(x1,y1,x2,y2,o={}){this.c.push(`${o.w||0.3} w ${this.col(o.color||[0,0,0],1)} ${o.dash?'[2 2] 0 d':'[] 0 d'} ${this.X(x1)} ${this.Y(y1)} m ${this.X(x2)} ${this.Y(y2)} l S`)}
 rect(x,y,w,h,o={}){const r=`${this.X(x)} ${this.Y(y+h)} ${(w*this.k).toFixed(2)} ${(h*this.k).toFixed(2)} re`;if(o.fill)this.c.push(`${this.col(o.fill)} ${r} f`);if(o.stroke)this.c.push(`${o.w||0.3} w ${this.col(o.stroke,1)} ${o.dash?'[2 2] 0 d':'[] 0 d'} ${r} S`)}
 image(dataURL,x,y,w,h){if(!/^data:image\/jpe?g;base64,/.test(dataURL||''))return;const bin=atob(dataURL.split(',')[1]);let i=this.imgs.findIndex(m=>m.bin===bin);if(i<0){this.imgs.push({bin,...jpegInfo(bin)});i=this.imgs.length-1}
  const m=this.imgs[i];if(h==null)h=w*m.h/m.w;this.c.push(`q ${(w*this.k).toFixed(2)} 0 0 ${(h*this.k).toFixed(2)} ${this.X(x)} ${this.Y(y+h)} cm /Im${i} Do Q`);return h}
 imgRatio(dataURL){try{const m=jpegInfo(atob(dataURL.split(',')[1]));return m.h/m.w}catch(e){return 1}}
 bytes(){let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const off=[];const obj=(n,body)=>{off[n]=out.length;out+=`${n} 0 obj\n${body}\nendobj\n`};
  const ni=this.imgs.length,base=5+ni;
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Kids [${this.pages.map((_,i)=>`${base+i*2} 0 R`).join(' ')}] /Count ${this.pages.length} >>`);
  obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  this.imgs.forEach((m,i)=>obj(5+i,`<< /Type /XObject /Subtype /Image /Width ${m.w} /Height ${m.h} /ColorSpace /${m.c===1?'DeviceGray':m.c===4?'DeviceCMYK':'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${m.bin.length} >>\nstream\n${m.bin}\nendstream`));
  const xo=this.imgs.map((_,i)=>`/Im${i} ${5+i} 0 R`).join(' ');
  this.pages.forEach((c,i)=>{const s=c.join('\n'),pn=base+i*2;obj(pn,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${ni?` /XObject << ${xo} >>`:''} >> /Contents ${pn+1} 0 R >>`);obj(pn+1,`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)});
  const n=base+this.pages.length*2,xref=out.length;
  out+=`xref\n0 ${n}\n0000000000 65535 f \n`;for(let i=1;i<n;i++)out+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  out+=`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return u}
}
window.Pdf=Pdf;
})();
