/* Luoro — rent/tenant management module (shared: account + mobile + agency dashboards).
   Prereqs loaded BEFORE this file:
     • data/rentals.js  -> window.LUORO_RENT_SEED (seed data)
   Host DOM the page must provide:
     • #rentals-root                       (section body — module renders here)
     • #rent-modal-overlay / #rent-modal-title / #rent-modal-body   (add/edit modal)
     • #nav-rentals-count                  (optional — listings count badge)
   Optional: window.showToast(msg), window.t(key) (i18n). Re-renders on 'luoro:langchange'. */
(function(){
  // i18n-aware translate with English fallback (returns fb when no window.t, e.g. mobile)
  function T(k,fb){ if(!window.t) return fb; var v=window.t(k); return v===k?fb:v; }
  // delegate to the host page's toast; fall back to alert
  function showToast(m){ if(window.showToast && window.showToast!==showToast) return window.showToast(m); try{ alert(m); }catch(e){} }
var RENT_KEY = 'luoro_rentals_v2';
var RENT_NOW = '2026-06'; // demo "current month" anchor (YYYY-MM)
var RENT_SEED = window.LUORO_RENT_SEED || {properties:[],tenants:[],leases:[],payments:[],expenses:[]};
var RENT = (function(){ try { var s = JSON.parse(localStorage.getItem(RENT_KEY)); if (s && s.properties) { if(!s.expenses) s.expenses=[]; return s; } } catch(e){} return JSON.parse(JSON.stringify(RENT_SEED)); })();
var _rentTab = 'properties';
function _saveRent(){ try { localStorage.setItem(RENT_KEY, JSON.stringify(RENT)); } catch(e){} }
function _prop(id){ return RENT.properties.filter(function(p){return p.id===id;})[0] || null; }
function _ten(id){ return RENT.tenants.filter(function(t){return t.id===id;})[0] || null; }
function _lease(id){ return RENT.leases.filter(function(l){return l.id===id;})[0] || null; }
function _tenByProp(pid){ return RENT.tenants.filter(function(t){return t.propertyId===pid;})[0] || null; }
function _esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function eur(n){ return '€' + Math.round(Number(n)||0).toLocaleString('en-US'); }
function _fmtDate(iso){ if(!iso) return '—'; var d=new Date(iso+'T00:00:00'); if(isNaN(d.getTime())) return iso; var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return d.getDate()+' '+m[d.getMonth()]+' '+d.getFullYear(); }
function _todayISO(){ return new Date().toISOString().slice(0,10); }

function _expensesIn(month){ return (RENT.expenses||[]).filter(function(e){ return (e.date||'').slice(0,7)===month; }).reduce(function(s,e){ return s+(Number(e.amount)||0); }, 0); }
function rentStats(){
  var occ = RENT.properties.filter(function(p){ return p.status==='occupied' || p.status==='notice'; });
  var income = occ.reduce(function(s,p){ return s + (Number(p.monthlyRent)||0); }, 0);
  var total = RENT.properties.length;
  var vacant = RENT.properties.filter(function(p){ return p.status==='vacant'; }).length;
  var overdue = RENT.payments.filter(function(x){ return x.status==='overdue'; }).reduce(function(s,x){ return s + (Number(x.amount)||0); }, 0);
  var expiring = RENT.leases.filter(function(l){ return l.status==='ending'; }).length;
  var expenses = _expensesIn(RENT_NOW);
  return { income:income, net: income-expenses, expenses:expenses, occupancy: total ? Math.round(occ.length/total*100) : 0, occCount:occ.length, total:total, vacant:vacant, overdue:overdue, expiring:expiring };
}

function _rentBadge(label, kind){
  var map = { green:'bg-[rgba(16,185,129,0.1)] text-[#059669]', amber:'bg-[rgba(245,158,11,0.1)] text-[#d97706]', red:'bg-[rgba(239,68,68,0.1)] text-[#dc2626]', blue:'bg-[rgba(37,99,235,0.1)] text-[#2563EB]' };
  return '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full '+(map[kind]||map.blue)+'">'+_esc(label)+'</span>';
}
function _propBadge(st){ var k = st==='occupied'?'green':(st==='vacant'?'red':'amber'); return _rentBadge(T('rent.st.'+st, st.charAt(0).toUpperCase()+st.slice(1)), k); }
function _payBadge(st){ var k = st==='paid'?'green':(st==='overdue'?'red':'amber'); return _rentBadge(T('rent.pay.'+st, st.charAt(0).toUpperCase()+st.slice(1)), k); }
function _leaseBadge(st){ var k = st==='active'?'green':(st==='expired'?'red':'amber'); return _rentBadge(T('rent.ls.'+st, st.charAt(0).toUpperCase()+st.slice(1)), k); }
function _actBtn(onclick, icon, title){ var danger = icon==='delete'; return '<button title="'+_esc(title||'')+'" onclick="'+onclick+'" class="w-7 h-7 inline-flex items-center justify-center rounded-lg text-[#6b7280] dark:text-[#9ca3af] '+(danger?'hover:text-[#dc2626]':'hover:text-[#2563EB]')+' transition ml-1"><span class="material-symbols-outlined text-[18px]">'+icon+'</span></button>'; }
function _emptyRow(cols, msg){ return '<tr><td colspan="'+cols+'" class="px-5 py-10 text-center text-sm text-[#9ca3af]">'+_esc(msg)+'</td></tr>'; }

function _panelCard(title, addOnclick, addLabel, heads, rows){
  var th = heads.map(function(h,i){ return '<th class="px-5 py-3 text-'+(i===heads.length-1?'right':'left')+' text-[11px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#9ca3af]">'+h+'</th>'; }).join('');
  var add = addOnclick ? '<button onclick="'+addOnclick+'" class="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] text-white text-xs font-bold rounded-lg hover:bg-[#1d4ed8] transition"><span class="material-symbols-outlined text-sm">add</span>'+_esc(addLabel)+'</button>' : '';
  return '<div class="bg-white dark:bg-[#111] rounded-xl border border-[#e5e7eb] dark:border-[#222] overflow-hidden">'
    + '<div class="px-5 py-4 border-b border-[#e5e7eb] dark:border-[#222] flex items-center justify-between"><h3 class="text-sm font-bold">'+_esc(title)+'</h3>'+add+'</div>'
    + '<div class="overflow-x-auto"><table class="w-full"><thead><tr class="bg-[#F3F4F6] dark:bg-[#1a1a1a]">'+th+'</tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}

function _panelProperties(){
  var rows = RENT.properties.map(function(p){
    var ts = RENT.tenants.filter(function(x){ return x.propertyId===p.id; });
    var tenantCell = ts.length ? _esc(ts[0].name)+(ts.length>1?' <span class="text-[#9ca3af] text-xs">+'+(ts.length-1)+'</span>':'') : '<span class="text-[#9ca3af]">—</span>';
    var lease = RENT.leases.filter(function(l){ return l.propertyId===p.id && l.status!=='expired'; })[0];
    return '<tr class="border-t border-[#e5e7eb] dark:border-[#222]">'
      + '<td class="px-5 py-3.5"><div class="text-sm font-semibold">'+_esc(p.title)+'</div><div class="text-xs text-[#6b7280] dark:text-[#9ca3af] flex items-center gap-1 mt-0.5"><span class="material-symbols-outlined text-xs">location_on</span>'+_esc(p.address)+'</div></td>'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af]">'+_esc(p.type)+'</td>'
      + '<td class="px-5 py-3.5 text-sm font-bold text-[#2563EB] whitespace-nowrap">'+eur(p.monthlyRent)+'<span class="text-[10px] text-[#9ca3af] font-medium">/'+T('rent.mo','mo')+'</span></td>'
      + '<td class="px-5 py-3.5">'+_propBadge(p.status)+'</td>'
      + '<td class="px-5 py-3.5 text-sm">'+tenantCell+'</td>'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap">'+(lease?_fmtDate(lease.end):'—')+'</td>'
      + '<td class="px-5 py-3.5 text-right whitespace-nowrap">'+_actBtn("openRentForm('property','"+p.id+"')",'edit',T('rent.edit','Edit'))+_actBtn("rentDelete('property','"+p.id+"')",'delete',T('rent.delete','Delete'))+'</td>'
      + '</tr>';
  }).join('');
  if(!rows) rows = _emptyRow(7, T('rent.noProps','No rental properties yet — add your first one.'));
  return _panelCard(T('rent.tab.properties','Properties'), "openRentForm('property')", T('rent.addProp','Add rental'),
    [T('rent.col.property','Property'), T('rent.col.type','Type'), T('rent.col.rent','Rent'), T('rent.status','Status'), T('rent.tenant','Tenant'), T('rent.col.leaseEnds','Lease ends'), ''], rows);
}

function _panelTenants(){
  var rows = RENT.tenants.map(function(t){
    var p = t.propertyId ? _prop(t.propertyId) : null;
    var bal = RENT.payments.filter(function(x){ return x.tenantId===t.id && x.status==='overdue'; }).reduce(function(s,x){ return s+(Number(x.amount)||0); }, 0);
    var balCell = bal>0 ? '<span class="text-sm font-bold text-[#dc2626]">'+eur(bal)+'</span>' : '<span class="text-xs font-semibold text-[#059669]">'+T('rent.paidUp','Paid up')+'</span>';
    var propCell = p ? '<div class="text-sm">'+_esc(p.title)+'</div>'+(t.room?'<div class="text-[10px] text-[#9ca3af] mt-0.5">'+_esc(t.room)+(t.share?' · '+eur(t.share)+'/'+T('rent.mo','mo'):'')+'</div>':'') : '<span class="text-[#9ca3af]">—</span>';
    var guarCell = t.guarantor ? '<div class="text-sm">'+_esc(t.guarantor)+'</div>'+(t.guarantorPhone?'<div class="text-[10px] text-[#9ca3af] mt-0.5">'+_esc(t.guarantorPhone)+'</div>':'') : '<span class="text-[#9ca3af] text-xs">—</span>';
    return '<tr class="border-t border-[#e5e7eb] dark:border-[#222]">'
      + '<td class="px-5 py-3.5"><div class="text-sm font-semibold">'+_esc(t.name)+'</div><div class="text-[10px] text-[#9ca3af] mt-0.5">'+_esc(t.phone)+'</div></td>'
      + '<td class="px-5 py-3.5 text-xs text-[#6b7280] dark:text-[#9ca3af]">'+_esc(t.email)+'</td>'
      + '<td class="px-5 py-3.5">'+propCell+'</td>'
      + '<td class="px-5 py-3.5">'+guarCell+'</td>'
      + '<td class="px-5 py-3.5">'+balCell+'</td>'
      + '<td class="px-5 py-3.5 text-right whitespace-nowrap">'+_actBtn("openRentForm('tenant','"+t.id+"')",'edit',T('rent.edit','Edit'))+_actBtn("rentDelete('tenant','"+t.id+"')",'delete',T('rent.delete','Delete'))+'</td>'
      + '</tr>';
  }).join('');
  if(!rows) rows = _emptyRow(6, T('rent.noTenants','No tenants yet.'));
  return _panelCard(T('rent.tab.tenants','Tenants'), "openRentForm('tenant')", T('rent.addTenant','Add tenant'),
    [T('rent.col.tenant','Tenant'), T('rent.col.email','Email'), T('rent.col.propertyRoom','Property / Room'), T('rent.col.guarantor','Guarantor'), T('rent.col.balance','Balance'), ''], rows);
}

function _panelRentRoll(){
  var sorted = RENT.payments.slice().sort(function(a,b){ return a.dueDate < b.dueDate ? 1 : -1; });
  var rows = sorted.map(function(x){
    var t = _ten(x.tenantId), p = _prop(x.propertyId);
    var mark = x.status==='paid'
      ? '<button onclick="rentSetPaid(\''+x.id+'\',false)" class="text-xs font-bold text-[#6b7280] dark:text-[#9ca3af] hover:text-[#2563EB] transition">'+T('rent.markUnpaid','Mark unpaid')+'</button>'
      : '<button onclick="rentSetPaid(\''+x.id+'\',true)" class="text-xs font-bold text-[#2563EB] hover:text-[#1d4ed8] transition">'+T('rent.markPaid','Mark paid')+'</button>';
    var remind = x.status!=='paid' ? _actBtn("rentRemindPayment('"+x.id+"')",'notifications_active',T('rent.remindRent','Send rent reminder to tenant')) : '';
    var sub = x.status==='paid' && x.paidOn ? '<div class="text-[10px] text-[#9ca3af] mt-0.5">'+T('rent.paidOn','paid')+' '+_fmtDate(x.paidOn)+'</div>' : '';
    return '<tr class="border-t border-[#e5e7eb] dark:border-[#222]">'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap">'+_fmtDate(x.dueDate)+'</td>'
      + '<td class="px-5 py-3.5 text-sm font-medium">'+(t?_esc(t.name):'—')+'</td>'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af]">'+(p?_esc(p.title):'—')+'</td>'
      + '<td class="px-5 py-3.5 text-sm font-bold whitespace-nowrap">'+eur(x.amount)+'</td>'
      + '<td class="px-5 py-3.5">'+_payBadge(x.status)+sub+'</td>'
      + '<td class="px-5 py-3.5 text-right whitespace-nowrap">'+mark+remind+'</td>'
      + '</tr>';
  }).join('');
  if(!rows) rows = _emptyRow(6, T('rent.noPayments','No payments recorded yet.'));
  return _panelCard(T('rent.tab.rentroll','Rent roll'), '', '',
    [T('rent.col.due','Due'), T('rent.col.tenant','Tenant'), T('rent.col.property','Property'), T('rent.col.amount','Amount'), T('rent.status','Status'), ''], rows);
}

function _panelLeases(){
  var rows = RENT.leases.map(function(l){
    var t = _ten(l.tenantId), p = _prop(l.propertyId);
    var docCell = l.doc
      ? '<span class="inline-flex items-center gap-1 text-xs text-[#6b7280] dark:text-[#9ca3af]"><span class="material-symbols-outlined text-sm">description</span>'+_esc(l.doc)+'</span>'
      : '<button onclick="rentAttachDoc(\''+l.id+'\')" class="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:text-[#1d4ed8] transition"><span class="material-symbols-outlined text-sm">upload_file</span>'+T('rent.attach','Attach')+'</button>';
    var remind = l.status==='ending' ? _actBtn("rentRemind('"+l.id+"')",'notifications_active',T('rent.remind','Send renewal reminder')) : '';
    return '<tr class="border-t border-[#e5e7eb] dark:border-[#222]">'
      + '<td class="px-5 py-3.5 text-sm font-semibold">'+(p?_esc(p.title):'—')+'</td>'
      + '<td class="px-5 py-3.5 text-sm">'+(t?_esc(t.name):'—')+'</td>'
      + '<td class="px-5 py-3.5 text-xs text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap">'+_fmtDate(l.start)+' – '+_fmtDate(l.end)+'</td>'
      + '<td class="px-5 py-3.5 text-sm font-bold text-[#2563EB] whitespace-nowrap">'+eur(l.rent)+'</td>'
      + '<td class="px-5 py-3.5">'+_leaseBadge(l.status)+'</td>'
      + '<td class="px-5 py-3.5">'+docCell+'</td>'
      + '<td class="px-5 py-3.5 text-right whitespace-nowrap">'+remind+_actBtn("openRentForm('lease','"+l.id+"')",'edit',T('rent.edit','Edit'))+_actBtn("rentDelete('lease','"+l.id+"')",'delete',T('rent.delete','Delete'))+'</td>'
      + '</tr>';
  }).join('');
  if(!rows) rows = _emptyRow(7, T('rent.noLeases','No leases yet.'));
  return _panelCard(T('rent.tab.leases','Leases'), "openRentForm('lease')", T('rent.addLease','Add lease'),
    [T('rent.col.property','Property'), T('rent.col.tenant','Tenant'), T('rent.col.term','Term'), T('rent.col.rent','Rent'), T('rent.status','Status'), T('rent.col.document','Document'), ''], rows);
}

function _monthsBack(n){
  var p=RENT_NOW.split('-'), y=+p[0], m=+p[1], arr=[];
  for(var i=n-1;i>=0;i--){ var mm=m-i, yy=y; while(mm<=0){ mm+=12; yy--; } arr.push(yy+'-'+('0'+mm).slice(-2)); }
  return arr;
}
function _incomeChart(){
  var ml=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var data=_monthsBack(6).map(function(mo){
    var inM=RENT.payments.filter(function(x){ return (x.dueDate||'').slice(0,7)===mo; });
    var collected=inM.filter(function(x){ return x.status==='paid'; }).reduce(function(s,x){ return s+(+x.amount||0); },0);
    var outstanding=inM.filter(function(x){ return x.status!=='paid'; }).reduce(function(s,x){ return s+(+x.amount||0); },0);
    return { label:ml[(+mo.split('-')[1])-1], collected:collected, outstanding:outstanding, total:collected+outstanding };
  });
  var max=Math.max.apply(null, data.map(function(d){ return d.total; }).concat([1]));
  var bars=data.map(function(d){
    var ch=Math.round(d.collected/max*100), oh=Math.round(d.outstanding/max*100);
    return '<div class="flex-1 flex flex-col items-center gap-2" title="'+d.label+': '+eur(d.collected)+(d.outstanding?' + '+eur(d.outstanding)+' '+_esc(T('rent.outstanding','Outstanding')).toLowerCase():'')+'">'
      + '<div class="w-full max-w-[44px] flex flex-col justify-end" style="height:120px">'
      +   (d.outstanding? '<div class="w-full rounded-t bg-[rgba(239,68,68,0.4)]" style="height:'+oh+'%"></div>' : '')
      +   '<div class="w-full '+(d.outstanding?'':'rounded-t')+' bg-[#2563EB]" style="height:'+ch+'%"></div>'
      + '</div>'
      + '<span class="text-[10px] text-[#9ca3af]">'+d.label+'</span>'
      + '</div>';
  }).join('');
  return '<div class="bg-white dark:bg-[#111] rounded-xl border border-[#e5e7eb] dark:border-[#222] p-5 mb-6">'
    + '<div class="flex items-center justify-between mb-4"><h3 class="text-sm font-bold">'+_esc(T('rent.chartTitle','Rent collected'))+'</h3>'
    +   '<div class="flex items-center gap-3 text-[10px] text-[#6b7280] dark:text-[#9ca3af]">'
    +     '<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#2563EB]"></span>'+_esc(T('rent.collected','Collected'))+'</span>'
    +     '<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[rgba(239,68,68,0.4)]"></span>'+_esc(T('rent.outstanding','Outstanding'))+'</span>'
    +   '</div></div>'
    + '<div class="flex items-end gap-3">'+bars+'</div>'
    + '</div>';
}
function _financeTile(label, val, cls){ return '<div class="bg-[#F3F4F6] dark:bg-[#1a1a1a] rounded-xl p-4"><p class="text-[11px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#9ca3af]">'+_esc(label)+'</p><p class="text-[20px] font-extrabold mt-1 '+(cls||'')+'">'+_esc(val)+'</p></div>'; }
function _expense(id){ return (RENT.expenses||[]).filter(function(e){ return e.id===id; })[0] || null; }
function _catLabel(c){ return T('rent.cat.'+c, c.charAt(0).toUpperCase()+c.slice(1)); }
function _panelFinances(){
  var s=rentStats();
  var summary='<div class="grid grid-cols-3 gap-3 mb-5">'
    + _financeTile(T('rent.grossIncome','Gross income (mo)'), eur(s.income), 'text-[#2563EB]')
    + _financeTile(T('rent.expensesMo','Expenses (mo)'), eur(s.expenses), (s.expenses?'text-[#dc2626]':''))
    + _financeTile(T('rent.netIncome','Net income (mo)'), eur(s.net), (s.net>=0?'text-[#059669]':'text-[#dc2626]'))
    + '</div>';
  var rows=(RENT.expenses||[]).slice().sort(function(a,b){ return a.date<b.date?1:-1; }).map(function(e){
    var p=_prop(e.propertyId);
    return '<tr class="border-t border-[#e5e7eb] dark:border-[#222]">'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af] whitespace-nowrap">'+_fmtDate(e.date)+'</td>'
      + '<td class="px-5 py-3.5 text-sm">'+(p?_esc(p.title):'<span class="text-[#9ca3af]">—</span>')+'</td>'
      + '<td class="px-5 py-3.5">'+_rentBadge(_catLabel(e.category||'other'),'blue')+'</td>'
      + '<td class="px-5 py-3.5 text-sm font-bold text-[#dc2626] whitespace-nowrap">−'+eur(e.amount)+'</td>'
      + '<td class="px-5 py-3.5 text-sm text-[#6b7280] dark:text-[#9ca3af]">'+_esc(e.note||'')+'</td>'
      + '<td class="px-5 py-3.5 text-right whitespace-nowrap">'+_actBtn("openRentForm('expense','"+e.id+"')",'edit',T('rent.edit','Edit'))+_actBtn("rentDelete('expense','"+e.id+"')",'delete',T('rent.delete','Delete'))+'</td>'
      + '</tr>';
  }).join('');
  if(!rows) rows=_emptyRow(6, T('rent.noExpenses','No expenses logged yet.'));
  return summary + _panelCard(T('rent.tab.finances','Expenses'), "openRentForm('expense')", T('rent.addExpense','Add expense'),
    [T('rent.col.date','Date'), T('rent.col.property','Property'), T('rent.col.category','Category'), T('rent.col.amount','Amount'), T('rent.col.note','Note'), ''], rows);
}
function renderRentals(){
  var root = document.getElementById('rentals-root');
  if(!root) return;
  var s = rentStats();
  var navc = document.getElementById('nav-rentals-count'); if(navc) navc.textContent = RENT.properties.length;
  var tiles = [
    { label:T('rent.income','Monthly income'),  val:eur(s.income),     sub:s.occCount+' '+T('rent.occupiedLc','occupied'),       cls:'text-[#2563EB]' },
    { label:T('rent.netIncome','Net income'),    val:eur(s.net),        sub:T('rent.afterExpenses','after expenses'),             cls:(s.net>=0?'text-[#059669]':'text-[#dc2626]') },
    { label:T('rent.occupancy','Occupancy'),     val:s.occupancy+'%',   sub:s.occCount+'/'+s.total+' '+T('rent.units','units'),   cls:'' },
    { label:T('rent.vacant','Vacant'),           val:String(s.vacant),  sub:T('rent.needTenant','need a tenant'),                 cls:(s.vacant?'text-[#dc2626]':'') },
    { label:T('rent.overdue','Overdue rent'),    val:eur(s.overdue),    sub:T('rent.thisPeriod','this period'),                   cls:(s.overdue?'text-[#dc2626]':'') },
    { label:T('rent.expiring','Expiring soon'),  val:String(s.expiring),sub:T('rent.next90','leases ≤ 90 days'),                  cls:(s.expiring?'text-[#d97706]':'') }
  ];
  var tilesHtml = tiles.map(function(x){
    return '<div class="bg-white dark:bg-[#111] border border-[#e5e7eb] dark:border-[#222] rounded-xl p-4">'
      + '<p class="text-[11px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#9ca3af]">'+_esc(x.label)+'</p>'
      + '<p class="text-[22px] font-extrabold mt-1 '+(x.cls||'')+'">'+_esc(x.val)+'</p>'
      + '<p class="text-[11px] text-[#9ca3af] mt-0.5">'+_esc(x.sub)+'</p>'
      + '</div>';
  }).join('');
  var tabs = [['properties',T('rent.tab.properties','Properties')],['tenants',T('rent.tab.tenants','Tenants')],['rentroll',T('rent.tab.rentroll','Rent roll')],['leases',T('rent.tab.leases','Leases')],['finances',T('rent.tab.finances','Expenses')]];
  var tabsHtml = tabs.map(function(tb){
    var active = _rentTab===tb[0];
    return '<button onclick="switchRentTab(\''+tb[0]+'\')" class="px-3.5 py-1.5 text-sm font-semibold rounded-md transition '+(active?'bg-white dark:bg-[#111] text-[#2563EB]':'text-[#6b7280] dark:text-[#9ca3af] hover:text-[#111827] dark:hover:text-[#e5e5e5]')+'">'+_esc(tb[1])+'</button>';
  }).join('');
  var panel = _rentTab==='tenants' ? _panelTenants() : (_rentTab==='rentroll' ? _panelRentRoll() : (_rentTab==='leases' ? _panelLeases() : (_rentTab==='finances' ? _panelFinances() : _panelProperties())));
  root.innerHTML =
    '<h1 class="text-[22px] font-bold mb-1">'+_esc(T('rent.title','Rentals'))+'</h1>'
    + '<p class="text-sm text-[#6b7280] dark:text-[#9ca3af] mb-6">'+_esc(T('rent.subtitle','Manage your rental properties, tenants, leases and rent payments'))+'</p>'
    + '<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">'+tilesHtml+'</div>'
    + _incomeChart()
    + '<div class="inline-flex items-center gap-1 bg-[#F3F4F6] dark:bg-[#1a1a1a] rounded-lg p-1 mb-5">'+tabsHtml+'</div>'
    + panel;
}
window.renderRentals = renderRentals;

