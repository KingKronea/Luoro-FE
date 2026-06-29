/* Luoro — shared rental/tenant mock seed.
   Single source for the rent module across account + mobile + agency dashboards. */
window.LUORO_RENT_SEED = (function(){
function _genPayments(leases){
  var out=[], idc=1, months=['2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07'];
  leases.forEach(function(l){
    months.forEach(function(mo){
      var due=mo+'-01';
      if(l.start && due < (l.start.slice(0,7)+'-01')) return;
      if(l.end && due > l.end) return;
      var status='paid', paidOn=mo+'-03';
      if(mo==='2026-07'){ status='upcoming'; paidOn=''; }
      else if(mo==='2026-06'){ if(l.id==='l3'){ status='overdue'; paidOn=''; } else { paidOn='2026-06-02'; } }
      out.push({ id:'pay'+(idc++), leaseId:l.id, propertyId:l.propertyId, tenantId:l.tenantId, dueDate:due, amount:l.rent, status:status, paidOn:paidOn });
    });
  });
  return out;
}
var RENT_SEED = {
  properties: [
    { id:'p1', title:'Studio · Tineretului', address:'Tineretului, Bucharest', type:'Studio',  monthlyRent:380, deposit:380, status:'occupied' },
    { id:'p2', title:'2-Room · Floreasca',   address:'Floreasca, Bucharest',   type:'2 rooms', monthlyRent:650, deposit:650, status:'occupied' },
    { id:'p3', title:'1-Room · Centru',       address:'Centru, Cluj-Napoca',    type:'1 room',  monthlyRent:500, deposit:500, status:'notice'   },
    { id:'p4', title:'Studio · Mărăști',      address:'Mărăști, Cluj-Napoca',   type:'Studio',  monthlyRent:420, deposit:0,   status:'vacant'   }
  ],
  tenants: [
    { id:'t1', name:'Andrei Popescu', email:'andrei.popescu@email.com', phone:'+40 721 111 222', propertyId:'p1', since:'2024-09-01' },
    { id:'t2', name:'Maria Ionescu',  email:'maria.ionescu@email.com',  phone:'+40 722 333 444', propertyId:'p2', since:'2025-03-15' },
    { id:'t3', name:'Alex Dumitru',   email:'alex.dumitru@email.com',   phone:'+40 723 555 666', propertyId:'p3', since:'2025-09-20' }
  ],
  leases: [
    { id:'l1', propertyId:'p1', tenantId:'t1', start:'2024-09-01', end:'2027-08-31', rent:380, deposit:380, status:'active', doc:'contract-tineretului.pdf' },
    { id:'l2', propertyId:'p2', tenantId:'t2', start:'2025-03-15', end:'2027-03-14', rent:650, deposit:650, status:'active', doc:'contract-floreasca.pdf' },
    { id:'l3', propertyId:'p3', tenantId:'t3', start:'2025-09-20', end:'2026-07-15', rent:500, deposit:500, status:'ending', doc:'' }
  ],
  payments: [
    { id:'pay1', leaseId:'l1', propertyId:'p1', tenantId:'t1', dueDate:'2026-06-01', amount:380, status:'paid',     paidOn:'2026-06-02' },
    { id:'pay2', leaseId:'l2', propertyId:'p2', tenantId:'t2', dueDate:'2026-06-01', amount:650, status:'paid',     paidOn:'2026-06-01' },
    { id:'pay3', leaseId:'l3', propertyId:'p3', tenantId:'t3', dueDate:'2026-06-01', amount:500, status:'overdue',  paidOn:'' },
    { id:'pay4', leaseId:'l1', propertyId:'p1', tenantId:'t1', dueDate:'2026-07-01', amount:380, status:'upcoming', paidOn:'' },
    { id:'pay5', leaseId:'l2', propertyId:'p2', tenantId:'t2', dueDate:'2026-07-01', amount:650, status:'upcoming', paidOn:'' },
    { id:'pay6', leaseId:'l3', propertyId:'p3', tenantId:'t3', dueDate:'2026-07-01', amount:500, status:'upcoming', paidOn:'' }
  ]
};
// ── augment seed: student roommates (per-room + guarantor), expenses, generated payment history ──
RENT_SEED.properties.push({ id:'p5', title:'3-Room flat · Grozăvești', address:'Grozăvești, Bucharest', type:'3 rooms (per room)', monthlyRent:900, deposit:900, status:'occupied' });
(function(){ var t3=RENT_SEED.tenants.filter(function(t){return t.id==='t3';})[0]; if(t3){ t3.guarantor='Dan Dumitru (parent)'; t3.guarantorPhone='+40 730 222 111'; } })();
RENT_SEED.tenants.push(
  { id:'t4', name:'Ioana Marin',    email:'ioana.marin@email.com',    phone:'+40 724 777 888', propertyId:'p5', since:'2025-10-01', room:'Room 1', share:300, guarantor:'Elena Marin (parent)',     guarantorPhone:'+40 730 111 000' },
  { id:'t5', name:'Vlad Georgescu', email:'vlad.georgescu@email.com', phone:'+40 725 999 000', propertyId:'p5', since:'2025-10-01', room:'Room 2', share:300, guarantor:'Mihai Georgescu (parent)', guarantorPhone:'+40 731 222 333' },
  { id:'t6', name:'Diana Stan',     email:'diana.stan@email.com',     phone:'+40 726 444 555', propertyId:'p5', since:'2025-10-01', room:'Room 3', share:300, guarantor:'Radu Stan (parent)',       guarantorPhone:'+40 732 444 666' }
);
RENT_SEED.leases.push({ id:'l4', propertyId:'p5', tenantId:'t4', start:'2025-10-01', end:'2026-06-30', rent:900, deposit:900, status:'ending', doc:'contract-grozavesti.pdf' });
RENT_SEED.expenses = [
  { id:'e1', propertyId:'p3', date:'2026-06-02', category:'repairs',    amount:200, note:'Boiler repair' },
  { id:'e2', propertyId:'p2', date:'2026-06-08', category:'repairs',    amount:120, note:'Plumbing fix' },
  { id:'e3', propertyId:'p1', date:'2026-06-15', category:'utilities',  amount:60,  note:'Shared utilities' },
  { id:'e4', propertyId:'p5', date:'2026-05-20', category:'management',  amount:90,  note:'Cleaning between tenants' }
];
RENT_SEED.payments = _genPayments(RENT_SEED.leases);
  return RENT_SEED;
})();
