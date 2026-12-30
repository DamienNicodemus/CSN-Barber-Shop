const SERVICES=[
  {id:'cut',name:'Classic Haircut',desc:'15 mins • includes styling',price:20,min:30},
  {id:'combo',name:'Haircut & Beard Trim',desc:'45 mins • trim your moustache',price:30,min:45}
];
const BARBERS=[{id:'Rusdi',name:'Rusdi',tag:'Ru'},{id:'Fuad',name:'Fuad',tag:'Fu'},{id:'Emuts',name:'Emuts',tag:'Em'}];
const TIMES=['09:00 AM','10:30 AM','12:00 PM','01:30 PM','03:00 PM','04:00 PM'];
const STAFF=[{email:'staff@gmail.com',pass:'staff123',name:'Staff'}];

const $=id=>document.getElementById(id);
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
let mem={users:[],bookings:[],session:null};
const db={
  users:()=>store.get('cb_users',mem.users),
  saveUsers:u=>{mem.users=u;store.set('cb_users',u)},
  bookings:()=>store.get('cb_bookings',mem.bookings),
  saveBookings:b=>{mem.bookings=b;store.set('cb_bookings',b)},
  session:()=>store.get('cb_session',mem.session),
  saveSession:s=>{mem.session=s;store.set('cb_session',s)}
};

const money=n=>'RM'+n.toFixed(2);
const fmtDate=d=>d?d.split('-').reverse().join('/'):'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());

const st=Object.assign({svc:'cut',barber:'any',date:iso,time:'',pay:'cash'},store.get('cb_draft',{}));
if(!st.date||st.date<iso){st.date=iso;st.time=''}
st.role='customer'; st.register=false;
function saveDraft(){const {svc,barber,date,time,pay}=st;store.set('cb_draft',{svc,barber,date,time,pay})}

function freeBarbers(date,time){
  const taken=db.bookings().filter(b=>b.date===date&&b.time===time).map(b=>b.barberId);
  return BARBERS.filter(b=>!taken.includes(b.id));
}
function isOpen(time){
  if(!st.date)return false;
  const free=freeBarbers(st.date,time);
  return st.barber==='any'?free.length>0:free.some(b=>b.id===st.barber);
}

let refreshPage=()=>{};

const PAGE=document.body.dataset.page;
const NAV=[['availability','Check Availability'],['services','Services'],['products','Our Products'],['contact','Contact Us'],['feedback','Feedback']];
const navLinks=()=>NAV.map(([p,label])=>`<a href="${p}.html" class="hover:text-amber-500${p===PAGE?' text-amber-500':''}"${p===PAGE?' aria-current="page"':''}>${label}</a>`).join('');

document.body.insertAdjacentHTML('afterbegin',`
<header class="sticky top-0 z-30 bg-black/80 backdrop-blur border-b border-neutral-800">
  <div class="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
    <a href="index.html" class="text-xl font-bold tracking-wide">CSN<span class="text-xl text-amber-500">CUT</span></a>
    <nav class="hidden lg:flex gap-6 text-sm text-neutral-300">${navLinks()}</nav>
    <div class="flex items-center gap-2 text-sm">
      <span id="who" class="hidden md:inline text-neutral-400"></span>
      <button id="btnDash" class="hidden px-3 py-1.5 rounded-md border border-neutral-700 hover:border-amber-500">Dashboard</button>
      <button id="btnAuth" class="px-3 py-1.5 rounded-md border border-neutral-700 hover:border-amber-500">Log in</button>
      <a href="services.html" class="px-3 py-1.5 rounded-md bg-amber-500 text-black font-semibold hover:bg-amber-400">Book Appointment</a>
    </div>
  </div>
  <nav class="lg:hidden flex flex-wrap justify-center gap-x-4 gap-y-1 px-4 pb-2 text-xs text-neutral-300">${navLinks()}</nav>
</header>`);

