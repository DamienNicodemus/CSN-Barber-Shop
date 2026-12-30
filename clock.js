(function () {
  const bar = document.createElement('div');
  bar.className = 'text-center text-xs text-neutral-400 border-t border-neutral-800 py-1';
  document.querySelector('header').appendChild(bar);

  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
  });
  const tick = () => { bar.textContent = 'Kuala Lumpur: ' + format.format(new Date()); };
  tick();
  setInterval(tick, 1000);
})();
