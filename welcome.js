(function () {
  const banner = document.createElement('p');
  banner.className = 'text-center text-lg font-semibold pt-6';
  document.querySelector('main').prepend(banner);

  function showWelcome() {
    const user = db.session();
    const isCustomer = !!user && user.role === 'customer';
    banner.classList.toggle('hidden', !isCustomer);
    banner.innerHTML = isCustomer ? `Welcome, <span class="text-amber-500">${esc(user.name)}</span>` : '';
  }
  document.addEventListener('authchange', showWelcome);
  showWelcome();
})();