document.body.insertAdjacentHTML('beforeend',`
<footer class="text-center text-xs text-neutral-500 pb-10">© 2026 CSNCUT. All rights reserved.</footer>

<div id="authModal" class="hidden fixed inset-0 z-40 bg-black/70 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Log in">
  <div class="card w-full max-w-sm p-5">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-bold" id="authTitle">Log in</h2>
      <button id="authClose" class="text-neutral-400 hover:text-white" aria-label="Close">✕</button>
    </div>
    <div class="grid grid-cols-2 gap-1 bg-black rounded-lg p-1 mb-4 text-sm">
      <button id="tabCust" class="py-2 rounded-md">Customer</button>
      <button id="tabStaff" class="py-2 rounded-md">Staff</button>
    </div>
    <div class="space-y-3">
      <input id="aName" class="inp hidden" placeholder="Full name" autocomplete="name">
      <input id="aUser" class="inp" placeholder="Email" autocomplete="username">
      <input id="aPass" type="password" class="inp" placeholder="Password" autocomplete="current-password">
      <p id="authMsg" class="text-sm text-red-400 min-h-5" role="alert"></p>
      <button id="authGo" class="w-full py-2.5 rounded-md bg-amber-500 text-black font-bold hover:bg-amber-400">Log in</button>
      <button id="authSwitch" class="w-full text-sm text-neutral-400 hover:text-white">New customer? Create an account</button>
      <p id="staffHint" class="hidden text-xs text-neutral-500">Demo staff login: staff@gmail.com / staff123</p>
    </div>
  </div>
</div>

<div id="dashModal" class="hidden fixed inset-0 z-40 bg-black/70 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Dashboard">
  <div class="card w-full max-w-2xl p-5 max-h-[85vh] overflow-y-auto">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-bold" id="dashTitle"></h2>
      <button id="dashClose" class="text-neutral-400 hover:text-white" aria-label="Close">✕</button>
    </div>
    <div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-left text-neutral-400"><tr id="dashHead"></tr></thead><tbody id="dashBody"></tbody></table></div>
    <p id="dashEmpty" class="hidden text-neutral-400 text-sm py-4">No bookings yet. Pick a slot to book your first appointment.</p>
  </div>
</div>

<div id="staffView" class="hidden fixed inset-0 z-50 bg-neutral-950 overflow-y-auto">
  <div class="max-w-5xl mx-auto p-4">
    <div class="flex items-center justify-between mb-5">
      <h2 class="text-xl font-bold">Staff <span class="text-amber-500">Dashboard</span></h2>
      <div class="flex gap-2 text-sm">
        <button id="sfSite" class="px-3 py-1.5 rounded-md border border-neutral-700 hover:border-amber-500">View site</button>
        <button id="sfOut" class="px-3 py-1.5 rounded-md bg-amber-500 text-black font-semibold">Log out</button>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-3 mb-5">
      <div class="card p-4"><p class="text-xs text-neutral-400">Total bookings</p><p id="stTotal" class="text-2xl font-bold">0</p></div>
      <div class="card p-4"><p class="text-xs text-neutral-400">Today</p><p id="stToday" class="text-2xl font-bold">0</p></div>
      <div class="card p-4"><p class="text-xs text-neutral-400">Revenue</p><p id="stRev" class="text-2xl font-bold text-amber-500">RM0.00</p></div>
    </div>
    <div class="card p-4">
      <div class="grid sm:grid-cols-4 gap-3 mb-4">
        <input id="sfQ" class="inp sm:col-span-2" placeholder="Search name, phone or service">
        <select id="sfBar" class="inp"></select>
        <div class="flex gap-2"><input id="sfDate" type="date" class="inp"><button id="sfClear" class="px-3 rounded-md border border-neutral-700 text-sm hover:border-amber-500">Clear</button></div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-neutral-400"><tr>
            <th class="py-2 pr-3 font-normal">Date</th><th class="pr-3 font-normal">Time</th><th class="pr-3 font-normal">Barber</th><th class="pr-3 font-normal">Service</th><th class="pr-3 font-normal">Customer</th><th class="pr-3 font-normal">Phone</th><th class="pr-3 font-normal">Total</th><th class="pr-3 font-normal">Payment</th><th></th>
          </tr></thead>
          <tbody id="sfBody"></tbody>
        </table>
      </div>
      <p id="sfEmpty" class="hidden text-neutral-400 text-sm py-4">No bookings match.</p>
    </div>
  </div>
</div>

<div id="receiptModal" class="hidden fixed inset-0 z-[60] bg-black/70 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Receipt">
  <div id="receiptCard" class="card w-full max-w-sm p-5 max-h-[90vh] overflow-y-auto">
    <div id="receiptBody"></div>
    <div class="no-print grid grid-cols-2 gap-2 mt-5">
      <button id="rcptPrint" class="py-2.5 rounded-md bg-amber-500 text-black font-semibold hover:bg-amber-400 text-sm">Print / Save PDF</button>
      <button id="rcptClose" class="py-2.5 rounded-md border border-neutral-700 hover:border-amber-500 text-sm">Close</button>
    </div>
  </div>
</div>`);

