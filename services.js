const PAYMENTS=[
  {id:'cash',name:'Pay at shop',sub:'Cash on arrival',icon:'💵'},
  {id:'card',name:'Card',sub:'Debit / credit',icon:'💳'},
  {id:'fpx',name:'Online banking',sub:'FPX',icon:'🏦'},
  {id:'tng',name:"Touch 'n Go",sub:'eWallet / DuitNow QR',icon:'📱'}
];
const BANKS=['Maybank2u','CIMB Clicks','Public Bank','RHB Now','Bank Islam','Hong Leong Connect','AmOnline','Bank Rakyat'];

function renderStatic(){
  $('services').innerHTML=SERVICES.map(s=>`<button type="button" data-svc="${s.id}" class="opt text-left border border-neutral-800 rounded-xl p-3 flex justify-between items-center"><span><span class="block font-semibold">${s.name}</span><span class="text-xs text-neutral-400">${s.desc}</span></span><span class="text-right"><span class="block font-bold text-amber-500">${money(s.price)}</span><span class="dot"></span></span></button>`).join('');
  $('barbers').innerHTML=[{id:'any',name:'Any',tag:'★'}].concat(BARBERS).map(b=>`<button type="button" data-bar="${b.id}" class="opt border border-neutral-800 rounded-xl p-3 text-center"><span class="block mx-auto w-9 h-9 rounded-full bg-neutral-800 grid place-items-center text-amber-500 text-sm mb-1">${b.tag}</span><span class="block text-sm">${b.name}</span><span class="dot mt-1"></span></button>`).join('');
  $('payOpts').innerHTML=PAYMENTS.map(p=>`<button type="button" data-pay="${p.id}" class="opt border border-neutral-800 rounded-xl p-3 text-center"><span class="block text-xl" aria-hidden="true">${p.icon}</span><span class="block text-sm font-semibold mt-1">${p.name}</span><span class="block text-xs text-neutral-400">${p.sub}</span><span class="dot mt-2"></span></button>`).join('');
}

function renderPay(){
  const note='<p class="text-xs text-neutral-500 mt-2">Demo checkout: no real payment is processed and card details are never saved.</p>';
  let h='';
  if(st.pay==='cash'){
    h=`<p class="text-sm text-neutral-400">Pay in cash at the shop after your appointment. Your receipt will show as <span class="text-amber-500">Unpaid – pay at shop</span>.</p>`;
  }else if(st.pay==='card'){
    h=`<div class="grid grid-cols-2 gap-2">
      <input id="cardNo" class="inp col-span-2" placeholder="Card number" inputmode="numeric" autocomplete="cc-number" maxlength="23">
      <input id="cardExp" class="inp" placeholder="MM/YY" inputmode="numeric" autocomplete="cc-exp" maxlength="5">
      <input id="cardCvv" class="inp" placeholder="CVV" type="password" inputmode="numeric" autocomplete="cc-csc" maxlength="4">
    </div>${note}`;
  }else if(st.pay==='fpx'){
    h=`<label class="text-sm text-neutral-400">Select your bank
      <select id="fpxBank" class="inp mt-1">${BANKS.map(b=>`<option>${b}</option>`).join('')}</select></label>${note}`;
  }else{
    h=`<p class="text-sm text-neutral-400">After you confirm, pay with your Touch 'n Go eWallet or any DuitNow QR app.</p>${note}`;
  }
  $('payExtra').innerHTML=h;
  const c=$('cardNo');
  if(c)c.addEventListener('input',()=>{const d=c.value.replace(/\D/g,'').slice(0,19);c.value=d.replace(/(.{4})/g,'$1 ').trim()});
  const x=$('cardExp');
  if(x)x.addEventListener('input',()=>{let d=x.value.replace(/\D/g,'').slice(0,4);if(d.length>2)d=d.slice(0,2)+'/'+d.slice(2);x.value=d});
}

