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
    categories:[...categories],top:[...top].sort((a,b)=>b[1]-a[1]).slice(0,5),buckets:[...buckets.values()].map(b=>({...b,revenue:b.revenue/100,profit:b.missing?null:b.profit/100}))};
}
function growth(n,p,eligible){return eligible && p>0 && n!==null && p!==null ? '<small class="trend '+(n>=p?'positive':'negative')+'">'+(n>=p?'↗ ':'↘ ')+((n-p)/p*100).toFixed(1)+'% vs preceding period</small>':'<small class="trend neutral">Comparison unavailable</small>';}
function card(label,value,note,trend=''){return '<article class="metric depth-card"><span class="label">'+esc(label)+'</span><strong>'+esc(value)+'</strong>'+trend+'<small>'+esc(note)+'</small></article>';}
function bars(rows){const max=Math.max(1,...rows.map(r=>r[1]));return rows.length?rows.map(([name,n])=>'<div class="bar-row"><div><span>'+esc(name)+'</span><strong>'+n+' units</strong></div><div class="bar-track"><span class="purple" style="width:'+n/max*100+'%"></span></div></div>').join(''):'<p class="chart-empty">No records in this period.</p>';}
export function chart(rows,unit=false){
  const recordedProfit=rows.filter(r=>r.count&&Number.isFinite(r.profit));
  const current=recordedProfit.at(-1),previous=recordedProfit.at(-2);
  const movement=profitMovement(current?.count?current.profit:null,previous?.count?previous.profit:null);
  const profitColour=movement.direction==='negative'?'#ff9eac':movement.direction==='positive'?'#79dfb1':'#a9b9b3';
  const keys=unit?[['units','Units sold','#c8adff']]:[['revenue','Revenue','#aacfff'],['profit','Gross profit',profitColour]];
  const values=rows.flatMap(r=>keys.map(k=>r.count?r[k[0]]:null)).filter(Number.isFinite),min=Math.min(0,...values),max=Math.max(1,...values),span=max-min;
  const x=i=>65+i*620/Math.max(1,rows.length-1),y=v=>210-(v-min)/span*170;
  let html='<div class="interactive-chart"><svg class="trend-chart" viewBox="0 0 730 250" role="group" aria-label="'+(unit?'Units sold':'Revenue and gross profit')+'; focus or tap a marker for details"><title>Recorded performance over selected period</title>';
  for(const v of [min,min+span/2,max])html+='<line class="chart-grid" x1="65" x2="685" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="55" y="'+(y(v)+4)+'" text-anchor="end">'+esc(new Intl.NumberFormat('en',{notation:'compact'}).format(v))+'</text>';
  rows.forEach((r,i)=>{if(i===0||i===rows.length-1||i%Math.ceil(rows.length/6)===0)html+='<text x="'+x(i)+'" y="240" text-anchor="middle">'+esc(r.key)+'</text>';});
  for(const [key,label,color] of keys){let prev=null;rows.forEach((r,i)=>{const v=r.count?r[key]:null;if(!Number.isFinite(v))return;
    if(prev){const dx=x(i)-prev.x,gap=i-prev.i>1;html+='<path class="performance-line'+(gap?' data-gap':'')+'" d="M '+prev.x+' '+prev.y+' C '+(prev.x+dx/3)+' '+prev.y+', '+(x(i)-dx/3)+' '+y(v)+', '+x(i)+' '+y(v)+'" fill="none" stroke="'+color+'" stroke-width="3"'+(gap?' stroke-dasharray="7 6"':'')+'><title>'+(gap?'Dashed connection spans missing records; no intermediate values inferred':'Recorded '+label+' trend')+'</title></path>';}
    const margin=r.profit===null||!r.revenue?'Unavailable':(r.profit/r.revenue*100).toFixed(1)+'%';
    const tooltip=r.key+' · Revenue '+money(r.revenue)+' · Profit '+(r.profit===null?'unavailable':money(r.profit))+' · Units '+r.units+' · Margin '+margin;
    html+='<g class="chart-marker" role="button" tabindex="0" data-chart-point="'+esc(r.key)+'" aria-label="'+esc(tooltip)+'"><circle cx="'+x(i)+'" cy="'+y(v)+'" r="13" fill="transparent"/><circle cx="'+x(i)+'" cy="'+y(v)+'" r="5" fill="'+color+'" stroke="#15131b" stroke-width="2"/><title>'+esc(tooltip)+'</title></g>';prev={x:x(i),y:y(v),i};});}
  const recorded=rows.filter(r=>r.count).length;
  const availability=recorded<2?'<p class="fine">'+(recorded?'Only one recorded period; two valid periods are needed for a trend. Choose This month for daily details.':'No sales recorded in this range.')+'</p>':'';
  return html+'</svg><div class="chart-tooltip" role="status" aria-live="polite" hidden></div></div><div class="chart-legend">'+keys.map(k=>'<span><i style="background:'+k[2]+'"></i>'+k[1]+'</span>').join('')+'</div>'+(unit?'':'<p class="trend '+movement.direction+'">'+movement.label+' · last two recorded profit points</p>')+availability+'<p class="fine chart-gap-note">Dashed connections span missing records, not estimated values. Tap or focus a marker for details.</p>';
}
function bindChartDetails(root){
  const show=event=>{const marker=event.target.closest('[data-chart-point]');if(!marker)return;const tooltip=marker.closest('.interactive-chart').querySelector('.chart-tooltip');tooltip.textContent=marker.getAttribute('aria-label');tooltip.hidden=false;};
  for(const type of ['pointerover','focusin','click'])root.addEventListener(type,show);
  root.addEventListener('keydown',event=>{if(event.key==='Escape')root.querySelectorAll('.chart-tooltip').forEach(n=>{n.hidden=true;});if(['Enter',' '].includes(event.key)&&event.target.matches('[data-chart-point]')){event.preventDefault();show(event);}});
}
function monthSummary(state,today){
  const current=summarize(state,monthStart(today),today),previous=summarize(state,monthStart(today,-1),iso(Date.parse(monthStart(today))-day));
  const range=periodRange('month',today),matched=summarize(state,range.previousFrom,range.previousTo);
  const move=profitMovement(current.count?current.profit:null,matched.count?matched.profit:null);
  return '<section class="month-profit-summary" aria-label="Current calendar month summary">'+card('Current month revenue',current.count?money(current.revenue):'—',today.slice(0,7)+' · month to date')+card('Current month profit',current.count&&current.profit!==null?money(current.profit):'Profit unavailable','Captured buying costs · month to date')+card('Previous month profit',previous.count&&previous.profit!==null?money(previous.profit):'Profit unavailable',monthStart(today,-1).slice(0,7)+' · completed month')+card('Profit change',move.label,'vs same elapsed dates last month','<small class="trend '+move.direction+'">'+'Current month to date vs prior month to same day'+'</small>')+'</section>';
}
export function renderPerformance(root,state,today){
  if(state.member?.role!=='owner'){root.replaceChildren();root.hidden=true;return;}
  const preset=root.querySelector('#period-preset')?.value||'6',start=root.querySelector('#period-from')?.value,end=root.querySelector('#period-to')?.value;
  let range;try{range=periodRange(preset,today,start,end);}catch(e){root.querySelector('#period-error').textContent=e.message;return;}
  const r=summarize(state,range.from,range.to),p=summarize(state,range.previousFrom,range.previousTo),eligible=r.count>0&&p.count>0;
  const stock=state.products.filter(p=>p.stockQty>0);let investment=0,unknownCost=0,balance=0;
  for(const p of stock){if(valid(p.unitCostGmd))investment+=cents(p.unitCostGmd)*p.stockQty;else unknownCost++;}
  for(const s of state.sales)if(valid(s.totalGmd)&&valid(s.paidGmd))balance+=Math.max(0,cents(s.totalGmd)-cents(s.paidGmd));
  const ages=[['0–30 days',0],['31–60 days',0],['61–90 days',0],['90+ days',0],['Date unknown',0]];
  for(const p of stock){const age=date(p.receivedOn)?(Date.parse(today)-Date.parse(p.receivedOn))/day:-1;ages[age<0?4:age<=30?0:age<=60?1:age<=90?2:3][1]+=p.stockQty;}
  root.hidden=false;
  root.innerHTML='<div class="section-heading insights-heading"><div><p class="eyebrow">Business intelligence · GMD</p><h2>Store performance</h2></div><label>Reporting period<select id="period-preset">'+[['today','Today'],['week','This week'],['month','This month'],['3','Last 3 completed months'],['6','Last 6 completed months'],['12','Last 12 completed months'],['custom','Custom date range']].map(([v,t])=>'<option value="'+v+'" '+(v===preset?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><div class="period-custom" '+(preset==='custom'?'':'hidden')+'><label>From<input type="date" id="period-from" value="'+range.from+'" max="'+today+'"></label><label>To<input type="date" id="period-to" value="'+range.to+'" max="'+today+'"></label></div><p id="period-error" class="danger-text" role="alert"></p><p class="fine period-caption">'+range.from+' — '+range.to+' · Compared with '+range.previousFrom+' — '+range.previousTo+'</p>'+
  '<div class="metrics insight-metrics">'+card('Total Sales',r.count?money(r.revenue):'—','Recorded revenue',growth(r.revenue,p.revenue,eligible))+card('Cost of Goods Sold',!r.count?'—':r.cogs===null?'Cost unavailable':money(r.cogs),r.missing?'Incomplete cost basis':'Selected period')+card('Units Sold',r.count?r.units:'—','Devices & accessories',growth(r.units,p.units,eligible))+card('Gross Profit',r.count&&r.profit!==null?money(r.profit):'—',r.missing?r.missing+' sales missing buying costs':'Before expenses',growth(r.profit,p.profit,eligible))+card('Gross Profit Margin',r.margin===null||!r.count?'—':r.margin.toFixed(1)+'%','Gross profit ÷ revenue × 100')+'</div>'+
  '<p class="fine chart-source">Actual dashboard records only. Missing periods are gaps, not verified zero activity. Tracker history is separate; completeness has not been verified. Comparisons use recorded totals and require records in both periods and a positive baseline. Current periods are in progress.</p>'+
  (r.missing?'<p class="notice">Profit is based on '+r.verifiedCount+' sales with verified buying-cost data. '+r.missing+' sales are missing cost information. Verified revenue '+money(r.verifiedRevenue)+'; verified cost '+money(r.verifiedCogs)+'; verified profit '+money(r.verifiedProfit)+'. Full-period profit and margin are unavailable.</p>':'')+
  '<div class="insights-grid"><section class="panel depth-card chart-wide"><h3>Revenue &amp; profit</h3><p class="fine">'+(r.buckets[0]?.key.length===10?'Daily':'Monthly')+' trend · GMD</p>'+monthSummary(state,today)+chart(r.buckets)+'<details class="chart-data"><summary>View exact figures</summary><div class="table-wrap"><table><thead><tr><th>Period</th><th>Revenue GMD</th><th>Profit GMD</th><th>Units</th><th>Margin</th><th>Profit direction</th></tr></thead><tbody>'+r.buckets.map((b,i)=>'<tr><td>'+b.key+'</td><td>'+(b.count?money(b.revenue):'No records')+'</td><td>'+(b.count?(b.profit===null?'Cost missing':money(b.profit)):'No records')+'</td><td>'+(b.count?b.units:'—')+'</td><td>'+(b.count&&b.profit!==null&&b.revenue?(b.profit/b.revenue*100).toFixed(1)+'%':'Unavailable')+'</td><td><span class="trend '+profitMovement(b.count?b.profit:null,r.buckets[i-1]?.count?r.buckets[i-1].profit:null).direction+'">'+profitMovement(b.count?b.profit:null,r.buckets[i-1]?.count?r.buckets[i-1].profit:null).label+'</span></td></tr>').join('')+'</tbody></table></div></details></section><section class="panel depth-card"><h3>Category performance</h3>'+bars(r.categories)+'</section><section class="panel depth-card"><h3>Units sold</h3>'+chart(r.buckets,true)+'</section><section class="panel depth-card"><h3>Top-selling products</h3>'+bars(r.top)+'</section><section class="panel depth-card"><h3>Stock aging · current inventory</h3>'+bars(ages)+'</section><section class="panel depth-card financial-position"><h3>Financial position</h3>'+card('Operating expenses',money(r.expenses),'Selected period')+card('Estimated operating result',r.net===null||!r.count?'—':money(r.net),'Gross profit − recorded expenses − recorded stock losses')+card('Inventory investment',unknownCost?'Incomplete':money(investment/100),'Current stock at recorded purchase cost')+card('Outstanding customer payments',money(balance/100),'All-time current unpaid balances')+'</section></div>'+
  '<details class="panel formulas"><summary>How these figures are calculated</summary><p>Revenue = sum of sale totals on their sale dates. Units = sum of sale quantities. Gross profit = revenue minus captured unit buying cost × quantity; any missing cost makes profit unknown. Margin = gross profit ÷ revenue × 100. Expenses and losses use their recorded dates. Estimated result excludes taxes, unrecorded expenses and unrecorded losses. Inventory investment = current quantity × purchase cost. Balances = sum of max(sale total − paid, 0); this is not monthly cash flow. Categories use current product classifications. Weeks start Monday. Month-to-date compares with the same elapsed dates of the prior month; completed month filters compare with the preceding calendar months.</p></details>'+
  (r.invalid||r.missingLossCost?'<p class="notice">Data quality: '+r.invalid+' invalid sale/expense/loss records excluded; '+r.missingLossCost+' losses in this period have unknown costs. No estimates were substituted.</p>':'');
  root.dispatchEvent(new CustomEvent('owner-reporting-period',{bubbles:true,detail:range}));
  bindChartDetails(root.querySelector('.insights-grid'));
  root.querySelector('#period-preset').addEventListener('change',()=>renderPerformance(root,state,today));
  for(const id of ['#period-from','#period-to'])root.querySelector(id).addEventListener('change',()=>renderPerformance(root,state,today));
}
