// Blanks serial numbers (0x0607) and Wi-Fi MACs (0x061c) in a raw NASA log and fixes the CRC.
// Usage: node anonymize.js in.txt out.txt
const fs=require('fs');const [,,inp,outp]=process.argv;
const crc=b=>{let c=0;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=c&0x8000?((c<<1)^0x1021)&0xffff:(c<<1)&0xffff}return c};
let n=0,drop=0;const text=fs.readFileSync(inp,'utf8').split('\n').map(l=>l.replace(/(>> \+\d+: )([0-9a-f]+)/,(all,pre,h)=>{
  if(!/^32/.test(h)||h.length<32)return all;
  const b=Buffer.from(h.slice(0,h.length&~1),'hex'),len=b.readUInt16BE(1)+2;
  if(b.length<len){drop++;return pre+'<incomplete frame removed>'}
  let p=13,hit=false;for(let i=0;i<b[12]&&p<len-3;i++){const id=b.readUInt16BE(p);p+=2;const t=(id&0x600)>>9;
    if(t===3){if(id===0x0607||id===0x061c){const from=p+(id===0x0607?0:1);b.fill(0,from,len-3);hit=true}break}p+=[1,2,4][t]}
  if(!hit)return all;n++;b.writeUInt16BE(crc(b.subarray(3,len-3)),len-3);return pre+b.toString('hex')}));
fs.writeFileSync(outp,text.join('\n'));console.log(outp,'blanked',n,'removed',drop);
