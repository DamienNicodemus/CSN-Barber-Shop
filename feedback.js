(function () {
  const getAll = () => store.get('cb_feedback', []);
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  function bookedBarbers(email) {
    const ids = db.bookings().filter(b => b.email === email).map(b => b.barberId);
    return BARBERS.filter(b => ids.includes(b.id));
  }

  function renderForm() {
    const user = db.session();
    const isCustomer = !!user && user.role === 'customer';
    const mine = isCustomer ? bookedBarbers(user.email) : [];
    let notice = '';
    if (!user) notice = 'Log in as a customer to give feedback.';
    else if (!isCustomer) notice = 'Staff accounts can read feedback only.';
    else if (!mine.length) notice = 'You can give feedback once you have booked a barber.';

    $('fbNotice').textContent = notice;
    $('fbLogin').classList.toggle('hidden', !!user);
    $('fbBook').classList.toggle('hidden', !(isCustomer && !mine.length));
    $('fbForm').classList.toggle('hidden', !mine.length);
    $('fbBarber').innerHTML = mine.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    $('fbMsg').textContent = '';
  }

  function renderList() {
    const filter = $('fbFilter').value;
    const list = getAll().filter(f => filter === 'all' || f.barberId === filter).reverse();
    const average = list.reduce((sum, f) => sum + f.rating, 0) / list.length;
    $('fbSummary').textContent = list.length ? `${average.toFixed(1)} ★ from ${list.length} review(s)` : '';
    $('fbList').innerHTML = list.map(f => `
      <article class="card p-4">
        <div class="flex justify-between gap-3">
          <p class="font-semibold">${esc(f.name)} <span class="text-xs text-neutral-400 font-normal">for ${esc(f.barberName)}</span></p>
          <p class="text-amber-500" aria-label="${Number(f.rating)} out of 5">${stars(f.rating)}</p>
        </div>
        <p class="text-sm mt-2 break-words">${esc(f.comment)}</p>
        <p class="text-xs text-neutral-500 mt-2">${esc(f.date)}</p>
      </article>`).join('') || '<p class="text-sm text-neutral-400 text-center">No feedback yet.</p>';
  }

  function submit() {
    const user = db.session();
    const comment = $('fbText').value.trim();
    const barber = user && bookedBarbers(user.email).find(b => b.id === $('fbBarber').value);
    const show = (text, color) => { $('fbMsg').textContent = text; $('fbMsg').className = 'text-sm min-h-5 ' + color; };
    if (!user || user.role !== 'customer' || !barber) return renderForm();
    if (!comment) return show('Write your feedback first.', 'text-red-400');

    const all = getAll();
    all.push({
      id: Date.now(), name: user.name, barberId: barber.id, barberName: barber.name,
      rating: Number($('fbRating').value), comment,
      date: new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur' })
    });
    store.set('cb_feedback', all);
    $('fbText').value = '';
    show('Thank you for your feedback!', 'text-amber-500');
    renderList();
  }

  $('fbFilter').innerHTML = '<option value="all">All barbers</option>' + BARBERS.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
  $('fbFilter').onchange = renderList;
  $('fbSend').onclick = submit;
  $('fbLogin').onclick = openAuth;
  document.addEventListener('authchange', renderForm);
  refreshPage = renderForm;
  renderForm();
  renderList();
})();
