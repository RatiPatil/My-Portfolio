// Apply the visitor's preference before the first paint, even on a slow load.
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark'
} catch { /* Storage can be disabled. */ }
