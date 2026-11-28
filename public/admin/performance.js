import { renderLedgerPreview } from './sale-ledger.js';
import { saleProfit, profitMovement } from './sale-profit.js';
// Read-only reporting over records already loaded by the dashboard. No extra Firestore reads.
const day = 86400000;
const date = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s || '') && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
const iso = t => new Date(t).toISOString().slice(0,10);
const monthStart = (s, offset=0) => {const [y,m]=s.split('-').map(Number);return iso(Date.UTC(y,m-1+offset,1));};
const money = n => 'GMD ' + new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const cents = n => Math.round(n*100);
export function periodRange(preset, today, start, end) {
  if(!date(today))throw new Error('Invalid reporting date.');
  let from, to=today, previousFrom, previousTo;
  if(['3','6','12'].includes(preset)) {
    from=monthStart(today,-Number(preset));to=iso(Date.parse(monthStart(today))-day);
    previousFrom=monthStart(from,-Number(preset));previousTo=iso(Date.parse(from)-day);
  } else {
    if(preset==='today')from=today;
    else if(preset==='week')from=iso(Date.parse(today)-((new Date(today).getUTCDay()+6)%7)*day);
    else if(preset==='month')from=monthStart(today);
    else if(preset==='custom' && date(start) && date(end) && start<=end && end<=today){from=start;to=end;}
    else throw new Error('Choose a valid date range ending today or earlier.');
    if(preset==='month') {
      previousFrom=monthStart(today,-1);
      const last=iso(Date.parse(monthStart(today))-day);
      previousTo=iso(Math.min(Date.parse(previousFrom)+(Number(today.slice(8))-1)*day,Date.parse(last)));
    } else {const length=Date.parse(to)-Date.parse(from)+day;previousTo=iso(Date.parse(from)-day);previousFrom=iso(Date.parse(from)-length);}
  }
  if((Date.parse(to)-Date.parse(from))/day>3660)throw new Error('Select ten years or less.');
  return {from,to,previousFrom,previousTo};
}
export function summarize(state, from, to) {
  const products=new Map(state.products.map(p=>[p.id,p]));
  let revenue=0, profit=0, units=0, count=0, missing=0, expenses=0, losses=0, invalid=0, missingLossCost=0,cost=0,verifiedRevenue=0;
  const categories=new Map(), top=new Map(), buckets=new Map();
  const daily=Date.parse(to)-Date.parse(from)<35*day;
  for(let t=Date.parse(from);t<=Date.parse(to);t+=day){const key=daily?iso(t):iso(t).slice(0,7);if(!buckets.has(key))buckets.set(key,{key,revenue:0,profit:0,units:0,count:0,missing:0});}
  for(const s of state.sales){
    if(s.cancelledAt)continue;
    if(!date(s.date)||!valid(s.totalGmd)||!Number.isSafeInteger(s.quantity)||s.quantity<1){invalid++;continue;}
    if(s.date<from||s.date>to)continue;
    const b=buckets.get(daily?s.date:s.date.slice(0,7)), value=cents(s.totalGmd);
    revenue+=value;units+=s.quantity;count++;b.revenue+=value;b.units+=s.quantity;b.count++;
    const accounting=saleProfit(s);
    if(accounting.cost!==null){const c=cents(accounting.cost),v=value-c;cost+=c;verifiedRevenue+=value;profit+=v;b.profit+=v;}else{missing++;b.missing++;}
    const category=products.get(s.productId)?.category||'Uncategorised';categories.set(category,(categories.get(category)||0)+s.quantity);
    const name=s.productName||'Unnamed product';top.set(name,(top.get(name)||0)+s.quantity);
  }
  for(const e of state.expenses){if(!date(e.date)||!valid(e.amountGmd)){invalid++;continue;}if(e.date>=from&&e.date<=to)expenses+=cents(e.amountGmd);}
  for(const l of state.losses||[]){if(!date(l.date)){invalid++;continue;}if(l.date<from||l.date>to)continue;if(valid(l.costGmd))losses+=cents(l.costGmd);else missingLossCost++;}
  return {cogs:missing?null:cost/100,verifiedCogs:cost/100,verifiedProfit:profit/100,verifiedRevenue:verifiedRevenue/100,verifiedCount:count-missing,revenue:revenue/100,profit:missing?null:profit/100,margin:missing||!revenue?null:profit/revenue*100,units,count,missing,expenses:expenses/100,losses:losses/100,net:missing||missingLossCost?null:(profit-expenses-losses)/100,invalid,missingLossCost,
    categories:[...categories],top:[...top].sort((a,b)=>b[1]-a[1]).slice(0,5),buckets:[...buckets.values()].map(b=>({...b,revenue:b.revenue/100,profit:b.missing?null:b.profit/100,incomplete:invalid>0}))};
}
const periodLabel=(range)=>{const a=new Date(range.from+'T12:00:00Z'),b=new Date(range.to+'T12:00:00Z');return range.from.slice(0,7)===range.to.slice(0,7)?a.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}):a.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})+' — '+b.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};
const icon=kind=>'<svg class="performance-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+({revenue:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4"/>',cost:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7 4l10 5"/>',profit:'<path d="M4 20V12M9 20V8M14 20V4M19 20V2"/>',change:'<path d="m2 18 6-7 5 4 8-11M15 4h6v6"/>'}[kind]||'')+'</svg>';
function kpi(label,value,note,kind,extra=''){return '<article class="metric performance-kpi '+kind+'"><span class="label">'+icon(kind)+esc(label)+'</span><strong class="'+extra+'">'+esc(value)+'</strong><small>'+esc(note)+'</small></article>';}
function rowMargin(row){return row.count&&row.profit!==null&&row.revenue?row.profit/row.revenue*100:null;}
export function recordedMovement(rows,index){const current=rows[index],previous=rows[index-1];return profitMovement(current?.count&&!current.incomplete?current.profit:null,previous?.count&&!previous.incomplete?previous.profit:null);}
export function chart(rows,unit=false){
  const keys=unit?[['units','Units sold','#bf9bff']]:[['revenue','Revenue','#37d2f4'],['profit','Gross Profit','#65ed77']];
  const vals=rows.flatMap(r=>keys.map(k=>r.count?r[k[0]]:null)).filter(Number.isFinite),min=Math.min(0,...vals),max=Math.max(1,...vals),span=max-min;
  const x=i=>60+i*900/Math.max(1,rows.length-1),y=v=>205-(v-min)/span*170;
  let html='<div class="interactive-chart"><div class="chart-viewport"><svg class="trend-chart" viewBox="0 0 1000 245" role="group" aria-label="'+(unit?'Units sold':'Revenue and Gross Profit')+'; focus or tap a marker for details"><title>Actual recorded performance</title>';
  for(let i=0;i<5;i++){const v=min+span*i/4;html+='<line class="chart-grid" x1="60" x2="960" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="48" y="'+(y(v)+4)+'" text-anchor="end">'+esc(new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(v))+'</text>';}
  const labelStep=Math.ceil(rows.length/5);
  rows.forEach((r,i)=>{if(i%labelStep===0||i===rows.length-1)html+='<text class="axis-date" x="'+x(i)+'" y="232" text-anchor="middle">'+esc(r.key.length===10?r.key.slice(5):r.key)+'</text>';});
  html+='<line class="chart-cursor" data-chart-cursor x1="60" x2="60" y1="30" y2="210" hidden/>';
  for(const [key,label,color] of keys){let previous=null;rows.forEach((r,i)=>{const value=r.count?r[key]:null;if(!Number.isFinite(value))return;
    if(previous){const dx=x(i)-previous.x,gap=i-previous.i>1;html+='<path class="performance-line'+(gap?' data-gap':'')+'" d="M '+previous.x+' '+previous.y+' C '+(previous.x+dx/3)+' '+previous.y+', '+(x(i)-dx/3)+' '+y(value)+', '+x(i)+' '+y(value)+'" fill="none" stroke="'+color+'" stroke-width="3"'+(gap?' stroke-dasharray="7 6"':'')+'><title>'+(gap?'Missing-data bridge; no intermediate value inferred':'Recorded '+label)+'</title></path>';}
    const margin=rowMargin(r),text=r.key+' · Revenue '+money(r.revenue)+' · Gross Profit '+(r.profit===null?'unavailable':money(r.profit))+' · Units '+r.units+' · Gross Margin '+(margin===null?'unavailable':margin.toFixed(1)+'%');
    html+='<g class="chart-marker" role="button" tabindex="0" data-chart-point="'+r.key+'" data-point-x="'+x(i)+'" data-point-y="'+y(value)+'" aria-label="'+esc(text)+'"><circle cx="'+x(i)+'" cy="'+y(value)+'" r="15" fill="transparent"/><circle class="visible-marker" cx="'+x(i)+'" cy="'+y(value)+'" r="5.5" fill="'+color+'" stroke="#d9f8ff" stroke-width="1.5"/><title>'+esc(text)+'</title></g>';previous={x:x(i),y:y(value),i};});}
  return html+'</svg></div><div class="chart-tooltip" role="status" hidden></div></div>';
}
function bindChartDetails(root,rows){
  const byKey=new Map(rows.map(r=>[r.key,r]));let pinned=false;
  const show=(marker,floating=true)=>{
    const row=byKey.get(marker.dataset.chartPoint);if(!row)return;
    const panel=marker.closest('.chart-wide'),wrapper=marker.closest('.interactive-chart'),tooltip=wrapper.querySelector('.chart-tooltip'),margin=rowMargin(row);
    panel.querySelector('[data-chart-reading]').textContent=marker.getAttribute('aria-label');
    const movement=recordedMovement(rows,rows.findIndex(r=>r.key===row.key)),direction=panel.querySelector('.chart-direction'),comparable=movement.percent!==null||movement.label==='→ Unchanged';
    direction.className='chart-direction trend '+(comparable?movement.direction:'neutral');direction.textContent=comparable?movement.label+' vs previous recorded period · '+row.key:'Comparison unavailable';
    panel.querySelectorAll('.chart-marker').forEach(n=>n.classList.toggle('is-selected',n.dataset.chartPoint===row.key));
    panel.querySelectorAll('[data-exact-period]').forEach(n=>n.classList.toggle('is-selected',n.dataset.exactPeriod===row.key));
    const cursor=wrapper.querySelector('[data-chart-cursor]');cursor.removeAttribute('hidden');cursor.setAttribute('x1',marker.dataset.pointX);cursor.setAttribute('x2',marker.dataset.pointX);
    tooltip.innerHTML='<strong>'+esc(row.key)+'</strong><dl>'+[['Revenue',money(row.revenue)],['Gross Profit',row.profit===null?'Unavailable':money(row.profit)],['Units',row.units],['Gross Margin',margin===null?'Unavailable':margin.toFixed(1)+'%']].map(([label,v])=>'<div><dt>'+label+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
    tooltip.hidden=!floating;if(!floating)return;
    const svg=wrapper.querySelector('svg'),point=new DOMPoint(Number(marker.dataset.pointX),Number(marker.dataset.pointY)).matrixTransform(svg.getScreenCTM()),box=wrapper.getBoundingClientRect();
    tooltip.style.setProperty('--tip-x',Math.max(8,point.x-box.x+15)+'px');let top=point.y-tooltip.offsetHeight-12;if(top<box.y+8&&point.y+tooltip.offsetHeight+12<window.innerHeight-8)top=point.y+12;tooltip.style.top=(Math.max(8,Math.min(window.innerHeight-tooltip.offsetHeight-8,top))-box.y)+'px';
  };
  for(const type of ['pointerover','focusin','click'])root.addEventListener(type,event=>{const marker=event.target.closest('[data-chart-point]');if(marker){if(type==='click'&&pinned&&root.querySelector('.chart-tooltip').dataset.selected===marker.dataset.chartPoint){pinned=false;root.querySelector('.chart-tooltip').hidden=true;return;}if(type==='click')pinned=true;show(marker);root.querySelector('.chart-tooltip').dataset.selected=marker.dataset.chartPoint;}});
  root.addEventListener('pointerdown',event=>{if(!event.target.closest('[data-chart-point]')){pinned=false;root.querySelector('.chart-tooltip').hidden=true;}});
  const hideFloating=()=>{pinned=false;root.querySelector('.chart-tooltip').hidden=true;};
  root.addEventListener('wheel',hideFloating,{passive:true});root.addEventListener('touchmove',hideFloating,{passive:true});
  root.querySelector('.interactive-chart').addEventListener('pointerleave',()=>{if(!pinned)root.querySelector('.chart-tooltip').hidden=true;});
  root.addEventListener('keydown',event=>{if(event.key==='Escape'){pinned=false;root.querySelector('.chart-tooltip').hidden=true;}if(['Enter',' '].includes(event.key)&&event.target.matches('[data-chart-point]')){event.preventDefault();pinned=true;show(event.target);}});
  const last=[...root.querySelectorAll('[data-chart-point]')].at(-1);if(last)show(last,false);
}
function bars(rows){const max=Math.max(1,...rows.map(r=>r[1]));return rows.map(([label,n])=>'<div class="bar-row"><div><span>'+esc(label)+'</span><strong>'+n+' units</strong></div><div class="bar-track"><span class="purple" style="width:'+n/max*100+'%"></span></div></div>').join('')||'<p class="fine">No recorded units in this range.</p>';}
export function renderPerformance(root,state,today){
  if(state.member?.role!=='owner'){root.replaceChildren();root.hidden=true;return;}
  const preset=root.querySelector('#period-preset')?.value||'6',start=root.querySelector('#period-from')?.value,end=root.querySelector('#period-to')?.value;
  let range;try{range=periodRange(preset,today,start,end);}catch(error){root.querySelector('#period-error').textContent=error.message;return;}
  const r=summarize(state,range.from,range.to),previous=summarize(state,range.previousFrom,range.previousTo),label=periodLabel(range);
  const change=profitMovement(r.count&&!r.missing&&!r.invalid?r.profit:null,previous.count&&!previous.missing&&!previous.invalid?previous.profit:null);
  const recorded=r.buckets.filter(row=>row.count),lastIndex=r.buckets.findLastIndex(row=>row.count),movement=recordedMovement(r.buckets,lastIndex);
  const grossLabel=r.missing?'Verified Gross Profit':'Gross Profit',grossValue=r.missing?(r.verifiedCount?money(r.verifiedProfit):'Unavailable'):(r.count?money(r.profit):'—');
  const costValue=r.missing?(r.verifiedCount?money(r.verifiedCogs):'Unavailable'):(r.count?money(r.cogs):'—');
  const margin=r.missing?(r.verifiedRevenue?r.verifiedProfit/r.verifiedRevenue*100:null):r.margin;
  const stock=state.products.filter(p=>Number.isSafeInteger(p.stockQty)&&p.stockQty>0),ages=[['0–30 days',0],['31–60 days',0],['61–90 days',0],['90+ days',0],['Date unknown',0]];
  let investment=0,missingStockCost=0,balance=0;
  for(const product of stock){const age=date(product.receivedOn)?(Date.parse(today)-Date.parse(product.receivedOn))/day:-1;ages[age<0?4:age<=30?0:age<=60?1:age<=90?2:3][1]+=product.stockQty;if(valid(product.unitCostGmd))investment+=cents(product.unitCostGmd)*product.stockQty;else missingStockCost++;}
  for(const sale of state.sales)if(!sale.cancelledAt&&valid(sale.totalGmd)&&valid(sale.paidGmd))balance+=Math.max(0,cents(sale.totalGmd)-cents(sale.paidGmd));
  root.hidden=false;
  root.innerHTML='<div class="section-heading insights-heading performance-heading"><div><h1 tabindex="-1">'+icon('profit')+'Store Performance</h1><p>Business overview, profitability and sales ledger</p></div><label>Period<select id="period-preset">'+[['today','Today'],['week','This week'],['month','This month'],['3','Last 3 completed months'],['6','Last 6 completed months'],['12','Last 12 completed months'],['custom','Custom date range']].map(([v,t])=>'<option value="'+v+'" '+(v===preset?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><div class="period-custom" '+(preset==='custom'?'':'hidden')+'><label>From<input type="date" id="period-from" value="'+range.from+'" max="'+today+'"></label><label>To<input type="date" id="period-to" value="'+range.to+'" max="'+today+'"></label></div><p id="period-error" role="alert" class="danger-text"></p>'+
    '<div class="metrics insight-metrics">'+kpi('Revenue',r.count?money(r.revenue):'—','Total sales · '+label,'revenue')+kpi('Cost of Goods Sold',costValue,'Verified buying cost · '+label,'cost')+kpi(grossLabel,grossValue,(r.missing?'Verified revenue − verified COGS':'Revenue − COGS')+' · '+label,'profit',(r.missing?r.verifiedProfit:r.profit)<0?'negative':'')+kpi('Profit Change',change.percent!==null||change.label==='→ Unchanged'?change.label:'Comparison unavailable','vs. preceding equivalent period','change','change-badge '+(change.percent!==null||change.label==='→ Unchanged'?change.direction:'neutral'))+'</div>'+
    '<div class="performance-facts"><span>'+(r.missing?'Verified Gross Margin':'Gross Margin')+' <b>'+(margin===null?'Unavailable':margin.toFixed(1)+'%')+'</b></span><span>Units Sold <b>'+r.units+'</b></span><span>'+esc(range.from+' — '+range.to)+'</span></div>'+
    (r.missing?'<p class="notice">Gross profit is based only on '+r.verifiedCount+' sales with verified buying-cost data. '+r.missing+' sales are missing buying-cost information. Cost, gross profit and margin above cover verified sales only; revenue includes all valid sales. Full-period gross profit is unavailable.</p>':'')+
    '<section class="panel chart-wide mockup-chart" aria-labelledby="performance-chart-title"><div class="performance-panel-head"><div><h2 id="performance-chart-title">Revenue &amp; Gross Profit</h2><p>'+(r.buckets[0]?.key.length===10?'Daily':'Monthly')+' performance · '+esc(label)+'</p></div><div class="chart-legend"><span><i class="revenue-key"></i>Revenue</span><span><i class="profit-key"></i>Gross Profit</span></div></div>'+chart(r.buckets)+
    '<p class="selected-reading" data-chart-reading aria-live="polite">No recorded point selected.</p><div class="chart-direction trend '+(movement.percent!==null||movement.label==='→ Unchanged'?movement.direction:'neutral')+'">'+(movement.percent!==null||movement.label==='→ Unchanged'?movement.label+' vs previous recorded period':'Comparison unavailable')+'</div>'+
    '<div class="exact-heading"><span>Exact Figures</span><button type="button" class="text-button" data-show-periods aria-expanded="false">Show all periods</button></div><div class="table-wrap exact-table-wrap"><table class="exact-figures"><thead><tr><th>Period</th><th>Revenue GMD</th><th>Gross Profit GMD</th><th>Units</th><th>Gross Margin</th><th>Profit Direction</th></tr></thead><tbody>'+ (recorded.length?recorded.map(row=>{const index=r.buckets.indexOf(row),m=recordedMovement(r.buckets,index),n=rowMargin(row);return '<tr data-exact-period="'+row.key+'"><td>'+row.key+'</td><td>'+money(row.revenue)+'</td><td class="'+(row.profit<0?'negative':row.profit>0?'positive':'')+'">'+(row.profit===null?'Unavailable':money(row.profit))+'</td><td>'+row.units+'</td><td>'+(n===null?'Unavailable':n.toFixed(1)+'%')+'</td><td class="'+(m.percent!==null||m.label==='→ Unchanged'?m.direction:'neutral')+'">'+(m.percent!==null||m.label==='→ Unchanged'?m.label:'Comparison unavailable')+'</td></tr>';}).join(''):'<tr><td colspan="6" class="empty">No sales recorded in this range. <button type="button" class="text-button" data-current-month>View this month</button></td></tr>')+'</tbody></table></div><p class="chart-footnote">'+(recorded.length===1?'One recorded period; a trend needs two valid periods. ':'')+'Solid curves join recorded periods; dashed bridges span missing data without estimating it.</p></section>'+
    renderLedgerPreview(state,range)+
    '<details class="panel additional-insights"><summary>More business insights &amp; accounting notes</summary><div class="insights-grid"><section><h3>Category performance</h3>'+bars(r.categories)+'</section><section><h3>Top-selling products</h3>'+bars(r.top)+'</section><section><h3>Stock aging · units on hand</h3>'+bars(ages)+'</section><section><h3>Financial position</h3><p>Inventory investment: '+(missingStockCost?'Unavailable':money(investment/100))+'. Current outstanding balances: '+money(balance/100)+'.</p></section></div><p>Gross profit is before operating expenses and stock losses. Operating expenses in this range: '+money(r.expenses)+'. Estimated operating result: '+(r.net===null?'Unavailable':money(r.net))+'. Gross margin = gross profit ÷ revenue × 100, using verified-cost sales when costs are incomplete. Units = sale quantities; cancelled sales are excluded. Collected payments do not add to revenue. Tracker history is separate because historical sale dates/device matching are unverified.</p><p>Comparison dates: '+range.previousFrom+' — '+range.previousTo+'. Weeks start Monday; this-month comparisons use the same elapsed dates of the previous month. Other date ranges use the preceding equivalent period. Gaps indicate no records, not confirmed zero activity. Missing/invalid record count: '+r.invalid+'.</p></details>';
  root.dispatchEvent(new CustomEvent('owner-reporting-period',{bubbles:true,detail:range}));
  bindChartDetails(root.querySelector('.mockup-chart'),r.buckets);
  root.querySelector('#period-preset').addEventListener('change',()=>renderPerformance(root,state,today));
  for(const id of ['#period-from','#period-to'])root.querySelector(id).addEventListener('change',()=>renderPerformance(root,state,today));
  root.querySelector('[data-show-periods]').addEventListener('click',event=>{const expanded=root.querySelector('.exact-table-wrap').classList.toggle('show-all');event.currentTarget.setAttribute('aria-expanded',expanded);event.currentTarget.textContent=expanded?'Selected period only':'Show all periods';});
  root.querySelector('[data-current-month]')?.addEventListener('click',()=>{root.querySelector('#period-preset').value='month';renderPerformance(root,state,today);});
  root.querySelector('.performance-ledger').addEventListener('click',event=>{const receipt=event.target.closest('[data-overview-receipt]'),sale=event.target.closest('[data-overview-sale]');if(event.target.closest('[data-open-sales]')||sale)root.dispatchEvent(new CustomEvent('owner-sale-open',{bubbles:true,detail:{id:sale?.dataset.overviewSale,receipt:!!receipt,viewAll:!!event.target.closest('[data-open-sales]')}}));});
}
