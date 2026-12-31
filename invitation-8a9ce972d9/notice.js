(() => {
  'use strict';
  const note = document.getElementById('welcomeNote');
  const key = 'rubick-manor.visitNotice.v1';
  const stores = ['localStorage', 'sessionStorage'];
  function acknowledged() {
    for (const type of stores) {
      try { if (window[type].getItem(key) === 'yes') return true; } catch {}
    }
    return false;
  }
  function showNotice() {
    if (!note.open) note.showModal();
  }
  document.getElementById('visitNotice').onclick = showNotice;
  document.getElementById('enterManor').onclick = () => {
    for (const type of stores) {
      try { window[type].setItem(key, 'yes'); break; } catch {}
    }
    note.close();
  };
  if (!acknowledged()) showNotice();
})();
