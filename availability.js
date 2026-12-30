function render(){
  $('barberSel').value=st.barber;
  $('dateSel').value=st.date;
  $('slotTitle').textContent=st.date?'Available slots for '+fmtDate(st.date):'Choose a date to see slots';
  if(st.time&&!isOpen(st.time))st.time='';
  $('slots').innerHTML=TIMES.map(t=>{
    const open=isOpen(t);
    const cls=!open?'taken':('open'+(st.time===t?' sel':''));
    return `<button type="button" class="slot ${cls}" data-time="${t}" ${open?'':'disabled'}><span class="block text-sm font-semibold">${t}</span><span class="text-xs text-neutral-400">${open?'Open':'Booked'}</span></button>`;
  }).join('');
  $('continue').classList.toggle('hidden',!st.time);
  saveDraft();
}

$('barberSel').innerHTML='<option value="any">Any Available Barber</option>'+BARBERS.map(b=>`<option value="${b.id}">${b.name}</option>`).join('');
$('barberSel').onchange=e=>{st.barber=e.target.value;st.time='';render()};
$('dateSel').min=iso;
$('dateSel').onchange=e=>{st.date=e.target.value;st.time='';render()};
$('slots').addEventListener('click',e=>{
  const t=e.target.closest('[data-time]'); if(!t)return;
  st.time=t.dataset.time; render();
});

refreshPage=render;
render();