function renderAuth(){
  const u=db.session();
  $('btnAuth').textContent=u?'Log out':'Log in';
  $('btnDash').classList.toggle('hidden',!u);
  $('btnDash').textContent=u&&u.role==='staff'?'Staff dashboard':'My bookings';
  $('who').textContent=u?`${u.name} (${u.role})`:'';
  $('who').classList.toggle('hidden',!u);
  if(u&&u.role==='customer'&&$('cName')&&!$('cName').value)$('cName').value=u.name;
  document.dispatchEvent(new Event('authchange'));
}
function openAuth(){ $('authMsg').textContent=''; setRole(st.role); $('authModal').classList.remove('hidden'); $('aUser').focus(); }
function closeAuth(){ $('authModal').classList.add('hidden'); }
function setRole(r){
  $('authMsg').textContent='';
  st.role=r; if(r==='staff')st.register=false;
  const on='bg-amber-500 text-black font-semibold', off='text-neutral-400';
  $('tabCust').className='py-2 rounded-md '+(r==='customer'?on:off);
  $('tabStaff').className='py-2 rounded-md '+(r==='staff'?on:off);
  $('aName').classList.toggle('hidden',!(r==='customer'&&st.register));
  $('authSwitch').classList.toggle('hidden',r==='staff');
  $('staffHint').classList.toggle('hidden',r!=='staff');
  $('authTitle').textContent=r==='staff'?'Staff log in':(st.register?'Create customer account':'Customer log in');
  $('authGo').textContent=st.register&&r==='customer'?'Create account':'Log in';
  $('authSwitch').textContent=st.register?'Already have an account? Log in':'New customer? Create an account';
}
function authSubmit(){
  const email=$('aUser').value.trim().toLowerCase(), pass=$('aPass').value, name=$('aName').value.trim();
  const err=m=>{$('authMsg').textContent=m};
  if(!email||!pass)return err('Enter your email and password.');
  if(st.role==='staff'){
    const s=STAFF.find(x=>x.email===email&&x.pass===pass);
    if(!s)return err('Staff email or password is incorrect.');
    db.saveSession({role:'staff',name:s.name,email});
  }else if(st.register){
    if(!name)return err('Enter your full name.');
    if(pass.length<6)return err('Password must be at least 6 characters.');
    const users=db.users();
    if(users.some(u=>u.email===email))return err('That email already has an account. Log in instead.');
    users.push({email,pass,name}); db.saveUsers(users);
    db.saveSession({role:'customer',name,email});
  }else{
    const u=db.users().find(x=>x.email===email&&x.pass===pass);
    if(!u)return err('Email or password is incorrect.');
    db.saveSession({role:'customer',name:u.name,email});
  }
  $('aPass').value=''; closeAuth(); renderAuth(); refreshPage();
  if(db.session().role==='staff')openDash();
}
function logout(){ db.saveSession(null); if($('cName'))$('cName').value=''; renderAuth(); closeDash(); closeStaff(); closeReceipt(); }

