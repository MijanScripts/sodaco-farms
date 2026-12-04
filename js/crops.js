/* Crop acreage, specifications and production schedules. */
export function initCrops(){
const land=[['Chili, fresh and dried (export)',2000,'#c62a1f'],['Maize and soybean rotation',1750,'#f0b429'],['Onions',1000,'#8e3b8f'],['Infrastructure',250,'#7c8a82']];
document.getElementById('acres').innerHTML=land.map(([n,a,c])=>`<div class="acre"><span>${n}</span><div class="bar"><i style="width:${a/5000*100}%;background:${c}"></i></div><em>${a.toLocaleString('en-US')} ac</em></div>`).join('');

const crops=[['Chili pepper','#c62a1f','2,000 acres','Dried whole chili (stem-on or stemless) and fresh chili','Moisture 10% or less for dried; SHU, ASTA colour, aflatoxin and residues to buyer spec','Pressed bales, bags, crates; full containers'],['Maize','#f0b429','1,750-acre rotation with soybean','Grain for feed mills, traders and food processors','Moisture 13.5% or less; aflatoxin tested on every lot','50 kg bags or bulk'],['Soybean','#6b8e23','Same rotation block','Grain for feed and oil processors','Moisture 12% or less; foreign matter 2% or less','50 kg bags or bulk'],['Onions','#8e3b8f','1,000 acres','Red or yellow bulbs, dry-season crop','Fully cured, firm, sized (for example 45–75 mm)','25 kg or 50 kg mesh bags']];
document.getElementById('cropcards').innerHTML=crops.map(([n,c,a,u,g,p])=>`<article class="crop" style="--c:${c}"><h3>${n}</h3><p style="margin:0">${u}</p><dl><dt>Land</dt><dd>${a}</dd><dt>Grade</dt><dd>${g}</dd><dt>Packing</dt><dd>${p}</dd></dl></article>`).join('');

const st={prep:['Contract and prep','#9aa59f'],nur:['Nursery','#4fb39a'],grow:['Growing','#2f7d4f'],post:['Harvest, dry or cure','#e08aa8'],pick:['Picking and weekly delivery','#f08a5d']};
const tl=[['Maize',[['prep',4],['grow',16],['post',2]],22],['Soybean',[['prep',4],['grow',15],['post',2]],21],['Onions',[['prep',3],['nur',7],['grow',16],['post',3]],29],['Chili',[['prep',3],['nur',6],['grow',12],['pick',24]],21]];
const max=46;
document.getElementById('tl').innerHTML=tl.map(([n,seg,w])=>`<div class="row"><b>${n}</b><div class="track">${seg.map(([k,d])=>`<i title="${st[k][0]}: ${d} weeks" style="width:${d/max*100}%;background:${st[k][1]}"></i>`).join('')}</div><div class="lab">First delivery: week ${w}, about ${Math.round(w/4.33)} months</div></div>`).join('');
document.getElementById('tlkey').innerHTML=Object.values(st).map(([n,c])=>`<span style="--k:${c}">${n}</span>`).join('');

}
