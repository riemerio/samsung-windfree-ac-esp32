// Source of docs/img/*.svg. Run from the repository root: node scripts/diagrams.js docs/img
const {T,B,L,site,save}=require('./svgkit.js');
save('overview.svg',470,'Before: every command goes through the Samsung cloud. After: everything stays at home over Thread','Before, Home Assistant talks to the Samsung cloud, which reaches the indoor units over Wi-Fi. After, Home Assistant reaches one ESP32-H2 per outdoor unit through a Thread border router.',()=>{
 let o=site(15,15,970,185,'BEFORE · every command leaves the house');
 o+=B(35,80,180,80,'ha','Home Assistant')+B(405,80,190,80,'bad','Samsung cloud',['internet, account'])+B(785,80,180,80,'box wff','Indoor units',['each one on Wi-Fi']);
 o+=L(217,120,403,120,'badl','se')+T(310,110,'SmartThings','lbl')+L(597,120,783,120,'wf','se')+T(690,110,'router, Wi-Fi','lbl');
 o+=site(15,220,970,235,'AFTER · everything stays at home');
 o+=B(35,275,180,80,'ha','Home Assistant',['ESPHome integration'])+B(405,275,190,80,'box thf','Thread border router')+B(785,275,180,80,'box thf','ESP32-H2',['one per outdoor unit']);
 o+=L(217,315,403,315,'th','se')+T(310,305,'IPv6, encrypted','lbl')+L(597,315,783,315,'th','se')+T(690,305,'Thread','lbl');
 o+=B(785,385,180,50,'box','All units')+L(875,357,875,383,'zb','se')+T(865,374,'F1/F2 bus (RS485)','lbl','end');return o});
save('bus.svg',330,'One ESP per outdoor unit, connected at any indoor unit','The outdoor unit and all indoor units share one F1/F2 bus. One ESP at any indoor unit can read and control all of them.',()=>{
 let o=site(15,15,970,300,'ONE SYSTEM = ONE F1/F2 BUS = ONE ESP')+B(35,65,190,75,'box','Outdoor unit',['10.00.00']);
 o+='<line class="line zb" x1="227" y1="103" x2="875" y2="103" style="stroke-width:4"/>\n'+T(240,91,'F1/F2 bus, shared','lbl','start');
 [[375,'Indoor unit 1','20.00.00'],[580,'Indoor unit 2','20.00.01'],[785,'Indoor unit 3','20.00.02']].forEach(([x,n,a],i)=>{o+=`<line class="line zb" x1="${x+90}" y1="103" x2="${x+90}" y2="143" style="stroke-width:3"/>\n`+B(x,143,180,62,'box',n,[a])+L(x+90,237,x+90,207,i?'dash':'zb')+B(x,239,180,55,i?'box':'ok',i?'':'ESP + RS485',[i?'… or here':'connect here …'],i?'stroke-dasharray:6 4':'')});return o});
save('wiring.svg',610,'Wiring of ESP32-H2, M5Stack ATOMIC RS485 Base and the indoor unit','Signal wires, power wires and terminals, with the wire colours used in the photos.',()=>{
 let o=B(35,40,210,345,'box thf','')+T(140,68,'ESP32-H2','t')+T(140,86,'Super Mini (HW-727)');
 o+=B(395,40,230,345,'box','')+T(510,68,'ATOMIC RS485 Base','t')+T(510,86,'M5Stack A131');
 o+=B(755,40,210,345,'box','')+T(860,68,'Indoor unit','t')+T(860,86,'any one of the system');
 const l=(y,a,b,c,m,t)=>{o+=T(235,y+4,a,'t','end')+T(405,y+4,b,'t','start')+L(247,y,393,y,c,m)+T(320,y-9,t,'lbl')};
 l(130,'3V3','3V3','','e','red');l(185,'GPIO10 (TX)','19 Tx','','e','yellow');l(240,'GPIO11 (RX)','22 Rx','','s','green');l(295,'GND','GND','','x','brown');l(350,'5V','5V','wf dash','s','orange · step 6');
 const r=(y,a,b,c,m,t)=>{o+=T(615,y+4,a,'t','end')+T(765,y+4,b,'t','start')+L(627,y,753,y,c,m)+T(690,y-9,t,'lbl')};
 r(185,'A','F1','zb','se','grey');r(240,'B','F2','zb','se','blue');r(295,'G','Pin 9 · GND','wf dash','x','brown · step 6');r(350,'DC 24V','Pin 10 · +12 V','wf dash','s','red · step 6');
 o+=T(860,372,'14-pin Sub PBA connector');
 o+=B(35,405,440,50,'ok','Steps 1 to 5: power from USB',['solid lines only, 5V wire NOT connected'])+B(525,405,440,50,'wff','Step 6: power from the indoor unit',['USB unplugged, dashed lines connected']);
 o+=T(35,490,'Never connect USB and 12 V at the same time. 12 V goes only to the Base, never to the ESP32.','t badt','start');
 o+=T(35,515,'Mains voltage (230 V) sits next to F1/F2. Breaker off before you open or touch anything.','t badt','start');
 o+=T(35,545,'No resistor needed in the tested build. TX must be high when idle; the firmware takes care of that.','s','start');
 o+=T(35,568,'5V and 3V3 are separate: the Base makes 5 V for the ESP32, the ESP32 makes 3.3 V for the RS485 chip. Never join them.','s','start');
 o+=T(35,591,'The colours are those of the jumper wires in the photos. Go by the labels and your meter, not by colour.','s','start');return o});
