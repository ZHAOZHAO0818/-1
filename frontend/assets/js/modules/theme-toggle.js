function initThemeToggle(options = {}) {
  const buttonId = options.buttonId || 'theme-toggle';
  const body = document.body;
  const button = document.getElementById(buttonId);
  if (!button) {
    return;
  }

  const setTheme = (theme) => {
    if (theme === 'magic') {
      body.classList.remove('theme-royal');
      body.classList.add('theme-magic');
      button.textContent = '切换至皇族主题';
      localStorage.setItem('theme', 'magic');
      return;
    }
    body.classList.remove('theme-magic');
    body.classList.add('theme-royal');
    button.textContent = '切换至魔塔主题';
    localStorage.setItem('theme', 'royal');
  };

  const savedTheme = localStorage.getItem('theme') || 'royal';
  setTheme(savedTheme);

  button.addEventListener('click', () => {
    const nextTheme = body.classList.contains('theme-royal') ? 'magic' : 'royal';
    setTheme(nextTheme);
  });
}

export { initThemeToggle };
