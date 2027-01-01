// Decodes raw NASA frames from an esphome_samsung_hvac_bus log (debug_log_messages_raw: true).
// Usage: node nasa-decode.js log.txt   -> frame statistics and every value change of the indoor units
const fs=require('fs');
const NAMES={0x4000:'power',0x4001:'mode',0x4006:'fan',0x4011:'swing_vertical',0x407e:'swing_horizontal',0x4060:'preset',0x4201:'target_temp_x10',0x4203:'room_temp_x10',0x4038:'humidity',0x8204:'outdoor_temp_x10',0x8235:'error_code'};
const crc=b=>{let c=0;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=c&0x8000?((c<<1)^0x1021)&0xffff:(c<<1)&0xffff}return c};
const stat={ok:0,bad:0,cut:0},last={};
for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){
  const m=/^\[([\d:]+)\].*>> \+\d+: (32[0-9a-f]{28,})/.exec(l);if(!m)continue;
  const b=Buffer.from(m[2].slice(0,m[2].length&~1),'hex'),len=b.readUInt16BE(1)+2;
  if(b.length<len){stat.cut++;continue}
  if(b[len-1]!==0x34||crc(b.subarray(3,len-3))!==b.readUInt16BE(len-3)){stat.bad++;continue}
  stat.ok++;const src=[...b.subarray(3,6)].map(x=>x.toString(16).padStart(2,'0')).join('.');
  let p=13;for(let i=0;i<b[12];i++){const id=b.readUInt16BE(p);p+=2;const t=(id&0x600)>>9;if(t===3)break;
    const size=[1,2,4][t],v=b.readUIntBE(p,size);p+=size;const k=src+id;
    if(NAMES[id]&&last[k]!==v)console.log(m[1],src,NAMES[id],last[k]===undefined?'initial':last[k],'->',v);last[k]=v}}
console.log(stat);
