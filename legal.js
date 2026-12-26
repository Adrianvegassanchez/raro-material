const currentYear = new Date().getFullYear();
if (currentYear > 2026) document.querySelector('[data-year]').textContent = '2026–' + currentYear;