function switchRentTab(tab){ _rentTab = tab; renderRentals(); }
window.switchRentTab = switchRentTab;

// ── Add / edit modal ──────────────────────────────────────────────
var _rentForm = null;
function _f(label, inner){ return '<div><label class="block text-[11px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#9ca3af] mb-1.5">'+_esc(label)+'</label>'+inner+'</div>'; }
function _inp(id, val, type, ph){ return '<input id="'+id+'" type="'+(type||'text')+'" value="'+_esc(val==null?'':val)+'" placeholder="'+_esc(ph||'')+'" class="w-full h-[42px] px-3 bg-white dark:bg-[#1a1a1a] border border-[#d1d5db] dark:border-[#3a3a3a] rounded-[6px] text-sm focus:outline-none focus:border-[#6b7280] dark:focus:border-[#737373]"/>'; }
function _sel(id, opts, cur){ return '<select id="'+id+'" class="w-full h-[42px] px-3 bg-white dark:bg-[#1a1a1a] border border-[#d1d5db] dark:border-[#3a3a3a] rounded-[6px] text-sm focus:outline-none focus:border-[#6b7280] dark:focus:border-[#737373]">'+opts.map(function(o){ return '<option value="'+_esc(o[0])+'"'+(o[0]===cur?' selected':'')+'>'+_esc(o[1])+'</option>'; }).join('')+'</select>'; }
function openRentForm(type, id){
  _rentForm = { type:type, id:id||null };
  var ed = id ? (type==='property'?_prop(id):(type==='tenant'?_ten(id):(type==='expense'?_expense(id):_lease(id)))) : null;
  var title, body='';
  if(type==='tenant'){
    title = id ? T('rent.editTenant','Edit tenant') : T('rent.addTenant','Add tenant');
    var pOpts = [['', T('rent.unassigned','— Unassigned —')]].concat(RENT.properties.map(function(p){ return [p.id, p.title]; }));
    body = _f(T('rent.name','Full name'), _inp('rf-name', ed?ed.name:''))
      + _f(T('rent.email','Email'), _inp('rf-email', ed?ed.email:'', 'email'))
      + _f(T('rent.phone','Phone'), _inp('rf-phone', ed?ed.phone:''))
      + _f(T('rent.property','Property'), _sel('rf-prop', pOpts, ed?ed.propertyId:''))
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.room','Room (optional)'), _inp('rf-room', ed?ed.room:'', 'text', 'Room 1'))+_f(T('rent.share','Rent share (€/mo)'), _inp('rf-share', ed?ed.share:'', 'number'))+'</div>'
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.guarantor','Guarantor'), _inp('rf-guar', ed?ed.guarantor:''))+_f(T('rent.guarantorPhone','Guarantor phone'), _inp('rf-guarph', ed?ed.guarantorPhone:''))+'</div>';
  } else if(type==='expense'){
    title = id ? T('rent.editExpense','Edit expense') : T('rent.addExpense','Add expense');
    var epOpts = RENT.properties.map(function(p){ return [p.id, p.title]; });
    var catOpts = [['repairs',_catLabel('repairs')],['utilities',_catLabel('utilities')],['management',_catLabel('management')],['tax',_catLabel('tax')],['insurance',_catLabel('insurance')],['other',_catLabel('other')]];
    body = _f(T('rent.property','Property'), _sel('rf-eprop', epOpts, ed?ed.propertyId:(epOpts[0]&&epOpts[0][0])))
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.col.date','Date'), _inp('rf-edate', ed?ed.date:_todayISO(), 'date'))+_f(T('rent.amountEur','Amount (€)'), _inp('rf-eamt', ed?ed.amount:'', 'number'))+'</div>'
      + _f(T('rent.col.category','Category'), _sel('rf-ecat', catOpts, ed?ed.category:'repairs'))
      + _f(T('rent.col.note','Note'), _inp('rf-enote', ed?ed.note:''));
  } else if(type==='property'){
    title = id ? T('rent.editProp','Edit rental') : T('rent.addProp','Add rental');
    var stOpts = [['occupied',T('rent.st.occupied','Occupied')],['vacant',T('rent.st.vacant','Vacant')],['notice',T('rent.st.notice','Notice')]];
    body = _f(T('rent.titleLbl','Title'), _inp('rf-title', ed?ed.title:'', 'text', 'Studio · Tineretului'))
      + _f(T('rent.address','Address'), _inp('rf-addr', ed?ed.address:''))
      + _f(T('rent.type','Type'), _inp('rf-type', ed?ed.type:'', 'text', 'Studio'))
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.rentMo','Monthly rent (€)'), _inp('rf-rent', ed?ed.monthlyRent:'', 'number'))+_f(T('rent.deposit','Deposit (€)'), _inp('rf-dep', ed?ed.deposit:'', 'number'))+'</div>'
      + _f(T('rent.status','Status'), _sel('rf-status', stOpts, ed?ed.status:'vacant'));
  } else {
    title = id ? T('rent.editLease','Edit lease') : T('rent.addLease','Add lease');
    var prOpts = RENT.properties.map(function(p){ return [p.id, p.title]; });
    var teOpts = RENT.tenants.map(function(t){ return [t.id, t.name]; });
    body = _f(T('rent.property','Property'), _sel('rf-prop', prOpts, ed?ed.propertyId:(prOpts[0]&&prOpts[0][0])))
      + _f(T('rent.tenant','Tenant'), _sel('rf-tenant', teOpts, ed?ed.tenantId:(teOpts[0]&&teOpts[0][0])))
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.start','Start date'), _inp('rf-start', ed?ed.start:'', 'date'))+_f(T('rent.end','End date'), _inp('rf-end', ed?ed.end:'', 'date'))+'</div>'
      + '<div class="grid grid-cols-2 gap-3">'+_f(T('rent.rentMo','Monthly rent (€)'), _inp('rf-rent', ed?ed.rent:'', 'number'))+_f(T('rent.deposit','Deposit (€)'), _inp('rf-dep', ed?ed.deposit:'', 'number'))+'</div>';
  }
  document.getElementById('rent-modal-title').textContent = title;
  document.getElementById('rent-modal-body').innerHTML = body;
  document.getElementById('rent-modal-overlay').style.display = 'flex';
}
window.openRentForm = openRentForm;
function closeRentModal(){ var o=document.getElementById('rent-modal-overlay'); if(o) o.style.display='none'; _rentForm=null; }
window.closeRentModal = closeRentModal;
function saveRentForm(){
  if(!_rentForm) return;
  var type=_rentForm.type, id=_rentForm.id;
  function v(fid){ var el=document.getElementById(fid); return el ? String(el.value).trim() : ''; }
  if(type==='tenant'){
    if(!v('rf-name')){ showToast(T('rent.nameReq','Name is required')); return; }
    var t = id ? _ten(id) : { id:'t'+Date.now(), since:_todayISO() };
    t.name=v('rf-name'); t.email=v('rf-email'); t.phone=v('rf-phone'); t.propertyId=v('rf-prop')||null;
    t.room=v('rf-room'); t.share=Number(v('rf-share'))||0; t.guarantor=v('rf-guar'); t.guarantorPhone=v('rf-guarph');
    if(!id) RENT.tenants.push(t);
  } else if(type==='property'){
    if(!v('rf-title')){ showToast(T('rent.titleReq','Title is required')); return; }
    var p = id ? _prop(id) : { id:'p'+Date.now() };
    p.title=v('rf-title'); p.address=v('rf-addr'); p.type=v('rf-type'); p.monthlyRent=Number(v('rf-rent'))||0; p.deposit=Number(v('rf-dep'))||0; p.status=v('rf-status')||'vacant';
    if(!id) RENT.properties.push(p);
  } else if(type==='expense'){
    var e = id ? _expense(id) : { id:'e'+Date.now() };
    e.propertyId=v('rf-eprop')||null; e.date=v('rf-edate')||_todayISO(); e.amount=Number(v('rf-eamt'))||0; e.category=v('rf-ecat')||'other'; e.note=v('rf-enote');
    if(!RENT.expenses) RENT.expenses=[];
    if(!id) RENT.expenses.push(e);
  } else {
    var l = id ? _lease(id) : { id:'l'+Date.now(), status:'active', doc:'' };
    l.propertyId=v('rf-prop'); l.tenantId=v('rf-tenant'); l.start=v('rf-start'); l.end=v('rf-end'); l.rent=Number(v('rf-rent'))||0; l.deposit=Number(v('rf-dep'))||0;
    if(!id) RENT.leases.push(l);
    var lp=_prop(l.propertyId); if(lp && lp.status==='vacant') lp.status='occupied';
    var lt=_ten(l.tenantId); if(lt) lt.propertyId=l.propertyId;
  }
  _saveRent(); closeRentModal(); renderRentals();
  showToast(id ? T('rent.saved','Changes saved') : T('rent.added','Added'));
}
window.saveRentForm = saveRentForm;

