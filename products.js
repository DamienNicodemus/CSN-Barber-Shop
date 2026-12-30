(function () {
  const track = $('carTrack');
  const total = track.children.length;

  const step = () => track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);

  function update() {
    const first = Math.round(track.scrollLeft / step());
    const visible = Math.round(track.clientWidth / step()) || 1;
    const last = Math.min(first + visible, total);
    $('carCount').textContent = (visible > 1 ? `${first + 1}–${last}` : first + 1) + ' of ' + total;
    $('carPrev').disabled = track.scrollLeft <= 2;
    $('carNext').disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  const move = direction => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * step(), behavior: smooth ? 'smooth' : 'auto' });
  };

  $('carPrev').onclick = () => move(-1);
  $('carNext').onclick = () => move(1);
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  update();
})();
