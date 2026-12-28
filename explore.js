// The example budgets are fictional. Allocate in displayed order, including partial items.
const profiles=[
 {breed:'Jack Russell Terrier mix',age:'3 years',sex:'Male',place:'Petaling Jaya',story:'Milo brings a leaf to the door whenever he wants a walk. A sore front paw has put his long walks on hold. His foster family is raising money for a dressing change at the clinic.',items:[['Clinic visit',1,45],['Sterile gauze packs',3,5],['Padded bandage rolls',2,10]],photos:['in the garden','resting with a wrapped paw','on the garden path']},
 {breed:'Domestic Shorthair',age:'4 weeks',sex:'Female',place:'Kuala Lumpur',story:'Luna fits in the crook of her foster carer’s arm. She likes to fall asleep tucked into a green towel after a feed. Her foster home is stocking up on milk replacer made for kittens.',items:[['Feeding bottle kit',1,16],['Kitten milk replacer · 100 g tins',4,26]],photos:['looking up','asleep on a blanket','wrapped in a green towel']},
 {breed:'Mixed-breed dog',age:'1 year',sex:'Male',place:'Subang Jaya',story:'Kopi can hear a bowl touch the floor from two rooms away. He’s getting his appetite back in foster care. This collection pays for soft, chicken-based wet dog food while he recovers.',items:[['Chicken recovery pâté · 100 g trays',10,9]],photos:['smiling at the camera','beside his food bowl','by the window']}
]
const species=i=>data[i][5]===1?'Cat':'Dog'
const profile=i=>profiles[i]||{breed:species(i)+' · breed unknown',place:'Custom rescue',story:'A fictional case you added to this demo. The entire goal goes toward the care need you entered.',items:[[data[i][1],1,data[i][2]]]}
const photo=(i,j=0)=>profiles[i]?'<span role="img" aria-label="'+data[i][0]+' '+profiles[i].photos[j]+'" class="photo" style="background-position:'+j*50+'% '+i*50+'%"></span>':portrait(data[i][5])
function budget(i,raised,amount){
 let offset=0
 return profile(i).items.map(([name,count,unit])=>{
  const cost=count*unit,paid=Math.max(0,Math.min(cost,raised-offset))
  const gift=Math.max(0,Math.min(cost,raised+amount-offset)-paid)
  offset+=cost
  return {name,count,unit,cost,paid,gift}
 })
}
function funded(i,r,x){
 return budget(i,r,x).filter(v=>v.gift).map(v=>'RM '+v.gift+' toward '+v.name+' ('+(v.paid+v.gift)+' of RM '+v.cost+' covered)')
}
function allocationRows(){
 return parts.map((x,i)=>x?'<div class="line"><div class="row"><a href="#pet/'+i+'" onclick="$(\'modal\').close()"><b>'+esc(data[i][0])+' ↗</b></a><b>RM '+x+'</b></div><small>'+funded(i,data[i][3],x).map(esc).join('<br>')+'</small></div>':'').join('')
}
function impactPlan(){
 return '<section class="box"><div class="row"><h2>Where your gift goes</h2><a href="#dashboard">My dashboard →</a></div>'+(total?allocationRows():'Choose an open campaign and a gift amount.')+'<small>Demo funds go toward each listed expense in order. Partial gifts are pooled until the item is covered.</small></section>'
}
function progress(i,extra=0){
 const [,,g,r]=data[i]
 return '<div class="bar"><span style="width:'+100*r/g+'%"></span><i style="width:'+100*extra/g+'%"></i></div><div class="row"><small>RM '+r+' of '+g+'</small><b>'+(r===g?'Funded':'RM '+(g-r)+' left')+'</b></div>'
}
function browsePets(){
 $('pages').innerHTML=`<section><div class="label">Rescue directory</div><h1>Meet <em>the pets.</em></h1><p>Get to know each animal and see the supplies their foster family is collecting for.</p></section>
 <div class="filters"><input type="search" id="query" aria-label="Search by name, breed or need" placeholder="Search by name, breed or need"><select aria-label="Pet type" id="kind"><option value="">All pets</option><option>Dog</option><option>Cat</option></select><select aria-label="Funding status" id="status"><option>All campaigns</option><option>Still raising</option><option>Funded</option></select><button onclick="add()">＋ Add a rescue</button></div><div id="cards" class="cards"></div>`
 function filter(){
  $('cards').innerHTML=data.map(([n,d,g,r],i)=>{
   const p=profile(i),status=$('status').selectedIndex
   if(($('kind').value&&$('kind').value!==species(i))||(status===1&&r===g)||(status===2&&r<g)||![n,d,p.breed,p.place,...p.items.map(x=>x[0])].join(' ').toLowerCase().includes($('query').value.trim().toLowerCase()))return ''
   return `<a class="box card" href="#pet/${i}">${photo(i)}<div class="row"><h2>${esc(n)}</h2><span class="tag">${species(i)}</span></div><small>${p.breed} · ${p.age||p.place}</small><p>${esc(d)}</p>${progress(i)}<strong>Meet ${esc(n)} →</strong></a>`
  }).join('')||'<p>No matching pets. Try another search or filter.</p>'
 }
 $('query').oninput=$('kind').onchange=$('status').onchange=filter;filter()
}
function gallery(i,j){
 $('scene').innerHTML=photo(i,j)
 document.querySelectorAll('.thumbs button').forEach((el,k)=>el.setAttribute('aria-pressed',j===k))
}
function detailsPage(i){
 const [n,d,g,r]=data[i],p=profile(i),gap=g-r
 $('pages').innerHTML=`<section class="row"><a href="#browse">← All pets</a><a href="#pet/${(i+1)%data.length}">Next pet →</a></section>
 <div class="details"><div><div id="scene">${photo(i)}</div>
 ${p.photos?`<div class="thumbs">${p.photos.map((s,j)=>`<button onclick="gallery(${i},${j})" aria-pressed="${!j}">${photo(i,j)}</button>`).join('')}</div><small>AI-generated gallery · Fictional rescue</small>`:''}</div>
 <div><div class="label">${p.place} · ${species(i)}</div><h1>Meet <em>${esc(n)}</em></h1><b>${[p.breed,p.age,p.sex].filter(Boolean).join(' · ')}</b><p class="story">${p.story}</p>
 <div class="box"><h2>${esc(d)}</h2><div id="progress"></div><div id="costs"></div><small>Illustrative prices. Gifts cover items from top to bottom.</small>
 ${gap?`<div class="row scale"><label for="share">Try a gift</label><b id="trial"></b></div><input id="share" type="range" min="1" max="${gap}" value="${Math.min(gap,10)}"><div id="effect"></div><button class="cta" onclick="solo(${i})">Give to ${esc(n)} only →</button>`:'<p>This goal is fully funded.</p>'}
 <a class="center" href="#give" onclick="includeAll()">Split a gift across rescues</a></div></div></div>`
 function preview(){
  const x=gap?+$('share').value:0
  $('progress').innerHTML=progress(i,x)
  $('costs').innerHTML=budget(i,r,x).map(v=>`<div class="line"><div class="row"><b>${esc(v.name)}</b><b>RM ${v.cost}</b></div><small>${v.count} × RM ${v.unit} · RM ${v.paid} raised${v.gift?' · +RM '+v.gift+' from you':''}</small></div>`).join('')
  if(gap){
   $('trial').textContent='RM '+x
   $('effect').innerHTML=budget(i,r,x).filter(v=>v.gift).map(v=>{
    const units=Math.floor((v.gift+v.paid)/v.unit)-Math.floor(v.paid/v.unit)
    const label=['bandage roll','tin of kitten milk replacer','tray of chicken pâté'][i]||'care item'
    const done=units?'Your gift finishes funding '+units+' '+(units===1?label:label.replace(/^(bandage roll|tin|tray|care item)/,'$1s'))+'. ':'Your gift goes toward '+esc(v.name)+'. '
    return '<p>'+done+(v.cost>v.paid+v.gift?'RM '+(v.cost-v.paid-v.gift)+' still needed for this item.':'Fully covered with your gift.')+'</p>'
   }).join('')
  }
 }
 if(gap)$('share').oninput=preview;preview()
}
function includeAll(){data.forEach(a=>a[6]=true);save();render()}
function solo(i){
 $('amount').value=$('share').value
 data.forEach((a,j)=>a[6]=i===j);save();render();location.hash='give'
}
function givingDashboard(){
 const gifts=data.map((a,i)=>a[3]-(initial[i]?.[3]||0)),sum=gifts.reduce((a,b)=>a+b,0)
 $('pages').innerHTML=`<section><div class="label">My dashboard · This tab</div><h1>Your giving <em>so far.</em></h1><p>Confirmed demo gifts only. No money has moved.</p></section>
 <div class="cards stats">${[['Total given','RM '+sum],['Pets supported',gifts.filter(Boolean).length],['Goals completed',data.filter((a,i)=>gifts[i]&&a[2]===a[3]).length]].map(([l,v])=>`<div class="box"><div class="label">${l}</div><h2>${v}</h2></div>`).join('')}</div>
 <div class="grid"><div class="box"><div class="row"><h2>Campaign progress</h2><a href="#browse">See pets →</a></div>${data.map(([n,d,g,r],i)=>`<div class="line"><div class="row"><a href="#pet/${i}"><b>${esc(n)} ↗</b></a><b>You gave RM ${gifts[i]}</b></div>${progress(i)}<small>${gifts[i]?funded(i,r-gifts[i],gifts[i]).map(esc).join('<br>'):esc(d)}</small></div>`).join('')}</div>
 <div class="box"><h2>Gift history</h2>${historyList.map(x=>'<details class="line"><summary>'+esc(x.split(' | ')[0])+'</summary><p>'+esc(x.slice(x.indexOf(' | ')+3))+'</p></details>').join('')||'<p class="story">Your first receipt will appear here after you confirm a simulated gift.</p>'}<a href="#give" class="cta center">Plan a gift →</a></div></div>`
}
function route(){
 const hash=location.hash.slice(1),id=/^pet\/(\d+)$/.exec(hash),pet=id&&data[+id[1]],tab=pet||hash==='browse'?'browse':hash==='dashboard'?'dashboard':'give'
 if($('modal').open)$('modal').close()
 $('giving').hidden=tab!=='give';$('pages').hidden=tab==='give'
 document.querySelectorAll('#tabs a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+tab?'page':'false'))
 document.title='KindSplit · '+(pet?pet[0]:tab==='dashboard'?'My dashboard':tab==='browse'?'Meet the pets':'Give')
 if(pet)detailsPage(+id[1]);else if(tab==='browse')browsePets();else if(tab==='dashboard')givingDashboard();else render()
 window.scrollTo(0,0)
}
$('amount').oninput=render;$('method').onchange=render;restore();render()
window.addEventListener('hashchange',route);route()

