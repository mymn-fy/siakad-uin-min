// ==UserScript==
// @name         SIAKAD UIN Antasari – UI Redesign
// @namespace    https://github.com/mymn-fy
// @version      2.4.0
// @description  Redesain login SIAKAD UIN Antasari: split layout modern, anti-FOUC, proxy submit aman, toggle password, & aksesibilitas
// @author       Ahmad Muhaimin
// @match        https://siakad.uin-antasari.ac.id/
// @match        https://siakad.uin-antasari.ac.id
// @updateURL    https://raw.githubusercontent.com/mymn-fy/siakad-uin-min/main/siakad-redesign-min.user.js
// @downloadURL  https://raw.githubusercontent.com/mymn-fy/siakad-uin-min/main/siakad-redesign-min.user.js
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  // ── Konfigurasi ─────────────────────────────────────────────────────────────
  const CONFIG = {
    campusImage  : 'https://www.uin-antasari.ac.id/wp-content/uploads/2020/02/IMG_0094.jpg',
    primaryColor : '#1a4fd6',
    accentColor  : '#84cc16',
  };

  // ── Anti-FOUC saat document-start ───────────────────────────────────────────
  const preloadStyle = document.createElement('style');
  preloadStyle.id = '_sk-preload';
  preloadStyle.textContent = 'html._sk-loading body { opacity: 0 !important; pointer-events: none !important; }';

  let failsafeTimer = null;
  function revealPage() {
    if (failsafeTimer) {
      clearTimeout(failsafeTimer);
      failsafeTimer = null;
    }
    document.documentElement.classList.remove('_sk-loading');
    preloadStyle.remove();
  }

  if (document.readyState === 'loading') {
    document.documentElement.classList.add('_sk-loading');
    (document.head || document.documentElement).appendChild(preloadStyle);
    failsafeTimer = setTimeout(revealPage, 4000);
  }

  // Tangkap prompt PWA bila browser menawarkannya
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const installBtn = document.getElementById('_sk-install-btn');
    if (installBtn) installBtn.hidden = false;
  });

  // ── Helper: Sinkronisasi nilai ke input asli ────────────────────────────────
  function syncInputValue(target, value) {
    if (!target) return;
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (nativeSetter) {
      nativeSetter.call(target, value);
    } else {
      target.value = value;
    }
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // ── Helper: Inject preconnect & Google Fonts ────────────────────────────────
  function injectFonts() {
    if (document.getElementById('_sk-font')) return;

    const preconnect1 = document.createElement('link');
    preconnect1.rel = 'preconnect';
    preconnect1.href = 'https://fonts.googleapis.com';

    const preconnect2 = document.createElement('link');
    preconnect2.rel = 'preconnect';
    preconnect2.href = 'https://fonts.gstatic.com';
    preconnect2.crossOrigin = 'anonymous';

    const font = document.createElement('link');
    font.id   = '_sk-font';
    font.rel  = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap';

    document.head.append(preconnect1, preconnect2, font);
  }

  // ── Inisialisasi UI setelah DOM siap ────────────────────────────────────────
  function init() {
    try {
      // Hindari eksekusi ganda
      if (document.querySelector('._sk-root')) {
        revealPage();
        return;
      }

      // Cari form yang benar-benar form login (memiliki input password)
      const forms = Array.from(document.querySelectorAll('form'));
      const form  = forms.find((f) => f.querySelector('input[type="password"]'));
      if (!form) {
        revealPage();
        return;
      }

      const usernameInput = form.querySelector(
        'input[type="text"], input[type="email"], input[name*="user" i], input[name*="nim" i], input[name*="username" i]'
      );
      const passwordInput = form.querySelector('input[type="password"]');
      const submitBtn     = form.querySelector(
        'button[type="submit"], input[type="submit"], button:not([type="button"]):not([type="reset"])'
      );

      if (!passwordInput) {
        revealPage();
        return;
      }

      // Cari logo secara lebih spesifik sebelum fallback ke img pertama
      const logoEl =
        document.querySelector('img[src*="logo" i], img[alt*="logo" i], img[alt*="uin" i], img[alt*="antasari" i]') ||
        form.closest('div, section, main')?.querySelector('img') ||
        document.querySelector('img');
      const logoSrc = logoEl ? logoEl.src : '';

      // Cari tautan reset sandi & install app asli di DOM
      const origResetLink = document.querySelector('a[href*="reset" i], a[href*="lupa" i], a[href*="forgot" i]');
      const resetHref = origResetLink ? origResetLink.href : 'https://siakad.uin-antasari.ac.id/reset';

      const origInstallEl = Array.from(document.querySelectorAll('a, button')).find((el) => {
        if (form.contains(el) && el === submitBtn) return false;
        const text = (el.textContent || '').trim();
        const href = el.getAttribute('href') || '';
        return /install|unduh|aplikasi/i.test(text) || /install|apk|play\.google/i.test(href);
      });

      injectFonts();

      // ── Inject CSS terlebih dahulu sebelum mounting DOM baru ────────────────
      const css = document.createElement('style');
      css.id = '_sk-style';
      css.textContent = `
        /* Sembunyikan elemen asli kecuali iframe, reCAPTCHA, pop-up notifikasi, dan _sk-root */
        body > *:not(._sk-root, script, style, link, iframe, .grecaptcha-badge, div[style*="z-index"], .swal2-container, #toast-container) {
          display: none !important;
        }

        body {
          margin: 0;
          padding: 0;
          background-color: #e8e4db;
        }

        ._sk-root,
        ._sk-root *,
        ._sk-root *::before,
        ._sk-root *::after {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        ._sk-root {
          --sk-primary: ${CONFIG.primaryColor};
          --sk-accent: ${CONFIG.accentColor};
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          min-height: 100vh;
          width: 100%;
          background-color: #e8e4db;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect x='14' y='14' width='52' height='52' rx='2' fill='none' stroke='%23bbb5a8' stroke-width='0.5'/%3E%3Crect x='14' y='14' width='52' height='52' rx='2' fill='none' stroke='%23bbb5a8' stroke-width='0.4' transform='rotate(45 40 40)'/%3E%3C/svg%3E");
          background-size: 80px 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px 16px;
        }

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
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Kolom kiri: foto kampus ── */
        ._sk-left {
          position: relative;
          background-size: cover;
          /* Ubah ke 'right bottom', 'left bottom', 'right top', atau 'left top' sesuai letak orang di foto */
          background-position: 47% 53%;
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
          color: var(--sk-accent);
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 10px;
          border-left: 3px solid var(--sk-accent);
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
          width: auto;
          object-fit: contain;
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
        ._sk-form-slot {
          width: 100%;
        }
        ._sk-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 100%;
        }

        ._sk-input {
          display: block;
          width: 100%;
          font-family: inherit;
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
          border-color: var(--sk-primary);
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
        ._sk-toggle-pass ._sk-eye-closed {
          display: none;
        }
        ._sk-toggle-pass._sk-is-visible ._sk-eye-open {
          display: none;
        }
        ._sk-toggle-pass._sk-is-visible ._sk-eye-closed {
          display: block;
        }

        /* ── Tombol masuk ── */
        ._sk-btn {
          display: block;
          width: 100%;
          background: var(--sk-primary);
          color: #fff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          padding: 13px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          transition: background 0.18s, transform 0.1s, filter 0.18s, opacity 0.18s;
          margin-top: 4px;
          letter-spacing: 0.3px;
        }
        ._sk-btn:hover:not(:disabled) {
          filter: brightness(0.9);
        }
        ._sk-btn:active:not(:disabled) {
          transform: scale(0.98);
        }
        ._sk-btn:disabled {
          opacity: 0.72;
          cursor: wait;
        }

        /* ── Action links: Lupa sandi & Install App sejajar ── */
        ._sk-actions {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          width: 100%;
          margin-top: 16px;
          gap: 12px 24px;
        }
        ._sk-action-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          font-size: 12.5px;
          color: var(--sk-primary);
          background: none;
          border: none;
          cursor: pointer;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s, filter 0.2s;
        }
        ._sk-action-link:hover {
          text-decoration: underline;
          filter: brightness(0.85);
        }
        ._sk-action-link[hidden] {
          display: none;
        }
        ._sk-action-link svg {
          flex-shrink: 0;
        }

        @supports (background: color-mix(in srgb, #000 18%, #fff)) {
          ._sk-btn:hover:not(:disabled) {
            filter: none;
            background: color-mix(in srgb, var(--sk-primary) 82%, #000);
          }
          ._sk-action-link:hover {
            filter: none;
            color: color-mix(in srgb, var(--sk-primary) 80%, #000);
          }
        }

        ._sk-copy {
          font-size: 11px;
          color: #9ca3af;
          margin-top: auto;
          padding-top: 24px;
          text-align: center;
        }

        /* ── Responsive & Aksesibilitas ── */
        @media (max-width: 620px) {
          ._sk-panel { grid-template-columns: 1fr; }
          ._sk-left  { display: none; }
          ._sk-right { border-radius: 16px; padding: 32px 24px 24px; }
          ._sk-actions { flex-direction: column; gap: 10px; }
        }

        @media (prefers-reduced-motion: reduce) {
          ._sk-panel { animation: none; }
          ._sk-input, ._sk-btn, ._sk-toggle-pass, ._sk-action-link { transition: none; }
        }
      `;
      document.head.appendChild(css);

      // ── Bangun form baru (Hanya untuk UI, id unik agar tidak bentrok) ──────
      const cleanForm = document.createElement('form');
      cleanForm.className = '_sk-form';

      // ── Input Username ──────────────────────────────────────────────────────
      let newUser;
      if (usernameInput) {
        newUser = document.createElement('input');
        newUser.type = 'text';
        newUser.name = usernameInput.name || 'username';
        newUser.id = '_sk-username';
        newUser.placeholder = 'NIM';
        newUser.autocomplete = 'username';
        newUser.required = true;
        newUser.className = '_sk-input';
        newUser.setAttribute('aria-label', 'NIM');
        if (usernameInput.value) newUser.value = usernameInput.value;
        cleanForm.appendChild(newUser);
      }

      // ── Input Password dengan Toggle ────────────────────────────────────────
      const passWrapper = document.createElement('div');
      passWrapper.className = '_sk-pass-wrap';

      const newPass = document.createElement('input');
      newPass.type = 'password';
      newPass.name = passwordInput.name || 'password';
      newPass.id = '_sk-password';
      newPass.placeholder = 'Kata sandi';
      newPass.autocomplete = 'current-password';
      newPass.required = true;
      newPass.className = '_sk-input _sk-pass-input';
      newPass.setAttribute('aria-label', 'Kata sandi');
      if (passwordInput.value) newPass.value = passwordInput.value;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = '_sk-toggle-pass';
      toggleBtn.setAttribute('aria-label', 'Tampilkan sandi');
      toggleBtn.setAttribute('aria-pressed', 'false');
      toggleBtn.innerHTML = `
        <svg class="_sk-eye-open" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
        <svg class="_sk-eye-closed" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
          <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>
      `;

      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const willShow = newPass.type === 'password';
        newPass.type = willShow ? 'text' : 'password';
        toggleBtn.classList.toggle('_sk-is-visible', willShow);
        toggleBtn.setAttribute('aria-pressed', String(willShow));
        toggleBtn.setAttribute('aria-label', willShow ? 'Sembunyikan sandi' : 'Tampilkan sandi');
      });

      passWrapper.appendChild(newPass);
      passWrapper.appendChild(toggleBtn);
      cleanForm.appendChild(passWrapper);

      // Sinkronkan bila browser meng-autofill input asli sedikit terlambat
      if (usernameInput) {
        usernameInput.addEventListener('input', () => {
          if (newUser && !newUser.value && usernameInput.value) newUser.value = usernameInput.value;
        });
      }
      passwordInput.addEventListener('input', () => {
        if (!newPass.value && passwordInput.value) newPass.value = passwordInput.value;
      });

      // ── Tombol Submit ───────────────────────────────────────────────────────
      const newSubmit = document.createElement('button');
      newSubmit.type = 'submit';
      newSubmit.className = '_sk-btn';
      newSubmit.textContent = 'Masuk';
      cleanForm.appendChild(newSubmit);

      // ── Event Listener: Proxy Submit dengan Loading State ───────────────────
      let isSubmitting = false;
      let submitResetTimer = null;

      function resetSubmitState() {
        isSubmitting = false;
        if (submitResetTimer) {
          clearTimeout(submitResetTimer);
          submitResetTimer = null;
        }
        newSubmit.disabled = false;
        newSubmit.textContent = 'Masuk';
      }

      window.addEventListener('pageshow', resetSubmitState);

      cleanForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        isSubmitting = true;
        newSubmit.disabled = true;
        newSubmit.textContent = 'Memproses...';

        // Kembalikan state tombol jika submit AJAX gagal tanpa reload halaman
        submitResetTimer = setTimeout(resetSubmitState, 3500);

        if (usernameInput && newUser) syncInputValue(usernameInput, newUser.value);
        syncInputValue(passwordInput, newPass.value);

        if (submitBtn) {
          submitBtn.click();
        } else {
          form.submit();
        }
      });

      // ── Bangun layout baru ──────────────────────────────────────────────────
      document.title = 'SIAKAD – UIN Antasari Banjarmasin';

      const currentYear = new Date().getFullYear();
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
            ${logoSrc ? '<img class="_sk-logo" alt="Logo UIN Antasari">' : ''}
            <h1 class="_sk-title">Masuk dan Verifikasi</h1>
            <p class="_sk-desc">Gunakan akun SIAKAD Anda untuk mengakses semua layanan akademik UIN Antasari.</p>
            <div class="_sk-divider"><span>masuk dengan akun anda</span></div>
            <div id="_sk-form-slot" class="_sk-form-slot"></div>

            <!-- Action buttons: Lupa sandi & Install App sejajar -->
            <div class="_sk-actions">
              <a id="_sk-reset-link" class="_sk-action-link">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="16" x2="12" y2="12"/>
                  <line x1="12" y1="8" x2="12.01" y2="8"/>
                </svg>
                Lupa kata sandi?
              </a>
              <button type="button" id="_sk-install-btn" class="_sk-action-link" ${deferredInstallPrompt || origInstallEl ? '' : 'hidden'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Install App
              </button>
            </div>

            <p class="_sk-copy">© 2018–${currentYear} UIN Antasari Banjarmasin</p>
          </section>

        </main>
      `;

      // Set atribut URL secara langsung melalui properti DOM
      root.querySelector('._sk-left').style.backgroundImage = `url("${CONFIG.campusImage}")`;
      const logoImg = root.querySelector('._sk-logo');
      if (logoImg && logoSrc) logoImg.src = logoSrc;

      const resetLinkEl = root.querySelector('#_sk-reset-link');
      resetLinkEl.href = resetHref;

      document.body.appendChild(root);
      document.getElementById('_sk-form-slot').appendChild(cleanForm);

      // Teruskan klik Lupa kata sandi ke elemen asli jika memakai handler JS (#)
      if (origResetLink && (origResetLink.getAttribute('href') || '#').startsWith('#')) {
        resetLinkEl.addEventListener('click', (e) => {
          e.preventDefault();
          origResetLink.click();
        });
      }

      // Tangani tombol Install App (PWA prompt atau tombol asli)
      const installBtn = document.getElementById('_sk-install-btn');
      installBtn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice.catch(() => {});
          deferredInstallPrompt = null;
          if (!origInstallEl) installBtn.hidden = true;
        } else if (origInstallEl) {
          origInstallEl.click();
        }
      });

      revealPage();
    } catch (err) {
      revealPage();
      console.error('[SIAKAD UI Redesign]', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

})();
