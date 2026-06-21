/* ============================================================
 * checkout.js — Imobiro mock checkout + billing (TEST MODE)
 *
 * No backend yet, so this simulates Stripe test mode entirely
 * client-side: a Stripe-style card form, test cards, promo codes,
 * 19% Romanian VAT, processing → success/decline, and invoices
 * persisted to localStorage. When a backend exists, swap the
 * _process() body for a real Stripe PaymentIntent/Checkout call.
 *
 * USAGE (any page, after including this script):
 *   IMOBIROCheckout.open({
 *     title: 'Gold listing — 30 days',
 *     subtitle: 'Bucharest',
 *     lineItems: [{label:'Gold tier (30 days)', amount: 49}],
 *     recurring: 'mo'|'yr'|null,
 *     meta: { kind:'tier', ... },
 *     onSuccess: function(invoice){ ... }
 *   });
 *   IMOBIROCheckout.getInvoices() -> [invoice,...]   (newest first)
 *   IMOBIROCheckout.renderInvoices(elOrId)           (fills a table)
 *
 * Test cards:  4242 4242 4242 4242 = success ·
 *              4000 0000 0000 0002 = declined
 * ============================================================ */
(function (global) {
  "use strict";
  var INV_KEY = 'imobiro_invoices';
  var PM_KEY  = 'imobiro_payment_method';
  // VAT + promo codes come from the single source of truth (data/pricing.js)
  // when it's loaded on the page; these are safe fallbacks if it isn't.
  function _vat(){ return (window.IMOBIRO && IMOBIRO.pricing && typeof IMOBIRO.pricing.vatRate === 'number') ? IMOBIRO.pricing.vatRate : 0.19; }
  function _promos(){ return (window.IMOBIRO && IMOBIRO.pricing && IMOBIRO.pricing.promos) || { 'IMOBIRO10': 0.10, 'LAUNCH20': 0.20, 'WELCOME15': 0.15 }; }

  function eur(n){ return '€' + (Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2, maximumFractionDigits:2}); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function load(k,d){ try{ return JSON.parse(localStorage.getItem(k)||d); }catch(e){ return JSON.parse(d); } }
  function save(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

  function getInvoices(){ return load(INV_KEY, '[]'); }
  function addInvoice(inv){ var a=getInvoices(); a.unshift(inv); save(INV_KEY, a); return inv; }
  function getPM(){ return load(PM_KEY, 'null'); }
  function setPM(pm){ save(PM_KEY, pm); }

  // ── card helpers ───────────────────────────────────────────────────
  function digits(s){ return (s||'').replace(/\D/g,''); }
  function cardBrand(num){
    num=digits(num);
    if(/^4/.test(num)) return {name:'Visa', icon:'💳'};
    if(/^5[1-5]/.test(num) || /^2[2-7]/.test(num)) return {name:'Mastercard', icon:'💳'};
    if(/^3[47]/.test(num)) return {name:'Amex', icon:'💳'};
    return {name:'Card', icon:'💳'};
  }
  function luhn(num){ num=digits(num); var s=0,a=false; for(var i=num.length-1;i>=0;i--){var d=+num[i]; if(a){d*=2; if(d>9)d-=9;} s+=d; a=!a;} return s%10===0; }
  function fmtCard(v){ v=digits(v).slice(0,16); return v.replace(/(.{4})/g,'$1 ').trim(); }
  function fmtExp(v){ v=digits(v).slice(0,4); if(v.length>=3) return v.slice(0,2)+'/'+v.slice(2); return v; }

  // ── modal root ─────────────────────────────────────────────────────
  function root(){ var r=document.getElementById('imobiro-checkout-root'); if(!r){ r=document.createElement('div'); r.id='imobiro-checkout-root'; document.body.appendChild(r); } return r; }
  function close(){ var r=document.getElementById('imobiro-checkout-root'); if(r) r.innerHTML=''; }

  var card='relative bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-2xl w-full max-w-md shadow-2xl';
  var inputCls='w-full h-[42px] px-3 rounded-lg border border-gray-300 dark:border-[#3a3a3a] bg-gray-50 dark:bg-[#1a1a1a] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#2563EB]';
  var btnPrimary='w-full h-11 rounded-lg bg-[#2563EB] text-white text-sm font-bold hover:bg-[#1d4ed8] transition flex items-center justify-center gap-2 disabled:opacity-60';

  function open(opts){
    opts=opts||{};
    var items=opts.lineItems||[{label:opts.title||'Payment', amount:opts.amount||0}];
    var state={ promo:null, discount:0 };

    function subtotal(){ return items.reduce(function(s,i){ return s + (i.amount*(i.qty||1)); },0); }
    function totals(){
      var sub=subtotal();
      var disc=state.discount*sub;
      var net=sub-disc;
      var vat=net*_vat();
      return { sub:sub, disc:disc, net:net, vat:vat, total:net+vat };
    }
    function summaryHTML(){
      var t=totals();
      var rows=items.map(function(i){ return '<div class="flex justify-between text-sm"><span class="text-gray-600 dark:text-gray-300">'+esc(i.label)+(i.qty>1?(' × '+i.qty):'')+'</span><span class="font-semibold">'+eur(i.amount*(i.qty||1))+'</span></div>'; }).join('');
      return rows +
        (t.disc>0?'<div class="flex justify-between text-sm"><span class="text-[#059669]">Promo '+esc(state.promo)+'</span><span class="font-semibold text-[#059669]">−'+eur(t.disc)+'</span></div>':'') +
        '<div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1"><span>VAT (19%)</span><span>'+eur(t.vat)+'</span></div>'+
        '<div class="flex justify-between text-base font-extrabold mt-2 pt-2 border-t border-gray-200 dark:border-[#222]"><span>Total</span><span class="text-[#2563EB]">'+eur(t.total)+(opts.recurring?('<span class="text-xs font-medium text-gray-400">/'+(opts.recurring==='yr'?'yr':'mo')+'</span>'):'')+'</span></div>';
    }

    var html='<div class="fixed inset-0 z-[3000] flex items-center justify-center p-4">'+
      '<div class="absolute inset-0 bg-black/55" data-x="1"></div>'+
      '<div class="'+card+' max-h-[92vh] overflow-y-auto">'+
        '<div class="p-5 border-b border-gray-200 dark:border-[#222] flex items-start justify-between gap-3">'+
          '<div><div class="flex items-center gap-2"><span class="material-symbols-outlined text-[#2563EB]">lock</span><h3 class="text-base font-bold">Secure checkout</h3></div>'+
            '<p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">'+esc(opts.title||'Payment')+(opts.subtitle?(' · '+esc(opts.subtitle)):'')+'</p></div>'+
          '<button data-x="1" class="text-gray-400 hover:text-gray-700 dark:hover:text-white"><span class="material-symbols-outlined">close</span></button>'+
        '</div>'+
        '<div class="p-5">'+
          '<span class="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-[rgba(245,158,11,0.12)] text-[#d97706] mb-4"><span class="material-symbols-outlined text-[13px]">science</span>Test mode — no real charge</span>'+
          // order summary
          '<div id="co-summary" class="space-y-1.5 mb-4 p-3 rounded-lg bg-gray-50 dark:bg-black border border-gray-100 dark:border-[#1a1a1a]">'+summaryHTML()+'</div>'+
          // promo
          '<div class="flex gap-2 mb-4"><input id="co-promo" placeholder="Promo code" class="'+inputCls+'"/><button id="co-promo-btn" class="px-3 h-[42px] rounded-lg border border-gray-300 dark:border-[#3a3a3a] text-sm font-semibold text-gray-600 dark:text-gray-300 hover:border-[#2563EB] hover:text-[#2563EB] shrink-0">Apply</button></div>'+
          '<div id="co-promo-msg" class="text-xs mb-3" style="display:none"></div>'+
          // card form
          '<div class="space-y-3">'+
            '<div><label class="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1 block">Card number</label>'+
              '<div class="relative"><input id="co-num" inputmode="numeric" placeholder="4242 4242 4242 4242" class="'+inputCls+' pr-14"/><span id="co-brand" class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400"></span></div></div>'+
            '<div class="grid grid-cols-2 gap-3">'+
              '<div><label class="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1 block">Expiry</label><input id="co-exp" inputmode="numeric" placeholder="MM/YY" class="'+inputCls+'"/></div>'+
              '<div><label class="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1 block">CVC</label><input id="co-cvc" inputmode="numeric" placeholder="123" class="'+inputCls+'"/></div>'+
            '</div>'+
            '<div><label class="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1 block">Name on card</label><input id="co-name" placeholder="Ion Popescu" class="'+inputCls+'"/></div>'+
            '<label class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 cursor-pointer"><input type="checkbox" id="co-save" checked class="rounded border-gray-300 text-[#2563EB] focus:ring-0"/> Save this card for next time</label>'+
          '</div>'+
          '<div id="co-error" class="hidden mt-3 text-xs font-semibold text-[#dc2626] flex items-center gap-1"><span class="material-symbols-outlined text-sm">error</span><span id="co-error-msg"></span></div>'+
          '<button id="co-pay" class="'+btnPrimary+' mt-5"><span class="material-symbols-outlined text-base">lock</span><span id="co-pay-label">Pay '+eur(totals().total)+'</span></button>'+
          '<p class="text-[10px] text-gray-400 dark:text-gray-500 text-center mt-3">Test cards: <b>4242…</b> succeeds · <b>4000…0002</b> declines. Powered by Stripe (test).</p>'+
        '</div>'+
      '</div>'+
    '</div>';

    var r=root(); r.innerHTML=html;
    var wrap=r.firstChild;
    wrap.addEventListener('click', function(e){ if(e.target.getAttribute('data-x')) close(); });

    var num=r.querySelector('#co-num'), exp=r.querySelector('#co-exp'), cvc=r.querySelector('#co-cvc'),
        name=r.querySelector('#co-name'), brand=r.querySelector('#co-brand'),
        payLbl=r.querySelector('#co-pay-label'), errBox=r.querySelector('#co-error'), errMsg=r.querySelector('#co-error-msg');

    // prefill saved card name
    var pm=getPM(); if(pm && pm.name && name) name.value=pm.name;

    num.addEventListener('input', function(){ var c=num.selectionStart; num.value=fmtCard(num.value); brand.textContent=digits(num.value)?cardBrand(num.value).name:''; });
    exp.addEventListener('input', function(){ exp.value=fmtExp(exp.value); });
    cvc.addEventListener('input', function(){ cvc.value=digits(cvc.value).slice(0,4); });

    function refresh(){ r.querySelector('#co-summary').innerHTML=summaryHTML(); payLbl.textContent='Pay '+eur(totals().total); }

    r.querySelector('#co-promo-btn').addEventListener('click', function(){
      var code=(r.querySelector('#co-promo').value||'').trim().toUpperCase();
      var msg=r.querySelector('#co-promo-msg'); msg.style.display='block';
      var _pd=_promos()[code]; if(_pd){ state.promo=code; state.discount=_pd; msg.className='text-xs mb-3 text-[#059669] font-semibold'; msg.textContent='Code applied — '+(_pd*100)+'% off.'; }
      else { state.promo=null; state.discount=0; msg.className='text-xs mb-3 text-[#dc2626] font-semibold'; msg.textContent='Invalid code.'; }
      refresh();
    });

    function showErr(m){ errBox.classList.remove('hidden'); errMsg.textContent=m; }
    function clearErr(){ errBox.classList.add('hidden'); }

    function validate(){
      var n=digits(num.value);
      if(n.length<15) return 'Enter a valid card number.';
      if(n!=='4000000000000002' && !luhn(n) && !/^4242/.test(n)) return 'That card number looks invalid.';
      var e=digits(exp.value); if(e.length<4) return 'Enter the expiry date.';
      var mm=+e.slice(0,2), yy=2000+ +e.slice(2);
      if(mm<1||mm>12) return 'Invalid expiry month.';
      var now=new Date(); if(yy<now.getFullYear() || (yy===now.getFullYear() && mm<now.getMonth()+1)) return 'Your card has expired.';
      if(digits(cvc.value).length<3) return 'Enter the CVC.';
      if(!(name.value||'').trim()) return 'Enter the name on the card.';
      return null;
    }

    r.querySelector('#co-pay').addEventListener('click', function(){
      clearErr();
      var v=validate(); if(v){ showErr(v); return; }
      var payBtn=this; payBtn.disabled=true;
      payLbl.textContent='Processing…';
      var n=digits(num.value);
      setTimeout(function(){
        if(n==='4000000000000002'){ payBtn.disabled=false; payLbl.textContent='Pay '+eur(totals().total); showErr('Your card was declined. (test)'); return; }
        // success → build invoice
        var t=totals();
        var last4=n.slice(-4), bnd=cardBrand(n).name;
        if(r.querySelector('#co-save').checked) setPM({ brand:bnd, last4:last4, name:name.value.trim(), exp:fmtExp(exp.value) });
        var inv={
          id:'INV-'+new Date().getFullYear()+'-'+String(getInvoices().length+1).padStart(4,'0'),
          date:new Date().toISOString().slice(0,10),
          title:opts.title||'Payment', subtitle:opts.subtitle||'',
          lineItems:items.map(function(i){return {label:i.label, amount:i.amount*(i.qty||1)};}),
          subtotal:t.net, vat:t.vat, total:t.total, currency:'EUR',
          status:'paid', brand:bnd, last4:last4, recurring:opts.recurring||null, meta:opts.meta||{}
        };
        addInvoice(inv);
        _success(inv, opts);
        if(typeof opts.onSuccess==='function'){ try{ opts.onSuccess(inv); }catch(e){} }
      }, 1300);
    });

    setTimeout(function(){ num.focus(); }, 50);
  }

  function _success(inv, opts){
    var r=root();
    r.innerHTML='<div class="fixed inset-0 z-[3000] flex items-center justify-center p-4">'+
      '<div class="absolute inset-0 bg-black/55" data-x="1"></div>'+
      '<div class="'+card+' p-6 text-center">'+
        '<div class="w-14 h-14 rounded-full bg-[rgba(16,185,129,0.12)] flex items-center justify-center mx-auto mb-4"><span class="material-symbols-outlined text-[#059669]" style="font-size:32px">check_circle</span></div>'+
        '<h3 class="text-lg font-bold">Payment successful</h3>'+
        '<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">'+esc(inv.title)+' — '+eur(inv.total)+' paid with '+esc(inv.brand)+' ••••&nbsp;'+esc(inv.last4)+'.</p>'+
        '<div class="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-black border border-gray-100 dark:border-[#1a1a1a] text-left text-xs space-y-1">'+
          '<div class="flex justify-between"><span class="text-gray-500">Invoice</span><span class="font-semibold">'+esc(inv.id)+'</span></div>'+
          '<div class="flex justify-between"><span class="text-gray-500">Date</span><span class="font-semibold">'+esc(inv.date)+'</span></div>'+
          '<div class="flex justify-between"><span class="text-gray-500">Total</span><span class="font-semibold">'+eur(inv.total)+'</span></div>'+
        '</div>'+
        '<div class="flex gap-2 mt-5">'+
          '<button id="co-receipt" class="flex-1 h-10 rounded-lg border border-gray-200 dark:border-[#374151] text-sm font-bold text-gray-600 dark:text-gray-300 hover:border-[#2563EB] hover:text-[#2563EB] transition">Download receipt</button>'+
          '<button data-x="1" class="flex-1 h-10 rounded-lg bg-[#2563EB] text-white text-sm font-bold hover:bg-[#1d4ed8] transition">Done</button>'+
        '</div>'+
      '</div>'+
    '</div>';
    r.firstChild.addEventListener('click', function(e){ if(e.target.getAttribute('data-x')) close(); });
    r.querySelector('#co-receipt').addEventListener('click', function(){ downloadReceipt(inv); });
  }

  function receiptText(inv){
    var lines=['IMOBIRO.RO — RECEIPT (TEST)','='.repeat(40),'Invoice: '+inv.id,'Date: '+inv.date,'',inv.title+(inv.subtitle?(' — '+inv.subtitle):''),'-'.repeat(40)];
    inv.lineItems.forEach(function(i){ lines.push(i.label+'   '+eur(i.amount)); });
    lines.push('-'.repeat(40),'Subtotal: '+eur(inv.subtotal),'VAT (19%): '+eur(inv.vat),'TOTAL: '+eur(inv.total),'','Paid with '+inv.brand+' ****'+inv.last4,'Status: PAID','','Thank you! This is a test-mode receipt.');
    return lines.join('\n');
  }
  function downloadReceipt(inv){
    try{
      var blob=new Blob([receiptText(inv)],{type:'text/plain'});
      var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=inv.id+'.txt'; document.body.appendChild(a); a.click(); a.remove();
    }catch(e){}
  }

  // ── invoice history table renderer ─────────────────────────────────
  function renderInvoices(elOrId){
    var el=typeof elOrId==='string'?document.getElementById(elOrId):elOrId; if(!el) return;
    var invs=getInvoices();
    if(!invs.length){ el.innerHTML='<div class="text-center py-10 text-sm text-gray-500 dark:text-gray-400"><span class="material-symbols-outlined text-3xl text-gray-300 dark:text-[#333]">receipt_long</span><p class="mt-2">No invoices yet.</p></div>'; return; }
    el.innerHTML='<div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="text-left text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-[#222]">'+
      '<th class="font-semibold py-2.5 pr-3">Invoice</th><th class="font-semibold py-2.5 pr-3">Date</th><th class="font-semibold py-2.5 pr-3">Description</th><th class="font-semibold py-2.5 pr-3 text-right">Amount</th><th class="font-semibold py-2.5 pr-3">Status</th><th class="font-semibold py-2.5 text-right">Receipt</th></tr></thead><tbody>'+
      invs.map(function(inv){ return '<tr class="border-b border-gray-100 dark:border-[#1a1a1a] last:border-0">'+
        '<td class="py-3 pr-3 font-semibold whitespace-nowrap">'+esc(inv.id)+'</td>'+
        '<td class="py-3 pr-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">'+esc(inv.date)+'</td>'+
        '<td class="py-3 pr-3">'+esc(inv.title)+'</td>'+
        '<td class="py-3 pr-3 text-right font-bold whitespace-nowrap">'+eur(inv.total)+'</td>'+
        '<td class="py-3 pr-3"><span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[rgba(16,185,129,0.1)] text-[#059669]">Paid</span></td>'+
        '<td class="py-3 text-right"><button onclick=\'IMOBIROCheckout.downloadReceipt('+JSON.stringify(JSON.stringify(inv))+')\' class="text-[#2563EB] hover:underline text-xs font-semibold">Download</button></td>'+
      '</tr>'; }).join('')+'</tbody></table></div>';
  }

  global.IMOBIROCheckout = {
    open: open, close: close, getInvoices: getInvoices, renderInvoices: renderInvoices,
    getPaymentMethod: getPM, setPaymentMethod: setPM,
    downloadReceipt: function(jsonStr){ try{ downloadReceipt(typeof jsonStr==='string'?JSON.parse(jsonStr):jsonStr); }catch(e){} }
  };
})(typeof window !== 'undefined' ? window : this);
