// Small SVG helpers (light/dark). Text that overflows a box or the canvas is reported.
const fs=require('fs');
const style=`  <style>
    .bg{fill:#ffffff}
    .site{fill:#f6f7f9;stroke:#c9ced6;stroke-width:1.5}
    .box{fill:#ffffff;stroke:#98a2b3;stroke-width:1.5}
    .ha{fill:#eef4ff;stroke:#2f6fde;stroke-width:2}
    .lan{fill:#e3e6eb;stroke:#98a2b3;stroke-width:1.5}
    .t{fill:#1d2430;font-size:15px;font-weight:600}
    .s{fill:#475467;font-size:12.5px}
    .site-t{fill:#667085;font-size:13px;font-weight:700;letter-spacing:.06em}
    .lbl{fill:#344054;font-size:12px}
    .line{fill:none;stroke:#667085;stroke-width:1.8}
    .zb{stroke:#1f8a5b}.zbf{fill:#e7f5ee;stroke:#1f8a5b;stroke-width:1.8}.zbt{fill:#1f8a5b}
    .th{stroke:#6a4fd4}.thf{fill:#efebfc;stroke:#6a4fd4;stroke-width:1.8}.tht{fill:#6a4fd4}
    .wf{stroke:#c96a10}.wff{fill:#fdf0e3;stroke:#c96a10;stroke-width:1.8}.wft{fill:#c96a10}
    .dash{stroke-dasharray:5 4}
    .ah{fill:#667085}
    @media (prefers-color-scheme: dark){
      .bg{fill:#1d2128}
      .site{fill:#181b21;stroke:#3a414c}
      .box{fill:#232831;stroke:#566070}
      .ha{fill:#1f2a40;stroke:#7aa7ff}
      .lan{fill:#2c323b;stroke:#566070}
      .t{fill:#e6e8eb}.s{fill:#aab2bf}.site-t{fill:#9aa3af}.lbl{fill:#c3c9d2}
      .line{stroke:#9aa3af}.ah{fill:#9aa3af}
      .zb{stroke:#4cc38a}.zbf{fill:#16302a;stroke:#4cc38a}.zbt{fill:#4cc38a}
      .th{stroke:#a493ff}.thf{fill:#26213f;stroke:#a493ff}.tht{fill:#a493ff}
      .wf{stroke:#f0a050}.wff{fill:#3a2a19;stroke:#f0a050}.wft{fill:#f0a050}
    }
  .ok{fill:#e7f5ee;stroke:#1f8a5b;stroke-width:1.8}.bad{fill:#fdeceb;stroke:#c0392b;stroke-width:1.8}.badl{stroke:#c0392b}.badt{fill:#c0392b}
    @media (prefers-color-scheme: dark){.ok{fill:#16302a;stroke:#4cc38a}.bad{fill:#3a1f1e;stroke:#ef8078}.badl{stroke:#ef8078}.badt{fill:#ef8078}}
  </style>`;
const OUT=process.argv[2];if(!OUT){console.error("usage: node <spec>.js <output-dir>");process.exit(2)}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');let W,H,warn=0;
const wid=(s,f,b)=>[...s].length*f*(b?.57:.53);
const chk=(s,x,w,a,name)=>{const l=a=='middle'?x-w/2:a=='end'?x-w:x;if(l<4||l+w>W-4){warn++;console.log('OUT',name,s)}};
const T=(x,y,s,c='s',a='middle',f=12.5)=>{const fs_={t:15,'site-t':13,lbl:12}[c.split(' ')[0]]||f;chk(s,x,wid(s,fs_,/^(t|site-t)/.test(c)),a,'text');return `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${esc(s)}</text>\n`};
const B=(x,y,w,h,c,t,ls=[],st='')=>{for(const [s,f,b] of [[t,15,1],...ls.map(l=>[l,12.5,0])])if(wid(s,f,b)>w-10){warn++;console.log('BOX',w,Math.round(wid(s,f,b)),s)}
 const tot=(t?18:0)+ls.length*17;let yy=y+(h-tot)/2+14;let o=`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"${st?` style="${st}"`:''}/>\n`;if(t){o+=T(x+w/2,yy,t,'t');yy+=18}for(const l of ls){o+=T(x+w/2,yy-1,l);yy+=17}return o};
const L=(x1,y1,x2,y2,c='',m='e')=>`<line class="line ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${/s/.test(m)?' marker-start="url(#a)"':''}${/e/.test(m)?' marker-end="url(#a)"':''}/>\n`;
const PL=(p,c='',m=1)=>`<polyline class="line ${c}" points="${p}"${m?' marker-end="url(#a)"':''}/>\n`;
const site=(x,y,w,h,t,tx=18)=>`<rect class="site" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>\n`+T(x+tx,y+25,t,'site-t','start');
const save=(n,h,title,desc,f)=>{W=1000;H=h;const b=f();fs.writeFileSync(require('path').join(OUT,n),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${h}" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" role="img" aria-labelledby="t d">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>
${style}
  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <rect class="bg" width="1000" height="${h}"/>
${b}</svg>\n`)};

process.on('exit',()=>{console.log('text warnings:',warn);if(warn)process.exitCode=1});
module.exports={T,B,L,PL,site,save};
