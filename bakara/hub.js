// קישור למרכז המשימות (Apps Script). כדי לחבר: להדביק כאן את כתובת האפליקציה (מסתיימת ב-/exec).
window.HUB_URL = '';
function hubLink(task) {
  const a = document.getElementById('hub'), m = document.getElementById('hubmsg'); if (!a) return;
  if (!window.HUB_URL) { a.removeAttribute('href'); a.classList.add('ghost'); a.style.opacity = '.55'; if (m) m.textContent = 'הקישור למרכז המשימות יופיע כאן בקרוב. בינתיים: הורדת קובץ PDF.'; return }
  a.href = window.HUB_URL + (window.HUB_URL.includes('?') ? '&' : '?') + 'task=' + encodeURIComponent(task);
}
