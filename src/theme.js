// Set the saved palette and motion preference before the first paint.
try {
  if (localStorage.getItem('palette') === 'light') document.documentElement.dataset.theme = 'light'
  if (localStorage.getItem('motion') === 'paused') document.documentElement.dataset.paused = 'true'
} catch { /* Browser storage is optional. */ }
