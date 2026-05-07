// ==UserScript==
// @name         SIAKAD UIN Antasari – UI Redesign
// @namespace    https://github.com/mymn-fy
// @version      2.3.0
// @description  Redesain login SIAKAD UIN Antasari: split layout modern — fix submit, toggle password, & layout action buttons
// @author       Ahmad Muhaimin
// @match        https://siakad.uin-antasari.ac.id/
// @match        https://siakad.uin-antasari.ac.id
// @updateURL    https://raw.githubusercontent.com/mymn-fy/siakad-uin-min/main/siakad-redesign-min.user.js
// @downloadURL  https://raw.githubusercontent.com/mymn-fy/siakad-uin-min/main/siakad-redesign-min.user.js
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  // ── Konfigurasi ─────────────────────────────────────────────────────────────
  const CONFIG = {
    campusImage  : 'https://www.uin-antasari.ac.id/wp-content/uploads/2025/03/Dua-mahasiswi-UIN-Antasari-saat-melintasi-Gedung-Rektorat-Kampus-2-di-Banjarbaru-Foto-Dokhum-2024.jpg',
    primaryColor : '#1a4fd6',
    accentColor  : '#84cc16',
  };

  // ── Inject Google Fonts ──────────────────────────────────────────────────────
  const font = document.createElement('link');
  font.rel  = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(font);

  // ── Cari elemen penting ──────────────────────────────────────────────────────
  const form    = document.querySelector('form');
  const logoEl  = document.querySelector('img');
  const logoSrc = logoEl ? logoEl.src : '';
  if (!form) return;

  // Cari input asli
  const usernameInput = form.querySelector('input[type="text"], input[name*="user"], input[name*="nim"], input[name*="username"]');
  const passwordInput = form.querySelector('input[type="password"]');
  const submitBtn     = form.querySelector('button[type="submit"], input[type="submit"], button:not([type])');

  // ── SEMBUNYIKAN KONTEN ASLI (JANGAN DIHAPUS) ───────────────────────────────
  // Agar semua event listener (seperti AJAX, enkripsi password, dsb) tetap hidup,
  // kita sembunyikan element aslinya alih-alih menghancurkan DOM.
  Array.from(document.body.children).forEach(el => {
    if (el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') {
      el.style.display = 'none';
    }
  });

  // ── Bangun form baru (Hanya untuk UI) ───────────────────────────────────────
  const cleanForm = document.createElement('form');
  cleanForm.className = '_sk-form';

  // ── Input Username ─────────────────────────────────────────────────────────
  let newUser;
  if (usernameInput) {
    newUser = document.createElement('input');
    newUser.type = 'text';
    newUser.name = usernameInput.name || 'username';
    newUser.id = usernameInput.id || 'username';
    newUser.placeholder = 'NIM';
    newUser.autocomplete = 'username';
    newUser.required = true;
    newUser.className = '_sk-input';
    if (usernameInput.value) newUser.value = usernameInput.value;
    cleanForm.appendChild(newUser);
  }

  // ── Input Password dengan Toggle ───────────────────────────────────────────
  let newPass;
  if (passwordInput) {
    const passWrapper = document.createElement('div');
    passWrapper.className = '_sk-pass-wrap';
    
    newPass = document.createElement('input');
    newPass.type = 'password';
    newPass.name = passwordInput.name || 'password';
    newPass.id = passwordInput.id || 'password';
    newPass.placeholder = 'Kata sandi';
    newPass.autocomplete = 'current-password';
    newPass.required = true;
    newPass.className = '_sk-input _sk-pass-input';
    if (passwordInput.value) newPass.value = passwordInput.value;
    
    // Tombol toggle password
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = '_sk-toggle-pass';
    toggleBtn.setAttribute('aria-label', 'Tampilkan sandi');
    toggleBtn.innerHTML = `
      <svg class="_sk-eye-open" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
      <svg class="_sk-eye-closed" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:none">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>
    `;
    
    // Event toggle
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const isHidden = newPass.type === 'password';
      newPass.type = isHidden ? 'text' : 'password';
      toggleBtn.querySelector('._sk-eye-open').style.display = isHidden ? 'none' : 'block';
      toggleBtn.querySelector('._sk-eye-closed').style.display = isHidden ? 'block' : 'none';
      toggleBtn.setAttribute('aria-label', isHidden ? 'Sembunyikan sandi' : 'Tampilkan sandi');
    });
    
    passWrapper.appendChild(newPass);
    passWrapper.appendChild(toggleBtn);
    cleanForm.appendChild(passWrapper);
  }

  // ── Tombol Submit ──────────────────────────────────────────────────────────
  const newSubmit = document.createElement('button');
  newSubmit.type = 'submit';
  newSubmit.className = '_sk-btn';
  newSubmit.textContent = 'Masuk';
  cleanForm.appendChild(newSubmit);

  // ── Event Listener: Proxy Submit ───────────────────────────────────────────
  cleanForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Cegah form redesign melakukan submit bawaan
    
    // Salin nilai ketikan user ke form asli yang kita sembunyikan
    if (usernameInput && newUser) usernameInput.value = newUser.value;
    if (passwordInput && newPass) passwordInput.value = newPass.value;
    
    // Picu tombol submit asli untuk melakukan login tanpa merusak sistem aslinya
    if (submitBtn) {
      submitBtn.click();
    } else {
      form.submit();
    }
  });

  // ── Bangun layout baru ─────────────────────────────────────────────────────
  document.title = 'SIAKAD – UIN Antasari Banjarmasin';

  const root = document.createElement('div');
  root.className = '_sk-root';
  root.innerHTML = `
    <main class="_sk-panel">

      <section class="_sk-left" aria-hidden="true">
        <div class="_sk-overlay">
          <div class="_sk-tag">Selamat Datang</div>
          <h2 class="_sk-name">
            Sistem Informasi Akademik<br>
            <strong>UIN Antasari Banjarmasin</strong>
          </h2>
        </div>
      </section>

      <section class="_sk-right">
        ${logoSrc ? `<img src="${logoSrc}" class="_sk-logo" alt="Logo UIN Antasari">` : ''}
        <h1 class="_sk-title">Masuk dan Verifikasi</h1>
        <p class="_sk-desc">Gunakan akun SIAKAD Anda untuk mengakses semua layanan akademik UIN Antasari.</p>
        <div class="_sk-divider"><span>masuk dengan akun anda</span></div>
        <div id="_sk-form-slot"></div>
        
        <!-- Action buttons: Lupa sandi & Install App sejajar -->
        <div class="_sk-actions">
          <a href="https://siakad.uin-antasari.ac.id/reset" class="_sk-action-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            Lupa kata sandi?
          </a>
          <a href="https://siakad.uin-antasari.ac.id" class="_sk-action-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Install App
          </a>
        </div>
        
        <p class="_sk-copy">© 2018–2026 UIN Antasari Banjarmasin</p>
      </section>

    </main>
  `;

  document.body.appendChild(root);
  document.getElementById('_sk-form-slot').appendChild(cleanForm);

  // ── CSS ──────────────────────────────────────────────────────────────────────
  const css = document.createElement('style');
  css.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    /* Sembunyikan elemen asli, TETAPI kecualikan iframe, reCAPTCHA, pop-up notifikasi, dan _sk-root */
    body > *:not(._sk-root, script, style, link, iframe, .grecaptcha-badge, div[style*="z-index"], .swal2-container, #toast-container) {
      display: none !important;
    }

    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
      min-height: 100vh;
      background-color: #e8e4db;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect x='14' y='14' width='52' height='52' rx='2' fill='none' stroke='%23bbb5a8' stroke-width='0.5'/%3E%3Crect x='14' y='14' width='52' height='52' rx='2' fill='none' stroke='%23bbb5a8' stroke-width='0.4' transform='rotate(45 40 40)'/%3E%3C/svg%3E");
      background-size: 80px 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 28px 16px;
    }

    ._sk-root { width: 100%; display: flex; justify-content: center; }

    /* ── Panel utama ── */
    ._sk-panel {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      width: 100%;
      max-width: 860px;
      min-height: 540px;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 64px rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.08);
      animation: _skFade .45s ease both;
    }
    @keyframes _skFade {
      from { opacity:0; transform:translateY(12px); }
      to   { opacity:1; transform:translateY(0); }
    }

    /* ── Kolom kiri: foto kampus ── */
    ._sk-left {
      position: relative;
      background-image: url('${CONFIG.campusImage}');
      background-size: cover;
      /* Ubah ke 'right bottom', 'left bottom', 'right top', atau 'left top' sesuai letak orang di foto */
      background-position: left bottom; 
      background-color: #0d2040;
    }
    ._sk-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to top,
        rgba(5, 18, 38, 0.95) 0%,
        rgba(5, 18, 38, 0.5)  45%,
        rgba(5, 18, 38, 0.1)  100%
      );
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 36px 32px;
    }
    ._sk-tag {
      font-size: 11px;
      font-weight: 700;
      color: ${CONFIG.accentColor};
      letter-spacing: 3px;
      text-transform: uppercase;
      margin-bottom: 10px;
      border-left: 3px solid ${CONFIG.accentColor};
      padding-left: 10px;
    }
    ._sk-name {
      font-size: 22px;
      font-weight: 400;
      color: rgba(255,255,255,0.88);
      line-height: 1.45;
    }
    ._sk-name strong {
      font-weight: 700;
      color: #fff;
      display: block;
      font-size: 19px;
    }

    /* ── Kolom kanan: form ── */
    ._sk-right {
      background: #fff;
      padding: 40px 36px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    ._sk-logo {
      height: 68px;
      margin-bottom: 18px;
    }
    ._sk-title {
      font-size: 19px;
      font-weight: 700;
      color: #111827;
      text-align: center;
      margin-bottom: 8px;
    }
    ._sk-desc {
      font-size: 12.5px;
      color: #6b7280;
      text-align: center;
      line-height: 1.65;
      margin-bottom: 24px;
      max-width: 270px;
    }
    ._sk-divider {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 22px;
    }
    ._sk-divider::before,
    ._sk-divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #e5e7eb;
    }
    ._sk-divider span {
      font-size: 11px;
      color: #9ca3af;
      white-space: nowrap;
    }

    /* ── Form & input ── */
    ._sk-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
      width: 100%;
    }

    ._sk-input {
      display: block;
      width: 100%;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 14px;
      font-weight: 400;
      color: #111827;
      background: #f8f9fb;
      border: 1.5px solid #e5e7eb;
      border-radius: 8px;
      padding: 12px 14px;
      outline: none;
      transition: border-color 0.2s, background 0.2s;
    }
    ._sk-input::placeholder {
      color: #b0b7c3;
      font-size: 13.5px;
      font-weight: 300;
    }
    ._sk-input:focus {
      border-color: ${CONFIG.primaryColor};
      background: #fff;
    }

    /* ── Password wrapper dengan toggle ── */
    ._sk-pass-wrap {
      position: relative;
      width: 100%;
    }
    ._sk-pass-input {
      padding-right: 44px;
    }
    ._sk-toggle-pass {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      color: #9ca3af;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      border-radius: 4px;
      transition: color 0.2s, background 0.2s;
    }
    ._sk-toggle-pass:hover {
      color: #6b7280;
      background: rgba(0,0,0,0.04);
    }

    /* ── Tombol masuk ── */
    ._sk-btn {
      display: block;
      width: 100%;
      background: ${CONFIG.primaryColor};
      color: #fff;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 14px;
      font-weight: 600;
      text-align: center;
      padding: 13px;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      transition: background 0.18s, transform 0.1s;
      margin-top: 4px;
      letter-spacing: 0.3px;
    }
    ._sk-btn:hover { background: #1640b8; }
    ._sk-btn:active { transform: scale(0.98); }

    /* ── Action links: Lupa sandi & Install App sejajar ── */
    ._sk-actions {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      margin-top: 16px;
      gap: 12px;
    }
    ._sk-action-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      color: ${CONFIG.primaryColor};
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }
    ._sk-action-link:hover {
      text-decoration: underline;
      color: #1640b8;
    }
    ._sk-action-link svg {
      flex-shrink: 0;
    }

    ._sk-copy {
      font-size: 11px;
      color: #d1d5db;
      margin-top: auto;
      padding-top: 24px;
      text-align: center;
    }

    /* ── Responsive ── */
    @media (max-width: 620px) {
      ._sk-panel { grid-template-columns: 1fr; }
      ._sk-left  { display: none; }
      ._sk-right { border-radius: 16px; }
      ._sk-actions { flex-direction: column; gap: 8px; }
    }
  `;
  document.head.appendChild(css);

})();