function render(){
  if(st.time&&!isOpen(st.time))st.time='';
  document.querySelectorAll('[data-svc]').forEach(e=>e.classList.toggle('sel',e.dataset.svc===st.svc));
  document.querySelectorAll('[data-bar]').forEach(e=>e.classList.toggle('sel',e.dataset.bar===st.barber));
  document.querySelectorAll('[data-pay]').forEach(e=>e.classList.toggle('sel',e.dataset.pay===st.pay));
  const s=SERVICES.find(x=>x.id===st.svc);
  $('sSvc').textContent=s.name;
  $('sBar').textContent=st.barber==='any'?'Any available':BARBERS.find(b=>b.id===st.barber).name;
  $('sWhen').textContent=st.time?fmtDate(st.date)+', '+st.time:'Not selected';
  $('pickTime').textContent=st.time?'Change date or time':'Choose date and time';
  $('sDur').textContent=s.min+' mins';
  $('sPay').textContent=PAYMENTS.find(p=>p.id===st.pay).name;
  $('sTot').textContent=money(s.price);
  saveDraft();
}

function readPayment(msg){
  if(st.pay==='cash')return {label:'Pay at shop (cash)',paid:false};
  if(st.pay==='fpx')return {label:'Online banking (FPX) – '+$('fpxBank').value,paid:true};
  if(st.pay==='tng')return {label:"Touch 'n Go eWallet",paid:true};
  const num=$('cardNo').value.replace(/\D/g,''), exp=$('cardExp').value, cvv=$('cardCvv').value;
  if(num.length<13||num.length>19){msg('Enter a valid card number.');return null}
  const m=/^(0[1-9]|1[0-2])\/(\d{2})$/.exec(exp);
  if(!m){msg('Enter the expiry date as MM/YY.');return null}
  const now=new Date(), y=2000+ +m[2];
  if(y<now.getFullYear()||(y===now.getFullYear()&&+m[1]<now.getMonth()+1)){msg('That card has expired.');return null}
  if(!/^\d{3,4}$/.test(cvv)){msg('Enter the 3 or 4 digit CVV.');return null}
  return {label:'Card ending '+num.slice(-4),paid:true};
}

function confirmBooking(){
  const msg=t=>{$('bookMsg').textContent=t;$('bookMsg').className='text-sm mt-3 min-h-5 text-red-400'};
  const u=db.session();
  if(!u){msg('Log in as a customer to confirm your booking.');st.role='customer';openAuth();return}
  if(u.role==='staff')return msg('Staff accounts view bookings only. Log in as a customer to book.');
  const name=$('cName').value.trim(), phone=$('cPhone').value.trim();
  if(!st.date||!st.time)return msg('Pick a date and an open time slot first.');
  if(!name)return msg('Enter your name.');
  if(!/^[0-9+\-\s]{8,15}$/.test(phone))return msg('Enter a valid phone number.');
  const pay=readPayment(msg); if(!pay)return;
  const free=freeBarbers(st.date,st.time);
  const b=st.barber==='any'?free[0]:free.find(x=>x.id===st.barber);
  if(!b){render();return msg('That slot was just taken. Choose another time.')}
  const s=SERVICES.find(x=>x.id===st.svc);
  const all=db.bookings();
  const rec={id:Date.now(),receiptNo:'CSN-'+String(Date.now()).slice(-6),createdAt:Date.now(),email:u.email,name,phone,date:st.date,time:st.time,barberId:b.id,barberName:b.name,service:s.name,price:s.price,payMethod:pay.label,paid:pay.paid};
  all.push(rec);
  db.saveBookings(all);
  $('bookMsg').className='text-sm mt-3 min-h-5 text-amber-500';
  $('bookMsg').textContent=`Booked: ${s.name} with ${b.name} on ${fmtDate(st.date)} at ${st.time}.`;
  st.time=''; render(); renderPay();
  showReceipt(rec);
}

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-svc],[data-bar],[data-pay]'); if(!t)return;
  if(t.dataset.svc)st.svc=t.dataset.svc;
  if(t.dataset.bar)st.barber=t.dataset.bar;
  if(t.dataset.pay){st.pay=t.dataset.pay;renderPay()}
  render();
});
$('confirm').onclick=confirmBooking;

refreshPage=render;
renderStatic(); renderAuth(); render(); renderPay();
