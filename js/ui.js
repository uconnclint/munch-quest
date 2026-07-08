// ui.js — tiny shared DOM helpers (used by screens.js and game.js).

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// Full-screen dim + centered modal. Returns { root, close }.
export function overlay(modalEl, { dismissible = false, onDismiss = null } = {}) {
  const root = el('<div class="overlay"></div>');
  root.appendChild(modalEl);
  if (dismissible) {
    root.addEventListener('pointerdown', (e) => {
      if (e.target === root) { close(); onDismiss?.(); }
    });
  }
  function close() { root.remove(); }
  document.body.appendChild(root);
  return { root, close };
}

export function clearApp() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  return app;
}
