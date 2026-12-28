const $=id=>document.getElementById(id), bands=['Quiet','Steady','Busy']
const initial=[['Milo','Bandage change',80,62,2,0],['Luna','Kitten formula',120,94,0,1],['Kopi','Recovery meals',90,56,1,2]]
let data,historyList,parts,total
function restore(){
 try{const saved=JSON.parse(sessionStorage.getItem('kind-v1'));if(saved){[data,historyList]=saved;return}}catch{}
 data=initial.map(a=>[...a,true]);historyList=[]
}
function save(){try{sessionStorage.setItem('kind-v1',JSON.stringify([data,historyList]))}catch{}}
function esc(x){return String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function portrait(t){
 const [bg,fur,ear]=[['#f9d49b','#fff2d5','#ac592e'],['#cee2d2','#8a9296','#525960'],['#fad1bd','#be703f','#683c2c']][t]
 return `<svg aria-hidden="true" viewBox="0 0 128 120" style="background:${bg}"><g fill="#fff9df"><path d="M16 15l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM108 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g><g transform="rotate(${t==1?6:-6} 64 65)" fill="${fur}"><ellipse cx="64" cy="132" rx="41" ry="49"/><path fill="#27665a" d="M32 92Q63 109 96 92L89 106Q60 118 38 106Z"/><circle cx="63" cy="111" r="6" fill="#ffbb44"/>
 ${t==1?'<path d="M23 64L25 13Q30 9 54 33H76Q99 8 103 14L105 64Z"/><path fill="#f7b7a1" d="M31 44V23L48 38M97 44V23L81 38"/>':`<path fill="${ear}" d="M46 34Q15 15 8 65T44 75M82 34Q113 15 120 65T84 75"/>`}
 <rect x="23" y="29" width="82" height="74" rx="36"/>
 ${t==0?`<path fill="${ear}" d="M29 48Q37 28 57 30Q68 61 48 72Q25 70 29 48"/>`:''}
 <path fill="#fff6df" d="M64 54Q60 69 46 75C25 90 56 107 64 101C79 107 100 86 82 75Q69 69 64 54"/>
 <g fill="#282623"><ellipse cx="45" cy="63" rx="5" ry="6"/><ellipse cx="83" cy="63" rx="5" ry="6"/><path d="M56 77Q64 72 72 77Q65 89 56 77"/></g><g stroke="#32251f" fill="none" stroke-width="2" stroke-linecap="round"><path d="M64 81V85Q59 92 53 86M64 85Q69 92 75 86"/>${t==1?'<path d="M41 78L13 74M41 83L14 87M87 78L115 74M87 83L114 87"/>':''}</g><g fill="white"><circle cx="46" cy="61" r="1.6"/><circle cx="84" cy="61" r="1.6"/></g></g></svg>`
}
function split(c,B,m){
 let a=c.map(()=>0)
 if(m){
  for(let n=0;n<B;n++){
   let best=Infinity,j=-1
   c.forEach(([g],i)=>{const v=m===1?g-a[i]:a[i];if(g>a[i]&&v<best){best=v;j=i}})
   if(j>=0)a[j]++
  }return a
 }
 let dp=[[0,[]]]
 for(const [g,b] of c){
  const next=[]
  dp.forEach(([v,p],s)=>{for(let x=0;x<=Math.min(g,B-s);x++){
   const score=v+curves[b][g-x]
   if(!next[s+x]||score>next[s+x][0])next[s+x]=[score,[...p,x]]
  }})
  dp=next
 }
 return dp.at(-1)[1]
}
function render(){
 let b=$('amount').valueAsNumber,m=$('method').selectedIndex
 const c=data.map(([n,d,g,r,t,k,on])=>[on?g-r:0,t])
 const cap=c.reduce((s,[g])=>s+g,0)
 total=Number.isInteger(b)&&b>0&&b<=200?Math.min(cap,b):0
 parts=split(c,total,m)
 $('quick').innerHTML=[10,30,50,100].map(x=>`<button class="${x===b?'active':''}" onclick="$('amount').value=${x};render()">RM ${x}</button>`).join('')
 $('pets').innerHTML=data.map(([n,d,g,r,t,k,on],i)=>`<article class="pet ${on?'':'muted'}"><a class="pic" href="#pet/${i}" aria-label="Meet ${esc(n).replaceAll(String.fromCharCode(34),'&quot;')}">${photo(i)}</a><div><h3><a href="#pet/${i}">${esc(n)} <span class="go">View profile ↗</span></a></h3><p>${esc(d)} · ${bands[t]} page</p><div class="bar"><span style="width:${100*r/g}%"></span><i style="width:${100*parts[i]/g}%"></i></div><small>RM ${r} of ${g} · ${g===r?'Funded': 'RM '+(g-r)+' left'}</small></div><div class="gift"><input type="checkbox" aria-label="Include rescue ${i+1}" ${on?'checked':''} ${g===r?'disabled':''} onchange="data[${i}][6]=this.checked;save();render();document.querySelectorAll('input[type=checkbox]')[${i}].focus()"><b>+${parts[i]} RM</b><small>${g===r?'Complete':g-r===parts[i]?'Closes gap':on?'Your share':'Excluded'}</small></div></article>`).join('')
 const score=a=>c.reduce((s,[g,t],i)=>g?s+curves[t][g-(a?parts[i]:0)]:s,0).toFixed(2)
 $('forecast').textContent=total?score(false)+' → '+score(true):'Choose a gift'
 $('why').textContent=!cap?'Select an open rescue or add a new one.':!total?'Enter a whole amount from RM 1 to RM 200.':'Expected goals met among selected open rescues in 24 hours, before and after your gift.'+(total<b?' Capped at the remaining RM '+total+'.':'')
 if(total){
  const compare=[0,1,2].map(j=>{
   let a=j===m?parts:split(c,total,j)
   return c.reduce((s,[g,t],i)=>g?s+curves[t][g-a[i]]:s,0).toFixed(2)
  })
  $('why').innerHTML+='<details style="margin-top:10px"><summary style="cursor:pointer;color:#d4edaf">Compare expected outcomes</summary>'+compare.map((x,j)=>'<div class="row">'+$('method').options[j].text+'<b>'+x+'</b></div>').join('')+'<hr style="margin:8px 0">'+data.map(([n,d,g,r,t],i)=>c[i][0]?'<div class="row">'+esc(n)+'<b>'+Math.round(curves[t][g-r]*100)+'% → '+Math.round(curves[t][g-r-parts[i]]*100)+'%</b></div>':'').join('')+'<small>Estimated chance of reaching each goal with this split, rounded to the nearest percent.</small></details>'
 }
 $('review').disabled=!total;$('review').textContent=total?'Review RM '+total+' gift  →':'Review gift'
 $('impact').innerHTML=impactPlan(); $('ledger').innerHTML=historyList.length?'<hr><h2>Demo receipts</h2>'+historyList.map(x=>'<p>'+esc(x)+'</p>').join(''):''
}
function show(title,body){$('modal').innerHTML='<div class="row"><h2>'+title+'</h2><button aria-label="Close" onclick="$(\'modal\').close()">×</button></div>'+body;if(!$('modal').open)$('modal').showModal()}
function about(){show('Why this split?',`<p>Busy pages may get more help later. Smart split tests every whole-ringgit option to maximize the expected number of goals reached in 24 hours. A selected rescue may receive zero. Choose Even split to spread support.</p><p>Each estimate counts how often 600 synthetic days of similar traffic covered the gap. A fractional result is an average across possible days. Try changing the split method.</p><p>In 2,000 simulated trials Smart split averaged 1.70 goals, versus 1.59 for Smallest gap. When traffic signals reversed, Smallest gap won. These estimates are experimental.</p><small>All entries stay in this browser tab when storage is available. Use fictional data only.</small>`)}
function add(){
 if(data.length>=8)return show('Demo limit','Reset to try another set of up to eight rescues.')
 show('Add a rescue',`<p>Use a fictional case with a 24-hour deadline.</p><form id="newcase"><label>Pet name<input name="pet" maxlength="18" required pattern=".*\\S.*"></label><label>Pet type<select name="species"><option>Dog</option><option>Cat</option></select></label><label>Care need<input name="need" maxlength="32" required pattern=".*\\S.*"></label><label>Amount still needed (RM)<input name="gap" type="number" min="1" max="200" required></label><label>Page traffic<select name="traffic"><option>Quiet</option><option>Steady</option><option>Busy</option></select></label><button class="cta">Add to giving plan</button></form>`)
 $('newcase').onsubmit=e=>{e.preventDefault();let v=new FormData(e.target);data.push([v.get('pet').trim(),v.get('need').trim(),+v.get('gap'),0,bands.indexOf(v.get('traffic')),v.get('species')==='Cat'?1:0,true]);$('modal').close();save();render();location.hash='give';route()}
}
function reviewGift(){
 if(!total)return
 const lines=data.flatMap(([n,d],i)=>parts[i]?[n+' · '+d+' — RM '+parts[i]]:[])
 show('Review your gift',allocationRows()+'<p><b>Demo total · RM '+total+'</b></p><small>Simulated transfer to each listed rescue fund. No money moves.</small><button id="confirm" class="cta">Confirm simulated gift</button>')
 $('confirm').addEventListener('click',()=>{
 const receipt='Gift '+(historyList.length+1)+' · RM '+total+' | '+lines.join(', ')
 historyList.unshift(receipt+' · '+parts.flatMap((x,i)=>x?funded(i,data[i][3],x).map(v=>data[i][0]+' — '+v):[]).join(' / '));parts.forEach((x,i)=>data[i][3]+=x);if(!data.some(a=>a[6]&&a[3]<a[2]))data.forEach(a=>a[6]=true);save();render();show('Gift recorded','<p>'+esc(receipt)+'</p><p>Demo balances updated. No payment was taken.</p><button class="cta" onclick="$(\'modal\').close()">See updated rescues</button><a class="center" href="#dashboard" onclick="$(\'modal\').close()">View my dashboard →</a>')
 },{once:true})
}
function resetDemo(){show('Reset this tab?','<p>Clear demo gifts and custom rescues from this tab.</p><button class="cta" id="reset">Reset balances</button>');$('reset').onclick=()=>{data=initial.map(a=>[...a,true]);historyList=[];$('method').selectedIndex=0;$('amount').value=30;save();render();$('modal').close();location.hash='give';route()}}