const payShort=b=>b.payMethod?(b.paid?'Paid':'Pay at shop'):'—';
const rowActions=b=>`<td class="whitespace-nowrap"><button data-receipt="${b.id}" class="text-amber-500 hover:text-amber-400 text-xs mr-3">Receipt</button><button data-cancel="${b.id}" class="text-red-400 hover:text-red-300 text-xs">Cancel</button></td>`;
function openDash(){
  const u=db.session(); if(!u)return;
  if(u.role==='staff'){openStaff();return}
  const list=db.bookings().filter(b=>b.email===u.email).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  $('dashTitle').textContent='My bookings';
  $('dashHead').innerHTML=['Date','Time','Barber','Service','Total','Payment',''].map(h=>`<th class="py-2 pr-3 font-normal">${h}</th>`).join('');
  $('dashBody').innerHTML=list.map(b=>`<tr class="border-t border-neutral-800"><td class="py-2 pr-3">${fmtDate(b.date)}</td><td class="pr-3">${esc(b.time)}</td><td class="pr-3">${esc(b.barberName)}</td><td class="pr-3">${esc(b.service)}</td><td class="pr-3">${money(b.price)}</td><td class="pr-3">${esc(payShort(b))}</td>${rowActions(b)}</tr>`).join('');
  $('dashEmpty').classList.toggle('hidden',list.length>0);
  $('dashModal').classList.remove('hidden');
}
function closeDash(){ $('dashModal').classList.add('hidden'); }

const viewingSite=v=>{try{if(v===undefined)return sessionStorage.getItem('cb_viewsite')==='1';sessionStorage.setItem('cb_viewsite',v?'1':'0')}catch(e){return false}};
function openStaff(){
  viewingSite(false);
  if(!$('sfBar').options.length)$('sfBar').innerHTML='<option value="all">All barbers</option>'+BARBERS.map(b=>`<option value="${b.id}">${b.name}</option>`).join('');
  $('staffView').classList.remove('hidden'); renderStaff();
}
function closeStaff(){ $('staffView').classList.add('hidden'); }
function renderStaff(){
  const q=$('sfQ').value.trim().toLowerCase(), bar=$('sfBar').value||'all', d=$('sfDate').value;
  const all=db.bookings().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const list=all.filter(b=>(bar==='all'||b.barberId===bar)&&(!d||b.date===d)&&(!q||(b.name+b.phone+b.service).toLowerCase().includes(q)));
  $('stTotal').textContent=all.length;
  $('stToday').textContent=all.filter(b=>b.date===iso).length;
  $('stRev').textContent=money(all.reduce((s,b)=>s+b.price,0));
  $('sfBody').innerHTML=list.map(b=>`<tr class="border-t border-neutral-800"><td class="py-2 pr-3">${fmtDate(b.date)}</td><td class="pr-3">${esc(b.time)}</td><td class="pr-3">${esc(b.barberName)}</td><td class="pr-3">${esc(b.service)}</td><td class="pr-3">${esc(b.name)}</td><td class="pr-3">${esc(b.phone)}</td><td class="pr-3">${money(b.price)}</td><td class="pr-3">${esc(payShort(b))}</td>${rowActions(b)}</tr>`).join('');
  $('sfEmpty').classList.toggle('hidden',list.length>0);
}

