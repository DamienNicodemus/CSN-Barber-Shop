(function () {
  const amber = document.getElementById('type-amber');
  const phrases = ['Zero Hassle.', 'Minimum Waiting Time.', '100% Confidence.', 'Every Time.'];
  const typeSpeed = 70, deleteSpeed = 40, holdAfterType = 1600, holdAfterDelete = 350;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    amber.textContent = phrases[0];
    return;
  }

  async function run() {
    await sleep(400);
    let p = 0;
    while (true) {
      const text = phrases[p];
      for (let i = 1; i <= text.length; i++) { amber.textContent = text.slice(0, i); await sleep(typeSpeed); }
      await sleep(holdAfterType);
      for (let i = text.length - 1; i >= 0; i--) { amber.textContent = text.slice(0, i); await sleep(deleteSpeed); }
      await sleep(holdAfterDelete);
      p = (p + 1) % phrases.length;
    }
  }
  run();
})();