// ── Actions ───────────────────────────────────────────────────────
function rentSetPaid(id, paid){
  var x = RENT.payments.filter(function(y){ return y.id===id; })[0]; if(!x) return;
  if(paid){ x.status='paid'; x.paidOn=_todayISO(); }
  else { x.paidOn=''; x.status = (x.dueDate < _todayISO()) ? 'overdue' : 'upcoming'; }
  _saveRent(); renderRentals();
  showToast(paid ? T('rent.markedPaid','Payment marked as paid') : T('rent.markedUnpaid','Payment marked as unpaid'));
}
window.rentSetPaid = rentSetPaid;
function rentRemind(id){ var l=_lease(id); var t=l?_ten(l.tenantId):null; showToast(T('rent.reminderSent','Renewal reminder sent')+(t?' · '+t.name:'')); }
window.rentRemind = rentRemind;
function rentAttachDoc(id){
  var inp=document.createElement('input'); inp.type='file'; inp.accept='.pdf,.doc,.docx,image/*';
  inp.onchange=function(){ var f=inp.files&&inp.files[0]; if(!f) return; var l=_lease(id); if(l){ l.doc=f.name; _saveRent(); renderRentals(); showToast(T('rent.docAttached','Document attached')); } };
  inp.click();
}
window.rentAttachDoc = rentAttachDoc;
function rentDelete(type, id){
  if(!window.confirm(T('rent.confirmDelete','Delete this item? This cannot be undone.'))) return;
  if(type==='property'){
    RENT.properties = RENT.properties.filter(function(p){ return p.id!==id; });
    RENT.leases = RENT.leases.filter(function(l){ return l.propertyId!==id; });
    RENT.payments = RENT.payments.filter(function(x){ return x.propertyId!==id; });
    RENT.tenants.forEach(function(t){ if(t.propertyId===id) t.propertyId=null; });
  } else if(type==='tenant'){
    RENT.tenants = RENT.tenants.filter(function(t){ return t.id!==id; });
    RENT.leases = RENT.leases.filter(function(l){ return l.tenantId!==id; });
  } else if(type==='lease'){
    RENT.leases = RENT.leases.filter(function(l){ return l.id!==id; });
  } else if(type==='expense'){
    RENT.expenses = (RENT.expenses||[]).filter(function(e){ return e.id!==id; });
  }
  _saveRent(); renderRentals(); showToast(T('rent.deleted','Deleted'));
}
window.rentDelete = rentDelete;
function rentRemindPayment(id){ var x=RENT.payments.filter(function(y){ return y.id===id; })[0]; var t=x?_ten(x.tenantId):null; showToast(T('rent.rentReminderSent','Rent reminder sent')+(t?' · '+t.name:'')); }
window.rentRemindPayment = rentRemindPayment;

window.addEventListener('luoro:langchange', function(){ try { renderRentals(); } catch(e){} });
renderRentals();
})();
