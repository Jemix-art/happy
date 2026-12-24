// Dos tramos de luces. La curva y los casquillos comparten coordenadas.
(() => {
  const portada = document.querySelector('#portada');
  const luces = document.createElement('div');
  luces.className = 'luces';
  luces.setAttribute('aria-hidden', 'true');
  luces.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 Q25 200 50 0 Q75 200 100 0" fill="none" stroke="#ab864a" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>';
  portada.append(luces);

  let cantidad;
  function distribuir() {
    const n = Math.max(6, Math.min(18, Math.round(portada.clientWidth / 102)));
    if (cantidad === n) return;
    cantidad = n;
    luces.querySelectorAll('i').forEach(el => el.remove());
    for (let i = 0; i < n * 2; i++) {
      const t = (i % n + .5) / n;
      const foco = document.createElement('i');
      foco.style.left = (i + .5) * 50 / n + '%';
      foco.style.top = 400 * t * (1 - t) + '%';
      foco.style.setProperty('--fase', -(i * 1.37 % 4) + 's');
      foco.style.rotate = (t - .5) * 38 + 'deg';
      luces.append(foco);
    }
  }
  distribuir();
  window.addEventListener('resize', distribuir);
})();
