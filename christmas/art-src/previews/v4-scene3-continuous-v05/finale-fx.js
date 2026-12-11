/* Deterministic effects follow the same audio time as the approved dance. */
window.Scene3FinaleEffects={mount(stage){
 const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;canvas.dataset.layer='finale-snow-and-lights';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;z-index:5';stage.append(canvas);const c=canvas.getContext('2d');
 const roof=[[1243,345],[1278,306],[1318,265],[1350,226],[1384,187],[1420,161],[1457,168],[1500,196],[1546,237],[1588,276],[1632,308],[1675,347],[1721,382],[1767,417],[1818,452],[1875,486]];
 const trees=[[103,257],[75,328],[156,367],[68,411],[165,436],[88,481],[210,498],[74,529],[164,555],[91,581],[193,606],[55,634],[157,659],[234,691],[300,398],[318,466],[1057,241],[1100,253],[1123,284],[1064,297],[1146,312],[1099,326],[1040,347],[1150,358],[1070,384],[1125,398],[1030,421],[1180,437],[1080,461],[1195,488],[1030,515],[1140,540],[1010,578],[1205,603],[1040,649],[1220,681]];
 const stars=[[180,70],[520,112],[700,180],[900,65],[1580,75],[1735,115],[1070,90],[625,290],[795,347],[400,225],[1470,335]];
 const colors=['255,219,112','255,129,100','145,238,170','156,207,255'];
 function glow(x,y,r,color,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,251,218,${a})`);g.addColorStop(.22,`rgba(${color},${a*.8})`);g.addColorStop(1,`rgba(${color},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 return {render(active,t){canvas.hidden=!active;c.clearRect(0,0,1920,1080);if(!active)return;canvas.dataset.time=t.toFixed(3);
  [...roof,...trees].forEach(([x,y],i)=>{const a=.12+.85*Math.pow(.5+.5*Math.sin(t*3.0+i*1.73),1.4);glow(x,y,24+7*Math.sin(t+i),colors[i%4],a)});
  // Approved tree-top star and small background sky stars breathe softly.
  glow(1099,108,91,'255,213,95',.15+.65*(.5+.5*Math.sin(t*2.6)));
  stars.forEach(([x,y],i)=>{const a=.2+.6*(.5+.5*Math.sin(t*1.5+i*2));glow(x,y,13,'255,238,176',a);c.strokeStyle=`rgba(255,247,211,${a*.65})`;c.lineWidth=1;c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.moveTo(x,y-7);c.lineTo(x,y+7);c.stroke()});
  for(let i=0;i<240;i++){const seed=(i*137.508)%1920;const speed=22+(i%7)*7;const y=((i*79.31+t*speed)%1160)-40;const x=seed+Math.sin(t*.45+i*1.8)*(10+i%15);const r=2.5+(i%5)*1.05;c.fillStyle=`rgba(246,251,255,${.38+(i%5)*.10})`;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 },dispose(){canvas.remove()}};
}};
