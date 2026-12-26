const currentYear = new Date().getFullYear();
if (currentYear > 2026) document.querySelector('[data-year]').textContent = '2026–' + currentYear;
if (location.hostname.endsWith('.github.io')) {
  const canonical = document.querySelector('link[rel="canonical"]').href;
  location.replace(canonical + location.search + location.hash);
}