const recNo=b=>b.receiptNo||('CSN-'+String(b.id).slice(-6));
function showReceipt(b){
  const row=(k,v)=>`<div class="rcpt-row"><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  const issued=b.createdAt?new Date(b.createdAt):new Date(b.id);
  const issuedTxt=issued.toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur'})+' '+issued.toLocaleTimeString('en-GB',{timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',minute:'2-digit'});
  const paid=!!b.paid;
  const badge=b.payMethod?`<span class="paid-badge ${paid?'text-green-400 border-green-700':'text-amber-500 border-amber-700'}">${paid?'PAID':'PAY AT SHOP'}</span>`:'';
  $('receiptBody').innerHTML=`
    <div class="text-center">
      <p class="text-xl font-bold tracking-wide">CSN<span class="text-amber-500">CUT</span></p>
      <p class="text-xs text-neutral-400">Barber Shop · Kota Samarahan, 94300 Sarawak</p>
      <p class="text-xs text-neutral-400">+6011 1258 0241 · hello@csncut.com</p>
      <p class="mt-3 text-sm font-semibold tracking-widest">RECEIPT</p>
    </div>
    <div class="rcpt-sep"></div>
    <dl>${row('Receipt no.',recNo(b))}${row('Issued',issuedTxt)}${row('Customer',b.name)}${row('Phone',b.phone)}</dl>
    <div class="rcpt-sep"></div>
    <dl>${row('Service',b.service)}${row('Barber',b.barberName)}${row('Appointment',fmtDate(b.date)+', '+b.time)}</dl>
    <div class="rcpt-sep"></div>
    <dl>${row('Subtotal',money(b.price))}${row('Tax','RM0.00')}</dl>
    <div class="rcpt-row" style="font-weight:700;font-size:1rem"><dt style="color:inherit">Total</dt><dd>${money(b.price)}</dd></div>
    <div class="rcpt-sep"></div>
    <dl>${row('Payment method',b.payMethod||'Not recorded')}</dl>
    <div class="text-center mt-3">${badge}</div>
    <p class="text-center text-xs text-neutral-500 mt-4">Thank you for choosing CSNCUT. Please arrive 5 minutes early.</p>`;
  $('receiptModal').classList.remove('hidden');
}
function closeReceipt(){ $('receiptModal').classList.add('hidden'); }

['sfQ','sfBar','sfDate'].forEach(id=>$(id).addEventListener('input',renderStaff));
$('sfClear').onclick=()=>{$('sfQ').value='';$('sfBar').value='all';$('sfDate').value='';renderStaff()};
$('sfSite').onclick=()=>{viewingSite(true);closeStaff()};
$('sfOut').onclick=()=>{closeStaff();logout()};
$('rcptClose').onclick=closeReceipt;
$('rcptPrint').onclick=()=>window.print();
$('btnAuth').onclick=()=>db.session()?logout():openAuth();
$('btnDash').onclick=openDash;
$('authClose').onclick=closeAuth; $('dashClose').onclick=closeDash;
$('tabCust').onclick=()=>setRole('customer'); $('tabStaff').onclick=()=>setRole('staff');
$('authSwitch').onclick=()=>{st.register=!st.register;setRole('customer')};
$('authGo').onclick=authSubmit;
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-cancel],[data-receipt]'); if(!t)return;
  if(t.dataset.receipt){
    const bk=db.bookings().find(x=>String(x.id)===t.dataset.receipt);
    if(bk)showReceipt(bk);
  }
  if(t.dataset.cancel){
    db.saveBookings(db.bookings().filter(b=>String(b.id)!==t.dataset.cancel));
    const u=db.session(); if(u&&u.role==='staff')renderStaff(); else openDash();
    refreshPage();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!$('receiptModal').classList.contains('hidden')){closeReceipt();return}
    closeAuth();closeDash();
  }
  if(e.key==='Enter'&&!$('authModal').classList.contains('hidden')&&e.target.tagName!=='BUTTON')authSubmit();
});

renderAuth();
if(db.session()&&db.session().role==='staff'&&!viewingSite())openStaff();
