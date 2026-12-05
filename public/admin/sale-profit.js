// Read-only accounting over the captured sale record. Never substitute today's product/model cost.
export const validMoney = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
export const toCents = value => Math.round(value * 100);
export const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const formatGmd = value => 'GMD ' + new Intl.NumberFormat('en-GB', {maximumFractionDigits:2}).format(value);
export function saleProfit(sale) {
  const revenue = validMoney(sale.totalGmd) ? toCents(sale.totalGmd) : null;
  const quantity = Number.isSafeInteger(sale.quantity) && sale.quantity > 0 ? sale.quantity : null;
  const unitCost = validMoney(sale.unitCostGmd) ? toCents(sale.unitCostGmd) : null;
  const cost = quantity !== null && unitCost !== null && Number.isSafeInteger(quantity * unitCost) ? quantity * unitCost : null;
  const profit = cost !== null && revenue !== null ? revenue - cost : null;
  return {revenue:revenue===null?null:revenue/100,unitCost:unitCost===null?null:unitCost/100,cost:cost===null?null:cost/100,profit:profit===null?null:profit/100,margin:profit===null||!revenue?null:profit/revenue*100,
    costSource:cost===null?'Cost unavailable':'Captured sale unitCostGmd',cancelled:!!sale.cancelledAt};
}
export function profitMovement(current, previous) {
  if(!Number.isFinite(current)||!Number.isFinite(previous))return {direction:'neutral',label:'Comparison unavailable',percent:null};
  const delta=toCents(current)-toCents(previous),direction=delta>0?'positive':delta<0?'negative':'neutral';
  // A percentage against zero or a negative profit baseline would be misleading.
  const percent=previous>0?delta/toCents(previous)*100:null;
  const arrow=delta>0?'↑':delta<0?'↓':'→';
  return {direction,percent,label:delta===0?'→ Unchanged':arrow+' '+(percent===null?formatGmd(Math.abs(delta)/100)+' change; percentage unavailable':Math.abs(percent).toFixed(1)+'%')};
}
