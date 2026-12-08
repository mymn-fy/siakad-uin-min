// ==UserScript==
// @name         SIAKAD UIN Antasari - Login & Inner Redesign Blue
// @namespace    https://github.com/mymn-fy
// @version      1.0.0
// @description  Redesain halaman login dan halaman dalam SIAKAD UIN Antasari
// @author       Ahmad Muhaimin
// @license      MIT
// @match        https://siakad.uin-antasari.ac.id/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const cleanPath = window.location.pathname.replace(/\/+/g, '/');

  function runLoginRedesign() {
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
      function initLoginRedesign() {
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
              ._sk-root {
                min-height: 100dvh;
                padding: 0;
                align-items: stretch;
              }
              ._sk-panel {
                display: flex;
                flex-direction: column;
                width: 100%;
                max-width: 100%;
                min-height: 100dvh;
                border-radius: 0;
                box-shadow: none;
              }
              ._sk-left {
                display: block;
                flex: 1 1 auto;
                min-height: 44vh;
                height: auto;
                background-position: 47% 35% !important;
              }
              ._sk-overlay {
                display: flex !important;
                flex-direction: column;
                justify-content: flex-end !important;
                padding: 24px 24px 48px !important;
                background: linear-gradient(
                  to top,
                  rgba(5, 18, 38, 0.92) 0%,
                  rgba(5, 18, 38, 0.62) 32%,
                  rgba(5, 18, 38, 0.12) 65%,
                  rgba(5, 18, 38, 0) 100%
                ) !important;
              }
              ._sk-tag {
                display: block !important;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 2.5px;
                text-transform: uppercase;
                color: var(--sk-accent);
                border-left: 3px solid var(--sk-accent);
                padding-left: 10px;
                margin-bottom: 8px;
              }
              ._sk-name {
                font-size: 18px;
                line-height: 1.4;
              }
              ._sk-name strong {
                font-size: 16px;
              }
              ._sk-right {
                position: relative;
                z-index: 2;
                flex: 0 0 auto;
                margin-top: -28px;
                border-radius: 26px 26px 0 0;
                padding: 22px 24px calc(20px + env(safe-area-inset-bottom, 0px));
                align-items: stretch;
                background: linear-gradient(
                  180deg,
                  rgba(255, 255, 255, 0.86) 0%,
                  rgba(255, 255, 255, 0.97) 22%,
                  #ffffff 100%
                );
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                box-shadow: 0 -10px 30px rgba(5, 18, 38, 0.14);
              }
              ._sk-right::before {
                content: '';
                width: 36px;
                height: 4px;
                border-radius: 999px;
                background: #e2e8f0;
                margin: -12px auto 16px;
              }
              ._sk-logo {
                display: none !important;
                align-self: center;
              }
              ._sk-title {
                display: none !important;
              }
              ._sk-desc {
                display: none !important;
              }
              ._sk-divider {
                display: none !important;
              }
              ._sk-form {
                gap: 11px;
              }
              ._sk-input {
                padding: 13px 16px;
                background: #f8fafc;
                border: 1.5px solid #e2e8f0;
                border-radius: 14px;
                overflow: hidden;
                background-clip: padding-box;
                appearance: none;
                -webkit-appearance: none;
              }
              ._sk-input:focus {
                box-shadow: 0 0 0 3px rgba(26, 79, 214, 0.12);
              }
              ._sk-btn {
                padding: 14px;
                border-radius: 14px;
                font-weight: 600;
                box-shadow: none !important;
              }
              ._sk-actions {
                flex-direction: row;
                flex-wrap: nowrap;
                justify-content: center;
                gap: 20px;
                margin-top: 16px;
              }
              ._sk-action-link {
                white-space: nowrap;
                font-size: 12px;
              }
              ._sk-copy {
                margin-top: 20px;
                padding-top: 14px;
                border-top: 1px solid #f1f5f9;
                width: 100%;
                font-size: 11px;
                color: #94a3b8;
              }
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
        document.addEventListener('DOMContentLoaded', initLoginRedesign, { once: true });
      } else {
        initLoginRedesign();
      }
  }

  function runInnerRedesign() {
    'use strict';

      // Jangan jalankan redesain pada halaman khusus cetak (jika terbuka di tab baru)
      function isPrintPage() {
        return /\/(cetak|print)\b/i.test(window.location.pathname) ||
               /[?&](cetak|print)=/i.test(window.location.search);
      }

      if (isPrintPage()) return;

      const CONFIG = {
        primaryColor : '#1a4fd6',
        primarySoft  : '#eff4ff',
        accentColor  : '#84cc16',
        bgPage       : '#f3f4f6',
        bgCard       : '#ffffff',
        sidebarBg    : '#0d1b33',
        textMain     : '#111827',
        textMuted    : '#6b7280',
        borderColor  : '#e5e7eb',
      };

      let isPrintingNow = false;

      // ── Kunci status collapse pada <html> SEBELUM <body> dirender agar 0 glitch ──
      const SIDEBAR_STATE_KEY = '_sk_sidebar_collapsed';
      const KHS_CACHE_KEY = '_sk_khs_chart_cache_v3';
      const SEEN_GRADES_KEY = '_sk_seen_grades_v1';
      const TARGET_SKS_LULUS = 144;

      function isSidebarCollapsed() {
        return localStorage.getItem(SIDEBAR_STATE_KEY) === '1';
      }

      function syncSidebarClasses() {
        if (isPrintingNow) return;
        const collapsed = isSidebarCollapsed();
        document.documentElement.classList.toggle('_sk-collapsed', collapsed);
        if (document.body) {
          document.body.classList.toggle('mini-navbar', collapsed);
        }
      }

      syncSidebarClasses();

      const bodyObserver = new MutationObserver(() => {
        if (document.body) {
          syncSidebarClasses();
          bodyObserver.disconnect();
        }
      });
      bodyObserver.observe(document.documentElement, { childList: true });

      function setMobileNavOpen(open) {
        if (isPrintingNow) return;
        document.documentElement.classList.toggle('_sk-mobile-nav-open', Boolean(open));
        const menuBtn = document.getElementById('_sk-mobile-menu-btn');
        if (menuBtn) {
          menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
      }

      function syncMobileViewportHeight() {
        const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        if (document.documentElement) {
          document.documentElement.style.setProperty('--sk-vvh', `${vh}px`);
        }
      }

      function initMobileProfileTabs() {
        const tabsContainer = document.querySelector('.tabs-container');
        if (!tabsContainer || tabsContainer.querySelector('._sk-mobile-tab-select')) return;

        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        if (isMobile) {
          let previous = tabsContainer.previousElementSibling;
          while (previous && previous.tagName === 'BR') {
            const emptyLine = previous;
            previous = previous.previousElementSibling;
            emptyLine.remove();
          }
        }

        const navContainers = Array.from(tabsContainer.querySelectorAll('.nav-tabs, .nav-tabs2'));
        if (!navContainers.length) return;
        navContainers.sort((a, b) => {
          const aPreferred = isMobile
            ? a.matches('.nav-tabs.phone')
            : a.matches('.nav-tabs2.desktop');
          const bPreferred = isMobile
            ? b.matches('.nav-tabs.phone')
            : b.matches('.nav-tabs2.desktop');
          return Number(bPreferred) - Number(aPreferred);
        });

        const tabs = [];
        const seenTabs = new Set();
        navContainers.forEach((nav) => {
          nav.querySelectorAll('a, button, .btn').forEach((control) => {
            const label = (control.textContent || '').replace(/\s+/g, ' ').trim();
            if (!label) return;

            const target = control.getAttribute('data-target')
              || control.getAttribute('data-bs-target')
              || control.getAttribute('href')
              || '';
            const controls = control.getAttribute('aria-controls') || '';
            const key = target.startsWith('#') && target.length > 1
              ? `target:${target}`
              : controls
                ? `controls:${controls}`
                : `label:${label.toLocaleLowerCase()}`;
            if (seenTabs.has(key)) return;
            seenTabs.add(key);
            tabs.push({ control, label, target, controls });
          });
        });
        if (!tabs.length) return;

        const select = document.createElement('select');
        select.className = 'form-control _sk-mobile-tab-select';
        select.setAttribute('aria-label', 'Pilih bagian Biodata');
        tabs.forEach((tab, index) => {
          const option = document.createElement('option');
          option.value = String(index);
          option.textContent = tab.label;
          select.appendChild(option);
        });

        const isActive = (control) =>
          control.classList.contains('active')
          || control.getAttribute('aria-selected') === 'true'
          || Boolean(control.closest('li') && control.closest('li').classList.contains('active'));
        const syncSelection = () => {
          const activeIndex = tabs.findIndex((tab) => isActive(tab.control));
          if (activeIndex >= 0) select.value = String(activeIndex);
        };
        syncSelection();

        select.addEventListener('change', () => {
          const tab = tabs[Number(select.value)];
          if (tab) tab.control.click();
        });

        const firstPane = tabs
          .map((tab) => {
            const targetId = tab.controls
              || (tab.target.includes('#') ? tab.target.slice(tab.target.lastIndexOf('#') + 1) : '');
            return targetId ? document.getElementById(targetId) : null;
          })
          .find((pane) => pane && tabsContainer.contains(pane));
        const content = tabsContainer.querySelector('.tab-content, [role="tabpanel"]')
          || firstPane;
        if (content && content.parentNode) {
          content.parentNode.insertBefore(select, content);
        } else {
          navContainers[navContainers.length - 1].insertAdjacentElement('afterend', select);
        }

        const tabObserver = new MutationObserver(syncSelection);
        tabObserver.observe(tabsContainer, {
          attributes: true,
          attributeFilter: ['class', 'aria-selected'],
          subtree: true,
        });
      }

      // ── Nonaktifkan seluruh style & modifikasi saat Print berlangsung ──────────
      window.addEventListener('beforeprint', () => {
        isPrintingNow = true;
        const styleEl = document.getElementById('_sk-inner-style');
        if (styleEl) styleEl.disabled = true;
        document.documentElement.classList.remove('_sk-collapsed', '_sk-mobile-nav-open');
        const menuBtn = document.getElementById('_sk-mobile-menu-btn');
        const backdrop = document.getElementById('_sk-mobile-backdrop');
        if (menuBtn) menuBtn.hidden = true;
        if (backdrop) backdrop.hidden = true;
      });

      window.addEventListener('afterprint', () => {
        isPrintingNow = false;
        const styleEl = document.getElementById('_sk-inner-style');
        if (styleEl) styleEl.disabled = false;
        const menuBtn = document.getElementById('_sk-mobile-menu-btn');
        const backdrop = document.getElementById('_sk-mobile-backdrop');
        if (menuBtn) menuBtn.hidden = false;
        if (backdrop) backdrop.hidden = false;
        syncSidebarClasses();
      });

      // ── Inject Google Fonts (Plus Jakarta Sans) ────────────────────────────────
      function injectFonts() {
        if (document.getElementById('_sk-inner-font')) return;
        const pre1 = document.createElement('link');
        pre1.rel = 'preconnect';
        pre1.href = 'https://fonts.googleapis.com';

        const pre2 = document.createElement('link');
        pre2.rel = 'preconnect';
        pre2.href = 'https://fonts.gstatic.com';
        pre2.crossOrigin = 'anonymous';

        const font = document.createElement('link');
        font.id = '_sk-inner-font';
        font.rel = 'stylesheet';
        font.media = 'screen';
        font.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

        (document.head || document.documentElement).append(pre1, pre2, font);
      }

      // ── Inject CSS Redesign (Khusus @media screen agar Print tetap asli) ───────
      function injectStyles() {
        if (document.getElementById('_sk-inner-style')) return;

        const style = document.createElement('style');
        style.id = '_sk-inner-style';
        style.media = 'screen';
        style.textContent = `
          @media screen {
            :root {
              --sk-primary: ${CONFIG.primaryColor};
              --sk-primary-soft: ${CONFIG.primarySoft};
              --sk-accent: ${CONFIG.accentColor};
              --sk-bg: ${CONFIG.bgPage};
              --sk-card: ${CONFIG.bgCard};
              --sk-sidebar: ${CONFIG.sidebarBg};
              --sk-text: ${CONFIG.textMain};
              --sk-muted: ${CONFIG.textMuted};
              --sk-border: ${CONFIG.borderColor};
            }

            /* ── Tipografi Global ── */
            body,
            .btn,
            .form-control,
            .nav > li > a,
            .ibox-title h5,
            .page-heading h2,
            table.dataTable,
            .dropdown-menu,
            .select2-container {
              font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif !important;
            }

            body {
              background-color: var(--sk-sidebar) !important;
              color: var(--sk-text) !important;
              -webkit-font-smoothing: antialiased;
            }

            h1, h2, h3, h4, h5, p, th, td, label {
              color: var(--sk-text);
            }

            /* ── Pace Loading Bar ── */
            .pace .pace-progress {
              background: var(--sk-primary) !important;
              height: 3px !important;
            }

            /* ── Anti-Glitch: Kunci dimensi sidebar saat _sk-collapsed aktif sejak awal render ── */
            html._sk-collapsed .navbar-static-side {
              width: 70px !important;
            }

            html._sk-collapsed #page-wrapper {
              margin: 0 0 0 70px !important;
            }

            html._sk-collapsed .nav-header .profile-element,
            html._sk-collapsed #side-menu > li > a > .nav-label,
            html._sk-collapsed #side-menu > li > a > .fa.arrow {
              display: none !important;
            }

            html._sk-collapsed .nav-header .logo-element {
              display: inline-flex !important;
            }

            body.mini-navbar #navigation.akunlist .nav-label,
            body.mini-navbar #navsmt.smtlist .nav-label,
            html._sk-collapsed #navigation.akunlist .nav-label,
            html._sk-collapsed #navsmt.smtlist .nav-label {
              display: inline !important;
            }

            /* ── Sidebar Kiri ── */
            .navbar-static-side,
            body.mini-navbar .nav-header,
            html._sk-collapsed .nav-header {
              background-color: var(--sk-sidebar) !important;
            }

            .nav-header {
              position: relative !important;
              background: linear-gradient(160deg, #13284c 0%, var(--sk-sidebar) 100%) !important;
              padding: 26px 18px 20px !important;
              border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            }

            ._sk-sidebar-close-btn {
              position: absolute;
              top: 12px;
              right: 12px;
              width: 30px;
              height: 30px;
              border-radius: 8px;
              border: 1px solid rgba(255, 255, 255, 0.1);
              background: rgba(255, 255, 255, 0.05);
              color: rgba(255, 255, 255, 0.72);
              display: inline-flex;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              transition: all 0.18s ease;
              z-index: 10;
            }

            ._sk-sidebar-close-btn:hover {
              background: rgba(255, 255, 255, 0.14);
              color: #ffffff;
              border-color: rgba(255, 255, 255, 0.22);
            }

            body.mini-navbar ._sk-sidebar-close-btn,
            html._sk-collapsed ._sk-sidebar-close-btn {
              display: none !important;
            }

            .nav-header .photo-f {
              width: 60px !important;
              height: 60px !important;
              object-fit: cover;
              border: 2px solid rgba(255, 255, 255, 0.22);
              box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
              margin-bottom: 10px;
            }

            .nav-header .profile-element strong {
              color: #ffffff !important;
              font-size: 13px;
              font-weight: 700;
              letter-spacing: 0.3px;
            }

            .nav-header .text-muted {
              color: rgba(255, 255, 255, 0.65) !important;
              font-size: 11.5px;
              margin-top: 2px;
            }

            .nav-header .profile-element a.dropdown-toggle {
              pointer-events: none !important;
              cursor: default !important;
              text-decoration: none !important;
            }

            .nav-header .profile-element .caret,
            .nav-header .profile-element .dropdown-menu {
              display: none !important;
            }

            ._sk-mobile-profile-photo,
            ._sk-mobile-profile-meta {
              display: none !important;
            }

            body.mini-navbar .nav-header,
            html._sk-collapsed .nav-header {
              padding: 14px 10px !important;
              display: flex !important;
              align-items: center;
              justify-content: center;
            }

            .logo-element {
              position: relative !important;
              background: rgba(255, 255, 255, 0.08) !important;
              color: #ffffff !important;
              font-weight: 700 !important;
              font-size: 14px !important;
              letter-spacing: 1px;
              padding: 0 !important;
              width: 46px !important;
              height: 44px !important;
              border-radius: 11px !important;
              border: 1px solid rgba(255, 255, 255, 0.14) !important;
              box-shadow: none !important;
              cursor: pointer !important;
              overflow: hidden;
              transition: all 0.2s ease;
            }

            body.mini-navbar .logo-element,
            html._sk-collapsed .logo-element {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
            }

            .logo-element ._sk-logo-img {
              position: absolute;
              inset: 0;
              width: 28px;
              height: 28px;
              margin: auto;
              object-fit: contain;
              transition: opacity 0.18s ease, transform 0.18s ease;
            }

            .logo-element ._sk-logo-open-icon {
              position: absolute;
              inset: 0;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: opacity 0.18s ease, transform 0.18s ease;
            }

            .logo-element ._sk-logo-open-icon {
              opacity: 0;
              transform: scale(0.85);
            }

            .logo-element:hover {
              background: #2563eb !important;
              border-color: #2563eb !important;
              box-shadow: none !important;
            }

            .logo-element:hover ._sk-logo-img {
              opacity: 0;
              transform: scale(0.85);
            }

            .logo-element:hover ._sk-logo-open-icon {
              opacity: 1;
              transform: scale(1);
            }

            .navbar-static-side .nav > li,
            .navbar-static-side .nav > li.active,
            .navbar-static-side ul.nav li,
            .navbar-static-side ul.nav li.active,
            #side-menu li,
            #side-menu li.active,
            #side-menu li > a,
            #side-menu li > a:focus,
            #side-menu ul,
            #side-menu .nav-second-level,
            #side-menu .nav-third-level {
              background: transparent !important;
              background-color: transparent !important;
              border-left: none !important;
              outline: none !important;
            }

            #side-menu > li > a:focus {
              background-color: transparent !important;
              color: rgba(255, 255, 255, 0.72) !important;
            }

            #side-menu > li > a {
              display: flex !important;
              align-items: center;
              color: rgba(255, 255, 255, 0.72) !important;
              background-color: transparent !important;
              font-weight: 500 !important;
              font-size: 13px !important;
              padding: 10px 14px !important;
              margin: 4px 10px !important;
              border-radius: 9px !important;
              transition: background-color 0.18s ease, color 0.18s ease;
            }

            #side-menu > li > a .nav-label {
              flex: 1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            #side-menu > li > a .fa.arrow {
              float: none !important;
              margin-left: 6px;
              font-size: 11px;
              opacity: 0.7;
            }

            #side-menu > li > a i:first-child {
              width: 18px !important;
              text-align: center;
              margin-right: 10px !important;
              font-size: 14px;
              opacity: 0.85;
              flex-shrink: 0;
            }

            #side-menu > li > a:hover,
            #side-menu > li > a:focus:hover {
              background-color: rgba(255, 255, 255, 0.08) !important;
              color: #ffffff !important;
            }

            #side-menu > li.active > a,
            #side-menu > li.active > a:focus {
              background-color: rgba(255, 255, 255, 0.08) !important;
              color: #ffffff !important;
              font-weight: 600 !important;
            }

            #side-menu > li._sk-current-page:not(:has(ul)) > a,
            #side-menu > li._sk-current-page:not(:has(ul)) > a:focus {
              background-color: var(--sk-primary) !important;
              color: #ffffff !important;
              box-shadow: none !important;
            }

            body:not(.mini-navbar) #side-menu .nav-second-level {
              background-color: transparent !important;
              border-left: 1px solid rgba(255, 255, 255, 0.14) !important;
              margin: 2px 10px 6px 22px !important;
              padding: 2px 0 2px 6px !important;
            }

            body:not(.mini-navbar) #side-menu .nav-third-level {
              background-color: transparent !important;
              border-left: 1px solid rgba(255, 255, 255, 0.12) !important;
              margin: 2px 0 4px 8px !important;
              padding: 2px 0 2px 6px !important;
            }

            body:not(.mini-navbar) #side-menu .nav-second-level li a,
            body:not(.mini-navbar) #side-menu .nav-third-level li a {
              display: flex !important;
              align-items: center;
              justify-content: space-between;
              color: rgba(255, 255, 255, 0.68) !important;
              background-color: transparent !important;
              font-size: 12.5px !important;
              font-weight: 400 !important;
              padding: 8px 10px !important;
              margin: 2px 0 !important;
              border-radius: 7px !important;
              line-height: 1.3;
              white-space: nowrap !important;
              overflow: hidden;
              text-overflow: ellipsis;
              transition: all 0.15s ease;
            }

            body:not(.mini-navbar) #side-menu .nav-second-level li a:hover,
            body:not(.mini-navbar) #side-menu .nav-third-level li a:hover {
              color: #ffffff !important;
              background-color: rgba(255, 255, 255, 0.08) !important;
            }

            body:not(.mini-navbar) #side-menu .nav-second-level > li.active:has(ul) > a {
              color: #ffffff !important;
              font-weight: 600 !important;
              background-color: rgba(255, 255, 255, 0.06) !important;
            }

            body:not(.mini-navbar) #side-menu .nav-second-level > li._sk-current-page:not(:has(ul)) > a,
            body:not(.mini-navbar) #side-menu .nav-third-level > li._sk-current-page > a {
              background-color: var(--sk-primary) !important;
              color: #ffffff !important;
              font-weight: 600 !important;
            }

            body.mini-navbar #side-menu > li > a,
            html._sk-collapsed #side-menu > li > a {
              padding: 12px 0 !important;
              margin: 10px 11px !important;
              justify-content: center;
            }

            body.mini-navbar #side-menu > li > a i:first-child,
            html._sk-collapsed #side-menu > li > a i:first-child {
              margin-right: 0 !important;
              font-size: 16px !important;
            }

            body.mini-navbar #side-menu > li._sk-current-page > a,
            body.mini-navbar #side-menu > li._sk-current-page > a:focus,
            html._sk-collapsed #side-menu > li._sk-current-page > a,
            html._sk-collapsed #side-menu > li._sk-current-page > a:focus {
              background-color: var(--sk-primary) !important;
              color: #ffffff !important;
              box-shadow: none !important;
            }

            body.mini-navbar #side-menu > li.active:not(._sk-current-page) > a,
            body.mini-navbar #side-menu > li.active:not(._sk-current-page) > a:focus,
            html._sk-collapsed #side-menu > li.active:not(._sk-current-page) > a,
            html._sk-collapsed #side-menu > li.active:not(._sk-current-page) > a:focus {
              background-color: rgba(255, 255, 255, 0.12) !important;
              color: #ffffff !important;
              box-shadow: none !important;
            }

            body.mini-navbar #side-menu > li,
            html._sk-collapsed #side-menu > li {
              position: relative !important;
            }

            body.mini-navbar #side-menu .nav-second-level,
            html._sk-collapsed #side-menu .nav-second-level {
              position: absolute !important;
              left: 70px !important;
              top: 0 !important;
              min-width: 215px !important;
              background-color: #132442 !important;
              border: 1px solid rgba(255, 255, 255, 0.12) !important;
              border-radius: 12px !important;
              padding: 6px !important;
              margin: 0 !important;
              box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35) !important;
              z-index: 9999 !important;
            }

            body.mini-navbar #side-menu .nav-third-level,
            html._sk-collapsed #side-menu .nav-third-level {
              background-color: rgba(0, 0, 0, 0.22) !important;
              border-radius: 8px !important;
              padding: 4px !important;
              margin: 4px 0 0 0 !important;
            }

            body.mini-navbar #side-menu .nav-second-level li,
            body.mini-navbar #side-menu .nav-third-level li,
            html._sk-collapsed #side-menu .nav-second-level li,
            html._sk-collapsed #side-menu .nav-third-level li {
              margin: 0 !important;
              padding: 0 !important;
            }

            body.mini-navbar #side-menu .nav-second-level li:not(:last-child),
            body.mini-navbar #side-menu .nav-third-level li:not(:last-child),
            html._sk-collapsed #side-menu .nav-second-level li:not(:last-child),
            html._sk-collapsed #side-menu .nav-third-level li:not(:last-child) {
              margin-bottom: 2px !important;
            }

            body.mini-navbar #side-menu .nav-second-level li:last-child,
            body.mini-navbar #side-menu .nav-third-level li:last-child,
            html._sk-collapsed #side-menu .nav-second-level li:last-child,
            html._sk-collapsed #side-menu .nav-third-level li:last-child {
              margin-bottom: 0 !important;
              padding-bottom: 0 !important;
            }

            body.mini-navbar #side-menu .nav-second-level li a,
            body.mini-navbar #side-menu .nav-third-level li a,
            html._sk-collapsed #side-menu .nav-second-level li a,
            html._sk-collapsed #side-menu .nav-third-level li a {
              color: rgba(255, 255, 255, 0.88) !important;
              font-size: 13px !important;
              font-weight: 500 !important;
              padding: 9px 14px !important;
              border-radius: 8px !important;
              margin: 0 !important;
              white-space: nowrap !important;
            }

            body.mini-navbar #side-menu .nav-second-level li a:hover,
            body.mini-navbar #side-menu .nav-third-level li a:hover,
            body.mini-navbar #side-menu .nav-second-level li._sk-current-page:not(:has(ul)) > a,
            body.mini-navbar #side-menu .nav-third-level li._sk-current-page > a,
            html._sk-collapsed #side-menu .nav-second-level li a:hover,
            html._sk-collapsed #side-menu .nav-third-level li a:hover,
            html._sk-collapsed #side-menu .nav-second-level li._sk-current-page:not(:has(ul)) > a,
            html._sk-collapsed #side-menu .nav-third-level li._sk-current-page > a {
              color: #ffffff !important;
              background-color: var(--sk-primary) !important;
            }

            /* ── Area Konten Utama ── */
            #page-wrapper.gray-bg {
              background-color: var(--sk-bg) !important;
              min-height: 100vh;
            }

            /* ── Top Navbar Minimalis ── */
            .navbar-static-top.white-bg {
              background-color: rgba(255, 255, 255, 0.92) !important;
              backdrop-filter: blur(8px);
              border-bottom: 1px solid var(--sk-border) !important;
              padding: 8px 20px !important;
              width: 100% !important;
              display: flex !important;
              align-items: center !important;
              justify-content: flex-end !important;
            }

            ._sk-logout-modal {
              position: fixed;
              inset: 0;
              z-index: 10060;
              display: flex;
              align-items: center;
              justify-content: center;
              background: rgba(13, 27, 51, 0.45);
              backdrop-filter: blur(3px);
            }

            ._sk-logout-modal[hidden] {
              display: none !important;
            }

            ._sk-logout-dialog {
              width: calc(100% - 32px);
              max-width: 360px;
              padding: 22px;
              border-radius: 16px;
              background: #ffffff;
              box-shadow: 0 20px 45px rgba(0, 0, 0, 0.2);
            }

            ._sk-logout-dialog h2 {
              margin: 0 0 8px;
              color: #111827;
              font-size: 18px;
              font-weight: 700;
            }

            ._sk-logout-dialog p {
              margin: 0;
              color: #6b7280;
              font-size: 14px;
              line-height: 1.55;
            }

            ._sk-logout-actions {
              display: flex;
              gap: 10px;
              margin-top: 22px;
            }

            ._sk-logout-actions button {
              flex: 1;
              min-height: 40px;
              border: 0;
              border-radius: 9px;
              font: inherit;
              font-size: 14px;
              font-weight: 600;
              cursor: pointer;
            }

            ._sk-logout-cancel {
              background: #f3f4f6;
              color: #374151;
            }

            ._sk-logout-confirm {
              background: #dc2626;
              color: #ffffff;
            }

            .navbar-static-top.white-bg::before,
            .navbar-static-top.white-bg::after,
            .navbar-static-top .navbar-header::before,
            .navbar-static-top .navbar-header::after,
            .navbar-top-links::before,
            .navbar-top-links::after {
              display: none !important;
              content: none !important;
            }

            .navbar-static-top .navbar-header,
            .navbar-minimalize {
              display: none !important;
            }

            .navbar-top-links {
              float: none !important;
              display: flex !important;
              align-items: center !important;
              gap: 10px;
              margin: 0 0 0 auto !important;
            }

            .navbar-top-links > li.dropdown {
              display: none !important;
            }

            .navbar-top-links > li {
              display: inline-flex !important;
              align-items: center !important;
              margin: 0 !important;
            }

            .navbar-top-links .welcome-message {
              margin: 0 !important;
              display: inline-flex !important;
              align-items: center !important;
            }

            ._sk-smt-pill {
              display: inline-flex;
              align-items: center;
              gap: 7px;
              background-color: var(--sk-primary-soft);
              border: 1px solid rgba(26, 79, 214, 0.16);
              color: var(--sk-primary);
              font-size: 12.5px;
              font-weight: 600;
              padding: 6px 13px;
              border-radius: 999px;
              line-height: 1.2;
              white-space: nowrap;
            }

            ._sk-smt-dot {
              width: 7px;
              height: 7px;
              border-radius: 50%;
              background-color: var(--sk-primary);
              flex-shrink: 0;
            }

            .navbar-top-links a[href*="/logout"] {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              width: 36px !important;
              height: 36px !important;
              padding: 0 !important;
              min-height: auto !important;
              border-radius: 9px !important;
              border: 1px solid var(--sk-border) !important;
              background-color: #ffffff !important;
              color: var(--sk-muted) !important;
              transition: all 0.18s ease !important;
            }

            .navbar-top-links a[href*="/logout"]:hover {
              background-color: #fef2f2 !important;
              border-color: #fecaca !important;
              color: #dc2626 !important;
            }

            /* Page Heading (Judul Halaman) */
            .page-heading {
              background: transparent !important;
              border-bottom: none !important;
              padding: 22px 15px 6px !important;
            }

            .page-heading h2 {
              font-size: 22px !important;
              font-weight: 700 !important;
              color: var(--sk-text) !important;
              letter-spacing: -0.3px;
            }

            /* ── Kartu Modern (Menggantikan .ibox Inspinia & standalone .ibox-content) ── */
            .ibox {
              background: var(--sk-card);
              border-radius: 14px !important;
              border: 1px solid var(--sk-border) !important;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03) !important;
              margin-bottom: 22px !important;
              overflow: hidden;
            }

            .wrapper-content > .row > div > .ibox-content,
            .wrapper-content > .row > .ibox-content {
              background: var(--sk-card) !important;
              border-radius: 14px !important;
              border: 1px solid var(--sk-border) !important;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03) !important;
              margin-bottom: 22px !important;
              padding: 24px !important;
              float: none !important;
              width: 100% !important;
            }

            .ibox-title {
              background-color: #ffffff !important;
              border-top: none !important;
              border-bottom: 1px solid #f1f3f5 !important;
              padding: 16px 20px !important;
              min-height: auto !important;
              display: flex;
              align-items: center;
              justify-content: space-between;
            }

            .ibox-title h5 {
              font-size: 15px !important;
              font-weight: 700 !important;
              color: var(--sk-text) !important;
              margin: 0 !important;
            }

            .ibox-content {
              background-color: #ffffff !important;
              border-top: none !important;
              padding: 20px !important;
            }

            .ibox-content h2 {
              font-size: 17px !important;
              font-weight: 700 !important;
              color: var(--sk-text) !important;
              margin-top: 0 !important;
              margin-bottom: 12px !important;
            }

            .hr-line-dashed {
              border-top: 1px solid #f1f3f5 !important;
              margin: 14px 0 20px !important;
            }

            /* ── Grid Dashboard 2 Kolom Sejajar (Data & Grafik IP per Semester) ── */
            ._sk-dash-row {
              display: flex !important;
              flex-wrap: wrap;
              align-items: stretch;
            }

            ._sk-dash-row > [class*="col-"] {
              display: flex;
              flex-direction: column;
            }

            ._sk-dash-row > [class*="col-"] > .ibox {
              flex: 1;
              display: flex;
              flex-direction: column;
              overflow: visible !important;
            }

            ._sk-dash-row > [class*="col-"] > .ibox > .ibox-title {
              border-radius: 14px 14px 0 0;
            }

            ._sk-dash-row > [class*="col-"] > .ibox > .ibox-content {
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: flex-start !important;
              border-radius: 0 0 14px 14px;
            }

            ._sk-dash-row > [class*="col-"] > .ibox > .ibox-content._sk-data-content {
              justify-content: flex-start !important;
            }

            /* ── Widget Grafik Minimalis IP per Semester ── */
            ._sk-ip-header-link {
              font-size: 12px;
              font-weight: 600;
              color: #1a4fd6 !important;
              text-decoration: none !important;
              padding: 6px 12px !important;
              border: none !important;
              border-radius: 8px !important;
              background: #eff4ff !important;
              box-shadow: none !important;
              transition: all 0.15s ease;
            }

            ._sk-ip-header-link:hover,
            ._sk-ip-header-link:focus {
              background: #1a4fd6 !important;
              color: #ffffff !important;
              box-shadow: none !important;
            }

            ._sk-account-card {
              background: #f8fafc !important;
              border: 1px solid #e2e8f0 !important;
              border-radius: 10px !important;
              padding: 12px 14px !important;
              margin-top: 12px !important;
            }

            ._sk-account-card-header,
            ._sk-account-row,
            ._sk-account-value-group {
              display: flex !important;
              align-items: center !important;
            }

            ._sk-account-card-header,
            ._sk-account-row {
              justify-content: space-between !important;
              gap: 10px !important;
            }

            ._sk-account-card-header {
              margin-bottom: 10px !important;
              font-size: 11.5px !important;
              font-weight: 700 !important;
              color: #334155 !important;
            }

            ._sk-account-card-header a {
              color: #1a4fd6 !important;
              font-size: 11.5px !important;
              font-weight: 600 !important;
              text-decoration: none !important;
              white-space: nowrap;
            }

            ._sk-account-row {
              padding: 6px 0 !important;
              border-top: 1px solid #e2e8f0 !important;
              font-size: 12px !important;
            }

            ._sk-account-label {
              flex: 0 0 88px !important;
              color: #64748b !important;
            }

            ._sk-account-value-group {
              justify-content: flex-end !important;
              gap: 7px !important;
              min-width: 0 !important;
              flex-wrap: wrap !important;
            }

            ._sk-account-value {
              flex: 1 1 auto !important;
              min-width: 0 !important;
              color: #334155 !important;
              font-size: 12px !important;
              overflow-wrap: anywhere !important;
              text-align: right !important;
            }

            ._sk-account-action {
              flex: 0 0 auto !important;
              width: 28px !important;
              height: 28px !important;
              padding: 0 !important;
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              background: #ffffff !important;
              color: #475569 !important;
              border: 1px solid #e2e8f0 !important;
              border-radius: 7px !important;
              box-shadow: none !important;
              cursor: pointer !important;
            }

            ._sk-account-action svg {
              width: 14px;
              height: 14px;
              display: block;
            }

            ._sk-account-note {
              margin-top: 4px !important;
              color: #64748b !important;
              font-size: 11px !important;
            }

            ._sk-ip-stats {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 10px;
              margin-bottom: 18px;
            }

            ._sk-ip-stat-box {
              background: #f8fafc;
              border: 1px solid #f1f5f9;
              border-radius: 10px;
              padding: 10px 12px;
            }

            ._sk-ip-stat-label {
              font-size: 11px;
              font-weight: 600;
              color: var(--sk-muted);
              text-transform: uppercase;
              letter-spacing: 0.3px;
              margin-bottom: 3px;
            }

            ._sk-ip-stat-val {
              font-size: 18px;
              font-weight: 700;
              color: var(--sk-text);
              line-height: 1.2;
            }

            ._sk-ip-stat-val._sk-primary-txt {
              color: var(--sk-primary);
            }

            ._sk-ip-chart-wrap {
              position: relative;
              width: 100%;
              flex: 1;
              min-height: 250px;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-top: 8px;
            }

            ._sk-ip-svg {
              width: 100%;
              height: auto;
              overflow: visible;
              display: block;
            }

            ._sk-ip-node {
              cursor: pointer;
            }

            ._sk-ip-point {
              transition: r 0.15s ease, stroke-width 0.15s ease;
            }

            ._sk-ip-node:hover ._sk-ip-point {
              r: 4.5;
              stroke-width: 2;
            }

            ._sk-ip-val-label {
              transition: opacity 0.15s ease;
              pointer-events: none;
              user-select: none;
            }

            ._sk-ip-node:hover ._sk-ip-val-label {
              opacity: 0;
            }

            ._sk-ip-tooltip {
              position: absolute;
              pointer-events: none;
              background: #0d1b33;
              color: #ffffff;
              padding: 8px 12px;
              border-radius: 9px;
              font-size: 11.5px;
              line-height: 1.45;
              box-shadow: 0 10px 24px rgba(13, 27, 51, 0.28);
              transform: translate(-50%, calc(-100% - 12px));
              opacity: 0;
              transition: opacity 0.14s ease, transform 0.14s ease;
              white-space: nowrap;
              z-index: 50;
            }

            ._sk-ip-tooltip._sk-align-left {
              transform: translate(-12px, calc(-100% - 12px));
            }

            ._sk-ip-tooltip._sk-align-right {
              transform: translate(calc(-100% + 12px), calc(-100% - 12px));
            }

            ._sk-ip-tooltip.visible {
              opacity: 1;
            }

            ._sk-ip-tooltip strong {
              color: #ffffff !important;
              font-size: 12.5px;
              font-weight: 700;
            }

            ._sk-ip-tooltip span {
              color: rgba(255, 255, 255, 0.8) !important;
            }

            ._sk-ip-empty {
              text-align: center;
              color: var(--sk-muted);
              font-size: 13px;
              padding: 36px 16px;
            }

            /* ── Widget Progres Kelulusan pada kartu Data ── */
            ._sk-grad-widget {
              border-top: 1px solid #f1f5f9;
              padding-top: 16px;
              margin-top: 16px;
            }

            ._sk-grad-header {
              display: flex;
              align-items: flex-start;
              justify-content: space-between;
              gap: 12px;
              margin-bottom: 10px;
            }

            ._sk-grad-title {
              font-size: 13.5px;
              font-weight: 700;
              color: var(--sk-text);
              line-height: 1.3;
            }

            ._sk-grad-sub {
              font-size: 12px;
              font-weight: 500;
              color: var(--sk-muted);
              margin-top: 2px;
            }

            ._sk-grad-pct {
              font-size: 14px;
              font-weight: 700;
              color: #16a34a;
              white-space: nowrap;
              line-height: 1.3;
            }

            ._sk-grad-chart {
              width: 100%;
              height: 95px;
              margin-top: 10px;
              overflow: hidden;
              border-radius: 10px;
            }

            ._sk-grad-svg {
              display: block;
              width: 100%;
              height: 95px;
            }

            ._sk-grad-svg ._sk-grad-grid {
              stroke: #e2e8f0;
              stroke-width: 1;
              stroke-dasharray: 3 3;
            }

            /* ── Kartu Nilai Terbaru Semester Ini ── */
            ._sk-grades-title-wrap {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 8px;
              min-width: 0;
            }

            ._sk-grades-term-pill {
              display: inline-flex;
              align-items: center;
              padding: 3px 9px;
              border-radius: 999px;
              background: #f1f5f9;
              color: #475569;
              font-size: 11.5px;
              font-weight: 600;
              white-space: nowrap;
            }

            ._sk-grades-term-pill[hidden] {
              display: none;
            }

            ._sk-grades-list {
              display: flex;
              flex-direction: column;
              gap: 10px;
            }

            ._sk-grade-item {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 14px;
              padding: 12px 14px;
              border-radius: 10px;
              background: #f8fafc;
              border: 1px solid #f1f5f9;
              transition: border-color 0.15s ease, background-color 0.15s ease;
            }

            ._sk-grade-item:hover {
              background: #ffffff;
              border-color: #e2e8f0;
            }

            ._sk-grade-info {
              min-width: 0;
              flex: 1;
            }

            ._sk-grade-title-row {
              display: flex;
              align-items: center;
              flex-wrap: wrap;
              gap: 7px;
              margin-bottom: 3px;
            }

            ._sk-grade-name {
              font-size: 13.5px;
              font-weight: 600;
              color: var(--sk-text);
              line-height: 1.35;
            }

            ._sk-grade-new-badge {
              display: inline-flex;
              align-items: center;
              padding: 2px 7px;
              border-radius: 999px;
              background: #dcfce7;
              color: #15803d;
              border: 1px solid #bbf7d0;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.4px;
              text-transform: uppercase;
              line-height: 1.2;
              flex-shrink: 0;
            }

            ._sk-grade-meta {
              font-size: 12px;
              font-weight: 500;
              color: var(--sk-muted);
              line-height: 1.35;
            }

            ._sk-grade-badge {
              min-width: 44px;
              height: 34px;
              padding: 0 12px;
              border-radius: 9px;
              font-size: 13.5px;
              font-weight: 700;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
              background: var(--sk-primary-soft);
              color: var(--sk-primary);
              border: 1px solid rgba(26, 79, 214, 0.16);
            }

            ._sk-grade-badge._sk-grade-a {
              background: #dcfce7;
              color: #15803d;
              border-color: #bbf7d0;
            }

            ._sk-grade-badge._sk-grade-b {
              background: #dbeafe;
              color: #1d4ed8;
              border-color: #bfdbfe;
            }

            ._sk-grade-badge._sk-grade-c {
              background: #fef3c7;
              color: #b45309;
              border-color: #fde68a;
            }

            ._sk-grade-badge._sk-grade-d {
              background: #fee2e2;
              color: #b91c1c;
              border-color: #fecaca;
            }

            ._sk-grades-empty {
              text-align: center;
              color: var(--sk-muted);
              font-size: 13px;
              padding: 24px 16px;
            }

            /* ── Alert Info & Warning ── */
            .alert-info {
              background-color: var(--sk-primary-soft) !important;
              border: 1px solid rgba(26, 79, 214, 0.18) !important;
              color: #1e3a8a !important;
              border-radius: 12px !important;
              padding: 14px 18px !important;
              font-size: 13px !important;
              line-height: 1.55;
            }

            .alert-info a {
              color: var(--sk-primary) !important;
              font-weight: 700 !important;
              text-decoration: underline !important;
            }

            .page-heading .alert-warning {
              background-color: #ffffff !important;
              border: 1px solid var(--sk-border) !important;
              border-radius: 14px !important;
              padding: 18px 22px !important;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03) !important;
              margin-top: 10px !important;
              margin-bottom: 0 !important;
            }

            .page-heading .alert-warning table td {
              padding: 3px 6px 3px 0 !important;
              font-size: 13px !important;
              color: var(--sk-text) !important;
            }

            .page-heading .alert-warning table td:first-child {
              width: 245px !important;
              color: var(--sk-muted) !important;
            }

            .page-heading .alert-warning b[style*="color:blue"] {
              color: var(--sk-primary) !important;
            }

            /* ── Halaman Edit Profil: Tabs & Form Layout ── */
            .tabs-container .nav-tabs2.desktop {
              margin-bottom: 8px;
            }

            .tabs-container .nav-tabs2 .btn-group {
              display: flex !important;
              flex-wrap: wrap;
              gap: 6px;
              background-color: #f3f4f6;
              padding: 6px;
              border-radius: 12px;
              width: 100%;
            }

            .tabs-container .nav-tabs2 .btn-group > .btn,
            .tabs-container .nav-tabs.phone .btn-group > .btn {
              float: none !important;
              margin: 0 !important;
              border-radius: 8px !important;
              border: none !important;
              background-color: transparent !important;
              color: var(--sk-muted) !important;
              font-size: 12.5px !important;
              font-weight: 600 !important;
              padding: 8px 14px !important;
              box-shadow: none !important;
              transform: none !important;
            }

            .tabs-container .nav-tabs2 .btn-group > .btn:hover,
            .tabs-container .nav-tabs.phone .btn-group > .btn:hover {
              color: var(--sk-text) !important;
              background-color: rgba(255, 255, 255, 0.6) !important;
            }

            .tabs-container .nav-tabs2 .btn-group > .btn.active,
            .tabs-container .nav-tabs.phone .btn-group > .btn.active {
              background-color: var(--sk-primary) !important;
              color: #ffffff !important;
              box-shadow: none !important;
            }

            .tabs-container .panel-body {
              border: none !important;
              padding: 8px 0 !important;
              background: transparent !important;
            }

            .tabs-container .panel-body h4 {
              font-size: 14.5px !important;
              font-weight: 700 !important;
              color: var(--sk-text) !important;
              margin: 6px 0 16px !important;
              padding-bottom: 8px;
              border-bottom: 1px solid #f1f3f5;
            }

            #form .form-group {
              margin-bottom: 14px !important;
              display: flex;
              flex-wrap: wrap;
              align-items: flex-start;
            }

            #form .control-label {
              text-align: left !important;
              font-size: 12.5px !important;
              font-weight: 600 !important;
              color: #374151 !important;
              padding-top: 9px !important;
              line-height: 1.35;
            }

            #tab-1 .panel-body > .col-lg-8 {
              padding-left: 0 !important;
            }

            #tab-1 .panel-body > .col-lg-4 {
              padding-right: 0 !important;
            }

            #tab-1 .col-lg-4 .form-group {
              flex-direction: column;
              align-items: center;
              background: #f9fafb;
              border: 1px solid var(--sk-border);
              border-radius: 12px;
              padding: 16px;
            }

            #tab-1 .col-lg-4 .control-label {
              width: 100% !important;
              text-align: center !important;
              padding-top: 0 !important;
              margin-bottom: 10px;
            }

            #tab-1 .col-lg-4 .col-lg-9 {
              width: 100% !important;
              padding: 0 !important;
            }

            img.crop,
            #display.crop {
              max-width: 100% !important;
              width: 180px !important;
              height: 230px !important;
              border-radius: 12px !important;
              object-fit: cover;
              border: 1px solid var(--sk-border);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
            }

            #formEmail .form-group {
              margin-bottom: 14px !important;
            }

            #formEmail .control-label {
              text-align: left !important;
              font-size: 12.5px !important;
              font-weight: 600 !important;
              color: #374151 !important;
            }

            #td-pass code {
              background-color: var(--sk-primary-soft) !important;
              color: var(--sk-primary) !important;
              padding: 3px 8px;
              border-radius: 6px;
              font-weight: 600;
              font-size: 13px !important;
            }

            /* ── Tombol & Label ── */
            .btn {
              border-radius: 8px !important;
              font-weight: 600 !important;
              font-size: 13px !important;
              padding: 8px 16px !important;
              transition: all 0.18s ease !important;
            }

            .btn-xs {
              padding: 5px 12px !important;
              font-size: 12px !important;
            }

            .btn-primary,
            .btn-success,
            .table a.btn-primary,
            .table a.btn-success {
              background-color: var(--sk-primary) !important;
              border-color: var(--sk-primary) !important;
              color: #ffffff !important;
              text-decoration: none !important;
            }

            .btn-primary:hover,
            .btn-primary:focus,
            .btn-success:hover,
            .btn-success:focus,
            .table a.btn-primary:hover,
            .table a.btn-success:hover {
              background-color: #153eab !important;
              border-color: #153eab !important;
              color: #ffffff !important;
              transform: translateY(-1px);
            }

            .btn,
            .btn:hover,
            .btn:focus,
            .btn:active,
            .btn.active,
            .btn-primary,
            .btn-primary:hover,
            .btn-primary:focus,
            .btn-primary:active,
            .btn-primary.active,
            .btn-success,
            .btn-success:hover,
            .btn-success:focus,
            .btn-success:active,
            .btn-success.active {
              box-shadow: none !important;
              outline: none !important;
            }

            .btn-danger {
              background-color: #ef4444 !important;
              border-color: #ef4444 !important;
              color: #ffffff !important;
            }

            .btn-danger:hover {
              background-color: #dc2626 !important;
              border-color: #dc2626 !important;
            }

            .btn-warning {
              background-color: #f59e0b !important;
              border-color: #f59e0b !important;
              color: #ffffff !important;
            }

            .label-primary,
            .badge-primary {
              background-color: var(--sk-primary) !important;
              border-radius: 6px !important;
              padding: 4px 8px !important;
              font-weight: 600 !important;
              color: #ffffff !important;
            }

            /* ── List Akun & Semester di Kanan ── */
            #navigation.akunlist > li > a,
            #navsmt.smtlist > li > a {
              border-radius: 9px !important;
              padding: 10px 14px !important;
              margin-bottom: 6px !important;
              font-size: 13px !important;
              font-weight: 500 !important;
              color: var(--sk-text) !important;
              background-color: #f9fafb !important;
              border: 1px solid transparent !important;
              transition: all 0.15s ease;
            }

            #navigation.akunlist > li > a:hover,
            #navsmt.smtlist > li > a:hover {
              background-color: var(--sk-primary-soft) !important;
              color: var(--sk-primary) !important;
            }

            #navigation.akunlist > li > a.active,
            #navigation.akunlist > li > a.active:hover,
            #navigation.akunlist > li > a.active:focus,
            #navsmt.smtlist > li > a.active,
            #navsmt.smtlist > li > a.active:hover,
            #navsmt.smtlist > li > a.active:focus,
            .choose {
              background-color: var(--sk-primary) !important;
              color: #ffffff !important;
              font-weight: 600 !important;
              box-shadow: none !important;
            }

            #navigation.akunlist > li > a.active i,
            #navigation.akunlist > li > a.active span,
            #navsmt.smtlist > li > a.active span {
              background-color: transparent !important;
              color: #ffffff !important;
            }

            /* ── Tabel & DataTables ── */
            .table {
              border-color: var(--sk-border) !important;
            }

            .table > thead > tr > th {
              background-color: #f8fafc !important;
              color: var(--sk-muted) !important;
              font-size: 12px !important;
              font-weight: 700 !important;
              text-transform: uppercase;
              letter-spacing: 0.4px;
              border-bottom: 1px solid var(--sk-border) !important;
              padding: 12px 14px !important;
            }

            .table > tbody > tr > td {
              padding: 12px 14px !important;
              vertical-align: middle !important;
              border-top: 1px solid #f1f5f9 !important;
              font-size: 13.5px;
            }

            .table-hover > tbody > tr:hover {
              background-color: #f8fafc !important;
            }

            .table a:not(.btn) {
              color: var(--sk-primary) !important;
              font-weight: 600;
              text-decoration: none !important;
            }

            .table a:not(.btn):hover {
              text-decoration: underline !important;
            }

            /* ── Tombol Expand Minimalis (Pengganti + Bulat Hijau di KHS > Lihat Nilai) ── */
            table.dataTable tbody td.details-control,
            table.dataTable tbody tr.details td.details-control,
            table.dataTable tbody tr.shown td.details-control {
              background: none !important;
              background-image: none !important;
              text-align: center !important;
              vertical-align: middle !important;
              width: 44px !important;
              padding: 8px 6px !important;
              cursor: pointer !important;
            }

            table.dataTable tbody td.details-control::before,
            table.dataTable tbody tr.details td.details-control::before,
            table.dataTable tbody tr.shown td.details-control::before {
              content: "" !important;
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              position: static !important;
              width: 24px !important;
              height: 24px !important;
              border-radius: 7px !important;
              border: 1px solid var(--sk-border) !important;
              background-color: #f8fafc !important;
              background-repeat: no-repeat !important;
              background-position: center !important;
              background-size: 13px 13px !important;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 18 15 12 9 6'/%3E%3C/svg%3E") !important;
              box-shadow: none !important;
              color: transparent !important;
              transition: all 0.18s ease !important;
            }

            table.dataTable tbody td.details-control:hover::before {
              border-color: rgba(26, 79, 214, 0.35) !important;
              background-color: var(--sk-primary-soft) !important;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231a4fd6' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 18 15 12 9 6'/%3E%3C/svg%3E") !important;
            }

            table.dataTable tbody tr.details td.details-control::before,
            table.dataTable tbody tr.shown td.details-control::before {
              border-color: var(--sk-primary) !important;
              background-color: var(--sk-primary) !important;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") !important;
            }

            table.dataTable tbody tr.details + tr > td {
              background-color: #f8fafc !important;
              padding: 14px 20px 14px 52px !important;
              border-top: none !important;
            }

            table.dataTable tbody tr.details + tr > td table {
              background-color: #ffffff;
              border: 1px solid var(--sk-border);
              border-radius: 10px;
              border-collapse: separate;
              border-spacing: 0;
              overflow: hidden;
              min-width: 280px;
            }

            table.dataTable tbody tr.details + tr > td table td {
              padding: 7px 12px !important;
              font-size: 12.5px !important;
              border-bottom: 1px solid #f1f5f9 !important;
            }

            table.dataTable tbody tr.details + tr > td table tr:last-child td {
              border-bottom: none !important;
            }

            /* Input, Select, Textarea & Select2 */
            .dataTables_wrapper input[type="search"],
            .dataTables_wrapper select,
            .form-control,
            .select2-container--default .select2-selection--single {
              border: 1.5px solid var(--sk-border) !important;
              border-radius: 8px !important;
              background-color: #f9fafb !important;
              padding: 7px 12px !important;
              height: auto !important;
              font-size: 13px !important;
              color: var(--sk-text) !important;
              box-shadow: none !important;
              transition: border-color 0.2s, background 0.2s;
            }

            .form-control[disabled],
            .form-control[readonly],
            fieldset[disabled] .form-control {
              background-color: #f3f4f6 !important;
              color: #6b7280 !important;
              cursor: not-allowed;
              opacity: 0.9;
            }

            .dataTables_wrapper input[type="search"]:focus,
            .form-control:focus {
              border-color: var(--sk-primary) !important;
              background-color: #ffffff !important;
              box-shadow: none !important;
              outline: none !important;
            }

            /* Pagination DataTables */
            .pagination > li > a,
            .pagination > li > span {
              border-radius: 8px !important;
              margin: 0 2px;
              border: 1px solid var(--sk-border) !important;
              color: var(--sk-text) !important;
              font-size: 12.5px;
              font-weight: 500;
            }

            .pagination > .active > a,
            .pagination > .active > span,
            .pagination > .active > a:hover {
              background-color: var(--sk-primary) !important;
              border-color: var(--sk-primary) !important;
              color: #ffffff !important;
            }

            /* ── Modal Berita ── */
            .modal-content {
              border-radius: 16px !important;
              border: none !important;
              box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2) !important;
              overflow: hidden;
            }

            .modal-header {
              border-bottom: 1px solid var(--sk-border) !important;
              padding: 18px 24px !important;
            }

            .modal-body {
              padding: 22px 24px !important;
            }

            /* ── Footer ── */
            .footer {
              position: relative !important;
              bottom: auto !important;
              left: auto !important;
              right: auto !important;
              width: 100% !important;
              margin-top: 24px !important;
              background: transparent !important;
              border-top: 1px solid var(--sk-border) !important;
              color: var(--sk-muted) !important;
              font-size: 12.5px;
              padding: 16px 20px !important;
              clear: both !important;
              z-index: 1 !important;
            }

            .footer a {
              color: var(--sk-primary) !important;
              font-weight: 600;
            }

            /* Sembunyikan elemen navigasi mobile pada desktop */
            ._sk-mobile-menu-btn,
            ._sk-mobile-backdrop {
              display: none;
            }
          }

          @media screen and (min-width: 769px) {
            /* ── Sticky / Fixed Sidebar pada Desktop ── */
            .navbar-static-side {
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              bottom: 0 !important;
              width: 220px !important;
              height: 100vh !important;
              z-index: 2001 !important;
              display: flex !important;
              flex-direction: column !important;
            }

            html._sk-collapsed .navbar-static-side,
            body.mini-navbar .navbar-static-side {
              width: 70px !important;
            }

            .navbar-static-side .sidebar-collapse {
              flex: 1 1 auto !important;
              height: 100% !important;
              overflow-y: auto !important;
              overflow-x: hidden !important;
              scrollbar-width: thin;
              scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
            }

            html._sk-collapsed .navbar-static-side .sidebar-collapse,
            body.mini-navbar .navbar-static-side .sidebar-collapse {
              overflow: visible !important;
            }

            #page-wrapper {
              margin-left: 220px !important;
            }

            .navbar-static-top.white-bg {
              height: 72px !important;
              min-height: 72px !important;
              box-sizing: border-box;
              justify-content: space-between !important;
              padding: 0 24px !important;
            }

            .nav-header {
              position: sticky !important;
              top: 0 !important;
              z-index: 15 !important;
              height: 72px !important;
              min-height: 72px !important;
              max-height: 72px !important;
              box-sizing: border-box !important;
              overflow: hidden;
              padding: 0 42px 0 14px !important;
              display: flex !important;
              align-items: center !important;
              order: initial;
            }

            body.mini-navbar .nav-header,
            html._sk-collapsed .nav-header {
              padding: 0 !important;
              justify-content: center !important;
            }

            .nav-header .profile-element {
              display: flex !important;
              align-items: center !important;
              gap: 10px !important;
              text-align: left !important;
              width: 100%;
              min-width: 0;
            }

            .nav-header .photo-f {
              width: 36px !important;
              height: 36px !important;
              margin: 0 !important;
              flex-shrink: 0;
              border-radius: 50%;
              border-width: 1.5px !important;
            }

            .nav-header .profile-element a.dropdown-toggle {
              flex: 1;
              min-width: 0;
              text-align: left !important;
            }

            .nav-header .profile-element .clear {
              display: flex;
              flex-direction: column;
              justify-content: center;
              min-width: 0;
              flex: 1;
              text-align: left;
            }

            .nav-header .profile-element .block {
              display: block;
            }

            .nav-header .profile-element strong {
              display: block;
              font-size: 12.5px !important;
              font-weight: 700 !important;
              line-height: 1.25 !important;
              white-space: nowrap !important;
              overflow: hidden !important;
              text-overflow: ellipsis !important;
              min-width: 0;
            }

            .nav-header .text-muted {
              font-size: 11px !important;
              line-height: 1.2 !important;
              margin-top: 2px !important;
            }

            .nav-header #_sk-sidebar-close {
              top: 50% !important;
              right: 10px !important;
              transform: translateY(-50%) !important;
              width: 28px !important;
              height: 28px !important;
            }

            ._sk-header-page-title {
              font-size: 18px;
              font-weight: 700;
              color: var(--sk-text);
              letter-spacing: -0.3px;
              margin: 0;
            }

            .page-heading {
              padding: 0 15px !important;
            }

            .page-heading h2,
            .page-heading .breadcrumb {
              display: none !important;
            }

            .page-heading .alert-warning {
              margin-top: 18px !important;
            }

            .tabs-container .nav-tabs,
            .tabs-container .nav-tabs2,
            .tabs-container .nav-tabs .btn-group,
            .tabs-container .nav-tabs2 .btn-group {
              display: inline-flex !important;
              width: auto !important;
              max-width: 100%;
              align-items: center;
              gap: 4px;
              padding: 5px;
              border-radius: 10px;
            }

            ._sk-mobile-tab-select {
              display: none !important;
            }
          }

          /* ── Optimasi Tampilan Mobile (<= 768px, Desktop & Print tidak terpengaruh) ── */
          @media screen and (max-width: 768px) {
            ._sk-header-page-title {
              display: none !important;
            }

            html,
            body,
            #wrapper {
              overflow-x: hidden !important;
              max-width: 100vw !important;
            }

            /* 1. Reset offset sidebar desktop & ubah sidebar jadi off-canvas drawer */
            #page-wrapper,
            body.mini-navbar #page-wrapper,
            html._sk-collapsed #page-wrapper {
              margin: 0 !important;
              margin-left: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              height: auto !important;
              min-height: 100dvh !important;
              overflow-x: hidden !important;
              overflow-y: visible !important;
              padding: 54px 0 12px !important;
            }

            .navbar-static-side,
            body.mini-navbar .navbar-static-side,
            html._sk-collapsed .navbar-static-side {
              display: block !important;
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              width: 260px !important;
              max-width: 82vw !important;
              height: 100vh !important;
              height: 100dvh !important;
              height: var(--sk-vvh, 100dvh) !important;
              max-height: var(--sk-vvh, 100dvh) !important;
              overflow: hidden !important;
              z-index: 10050 !important;
              transform: translateX(-100%) !important;
              transition: transform 0.25s ease !important;
              box-shadow: none !important;
            }

            html._sk-mobile-nav-open .navbar-static-side,
            html._sk-mobile-nav-open body.mini-navbar .navbar-static-side {
              transform: translateX(0) !important;
              z-index: 10055 !important;
              pointer-events: auto !important;
              box-shadow: 12px 0 36px rgba(0, 0, 0, 0.35) !important;
            }

            html._sk-mobile-nav-open .navbar-static-side * {
              pointer-events: auto !important;
            }

            html._sk-mobile-nav-open body {
              overflow: hidden !important;
            }

            ._sk-mobile-backdrop {
              display: block !important;
              position: fixed !important;
              inset: 0 !important;
              background: rgba(13, 27, 51, 0.55) !important;
              backdrop-filter: blur(2px);
              z-index: 10040 !important;
              opacity: 0 !important;
              pointer-events: none !important;
              transition: opacity 0.25s ease !important;
            }

            html._sk-mobile-nav-open ._sk-mobile-backdrop {
              opacity: 1 !important;
              pointer-events: auto !important;
            }

            ._sk-mobile-backdrop[hidden],
            ._sk-mobile-menu-btn[hidden] {
              display: none !important;
            }

            /* Tampilkan profil & label menu lengkap di dalam drawer mobile */
            body.mini-navbar .nav-header,
            html._sk-collapsed .nav-header {
              display: block !important;
              padding: 26px 18px 20px !important;
            }

            body.mini-navbar .nav-header .profile-element,
            html._sk-collapsed .nav-header .profile-element {
              display: block !important;
            }

            body.mini-navbar .nav-header .logo-element,
            html._sk-collapsed .nav-header .logo-element {
              display: none !important;
            }

            body.mini-navbar ._sk-sidebar-close-btn,
            html._sk-collapsed ._sk-sidebar-close-btn,
            ._sk-sidebar-close-btn {
              display: inline-flex !important;
            }

            body.mini-navbar #side-menu > li > a,
            html._sk-collapsed #side-menu > li > a {
              padding: 10px 14px !important;
              margin: 4px 10px !important;
              justify-content: flex-start !important;
            }

            body.mini-navbar #side-menu > li > a i:first-child,
            html._sk-collapsed #side-menu > li > a i:first-child {
              margin-right: 10px !important;
              font-size: 14px !important;
            }

            body.mini-navbar #side-menu > li > a > .nav-label,
            html._sk-collapsed #side-menu > li > a > .nav-label {
              display: block !important;
              flex: 1 !important;
            }

            body.mini-navbar #side-menu > li > a > .fa.arrow,
            html._sk-collapsed #side-menu > li > a > .fa.arrow {
              display: inline-block !important;
            }

            /* Kembalikan submenu drawer mobile ke mode inline menjorok (bukan melayang absolute) */
            body.mini-navbar #side-menu .nav-second-level,
            html._sk-collapsed #side-menu .nav-second-level {
              position: static !important;
              left: auto !important;
              top: auto !important;
              min-width: 0 !important;
              width: auto !important;
              background-color: transparent !important;
              border: none !important;
              border-left: 1px solid rgba(255, 255, 255, 0.14) !important;
              border-radius: 0 !important;
              box-shadow: none !important;
              margin: 2px 10px 6px 22px !important;
              padding: 2px 0 2px 6px !important;
              z-index: auto !important;
            }

            body.mini-navbar #side-menu .nav-second-level:not(.in):not(.collapsing),
            html._sk-collapsed #side-menu .nav-second-level:not(.in):not(.collapsing) {
              display: none !important;
            }

            body.mini-navbar #side-menu .nav-third-level,
            html._sk-collapsed #side-menu .nav-third-level {
              position: static !important;
              background-color: transparent !important;
              border-left: 1px solid rgba(255, 255, 255, 0.12) !important;
              border-radius: 0 !important;
              margin: 2px 0 4px 8px !important;
              padding: 2px 0 2px 6px !important;
            }

            body.mini-navbar #side-menu .nav-second-level li:not(:last-child),
            body.mini-navbar #side-menu .nav-third-level li:not(:last-child),
            html._sk-collapsed #side-menu .nav-second-level li:not(:last-child),
            html._sk-collapsed #side-menu .nav-third-level li:not(:last-child) {
              margin-bottom: 0 !important;
            }

            body.mini-navbar #side-menu .nav-second-level li a,
            body.mini-navbar #side-menu .nav-third-level li a,
            html._sk-collapsed #side-menu .nav-second-level li a,
            html._sk-collapsed #side-menu .nav-third-level li a {
              color: rgba(255, 255, 255, 0.68) !important;
              font-size: 12.5px !important;
              font-weight: 400 !important;
              padding: 8px 10px !important;
              margin: 2px 0 !important;
              border-radius: 7px !important;
            }

            body.mini-navbar #side-menu .nav-second-level li a:hover,
            body.mini-navbar #side-menu .nav-third-level li a:hover,
            html._sk-collapsed #side-menu .nav-second-level li a:hover,
            html._sk-collapsed #side-menu .nav-third-level li a:hover {
              color: #ffffff !important;
              background-color: rgba(255, 255, 255, 0.08) !important;
            }

            body.mini-navbar #side-menu .nav-second-level > li.active:has(ul) > a,
            html._sk-collapsed #side-menu .nav-second-level > li.active:has(ul) > a {
              color: #ffffff !important;
              font-weight: 600 !important;
              background-color: rgba(255, 255, 255, 0.06) !important;
            }

            .navbar-static-side .sidebar-collapse,
            .navbar-static-side #side-menu {
              display: flex !important;
              flex-direction: column !important;
            }

            .navbar-static-side .sidebar-collapse {
              height: 100% !important;
              min-height: 0 !important;
            }

            .navbar-static-side #side-menu {
              flex: 1 1 auto !important;
              min-height: 0 !important;
              overflow-y: auto !important;
              -webkit-overflow-scrolling: touch;
              padding-top: 16px !important;
              padding-bottom: 0 !important;
            }

            .navbar-static-side #side-menu > li:last-child {
              margin-bottom: 24px !important;
            }

            .navbar-static-side #side-menu > .nav-header,
            body.mini-navbar .navbar-static-side #side-menu > .nav-header,
            html._sk-collapsed .navbar-static-side #side-menu > .nav-header {
              order: 99;
              position: sticky !important;
              bottom: 0 !important;
              z-index: 1;
              flex-shrink: 0 !important;
              margin-top: auto !important;
              padding: 14px 16px calc(14px + env(safe-area-inset-bottom, 0px)) !important;
              border-top: 1px solid rgba(255, 255, 255, 0.08) !important;
              border-bottom: none !important;
              background-color: #091426 !important;
              background-image: none !important;
            }

            .navbar-static-side .nav-header .profile-element,
            body.mini-navbar .navbar-static-side .nav-header .profile-element,
            html._sk-collapsed .navbar-static-side .nav-header .profile-element {
              display: flex !important;
              align-items: center !important;
              gap: 12px !important;
              width: 100%;
              text-align: left !important;
            }

            .navbar-static-side .nav-header .profile-element > :not(._sk-mobile-profile-photo):not(._sk-mobile-profile-meta),
            body.mini-navbar .navbar-static-side .nav-header .profile-element > :not(._sk-mobile-profile-photo):not(._sk-mobile-profile-meta),
            html._sk-collapsed .navbar-static-side .nav-header .profile-element > :not(._sk-mobile-profile-photo):not(._sk-mobile-profile-meta) {
              display: none !important;
            }

            .navbar-static-side .nav-header ._sk-mobile-profile-photo,
            body.mini-navbar .navbar-static-side .nav-header ._sk-mobile-profile-photo,
            html._sk-collapsed .navbar-static-side .nav-header ._sk-mobile-profile-photo {
              display: block !important;
            }

            .navbar-static-side .nav-header ._sk-mobile-profile-meta,
            body.mini-navbar .navbar-static-side .nav-header ._sk-mobile-profile-meta,
            html._sk-collapsed .navbar-static-side .nav-header ._sk-mobile-profile-meta {
              display: flex !important;
              flex-direction: column;
              min-width: 0;
              flex: 1;
              text-align: left;
            }

            .navbar-static-side .nav-header ._sk-mobile-profile-name,
            body.mini-navbar .navbar-static-side .nav-header ._sk-mobile-profile-name,
            html._sk-collapsed .navbar-static-side .nav-header ._sk-mobile-profile-name {
              color: #ffffff !important;
              font-size: 13px !important;
              font-weight: 700 !important;
              line-height: 1.3;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            .navbar-static-side .nav-header ._sk-mobile-profile-role,
            body.mini-navbar .navbar-static-side .nav-header ._sk-mobile-profile-role,
            html._sk-collapsed .navbar-static-side .nav-header ._sk-mobile-profile-role {
              color: rgba(255, 255, 255, 0.65) !important;
              font-size: 11.5px !important;
              font-weight: 500;
              margin-top: 2px;
            }

            .navbar-static-side .nav-header .photo-f,
            body.mini-navbar .navbar-static-side .nav-header .photo-f,
            html._sk-collapsed .navbar-static-side .nav-header .photo-f {
              width: 42px !important;
              height: 42px !important;
              margin-bottom: 0 !important;
              flex-shrink: 0;
              border-radius: 50%;
            }

            body.mini-navbar .navbar-static-side .nav-header .profile-element strong,
            html._sk-collapsed .navbar-static-side .nav-header .profile-element strong {
              display: block !important;
              font-size: 13.5px !important;
              font-weight: 700;
              color: #ffffff !important;
              line-height: 1.25;
            }

            body.mini-navbar .navbar-static-side .nav-header .text-muted,
            html._sk-collapsed .navbar-static-side .nav-header .text-muted {
              display: block !important;
              font-size: 12px !important;
              color: rgba(255, 255, 255, 0.65) !important;
              margin-top: 2px;
            }

            body.mini-navbar #_sk-sidebar-close,
            html._sk-collapsed #_sk-sidebar-close,
            body.mini-navbar ._sk-sidebar-close-btn,
            html._sk-collapsed ._sk-sidebar-close-btn,
            #_sk-sidebar-close,
            ._sk-sidebar-close-btn {
              display: none !important;
            }

            /* 2. Top Navbar Mobile */
            .navbar-static-top.white-bg {
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              right: 0 !important;
              width: 100% !important;
              height: 54px !important;
              z-index: 10020 !important;
              justify-content: space-between !important;
              padding: 8px 12px !important;
              gap: 8px !important;
              background-color: rgba(255, 255, 255, 0.94) !important;
              backdrop-filter: blur(10px);
              -webkit-backdrop-filter: blur(10px);
              box-shadow: none !important;
            }

            .navbar-static-top.white-bg::after {
              content: "" !important;
              display: block !important;
              position: absolute !important;
              left: 0 !important;
              right: 0 !important;
              top: 100% !important;
              height: 14px !important;
              pointer-events: none !important;
              opacity: 0 !important;
              transition: opacity 0.2s ease !important;
              background: linear-gradient(
                to bottom,
                rgba(15, 23, 42, 0.12) 0%,
                rgba(15, 23, 42, 0) 100%
              ) !important;
            }

            html._sk-scrolled .navbar-static-top.white-bg {
              box-shadow: 0 1px 8px rgba(15, 23, 42, 0.05) !important;
            }

            html._sk-scrolled .navbar-static-top.white-bg::after {
              opacity: 1 !important;
            }

            .navbar-top-links .welcome-message {
              position: absolute !important;
              top: 0;
              bottom: 0;
              left: 50%;
              transform: translateX(-50%);
              max-width: calc(100% - 104px);
              display: flex !important;
              align-items: center !important;
              justify-content: center;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
              pointer-events: none;
            }

            ._sk-mobile-menu-btn {
              display: inline-flex !important;
              align-items: center;
              justify-content: center;
              width: 36px;
              height: 36px;
              padding: 0;
              border-radius: 9px;
              border: 1px solid var(--sk-border);
              background-color: #ffffff;
              color: var(--sk-text);
              cursor: pointer;
              flex-shrink: 0;
              transition: background-color 0.15s ease, border-color 0.15s ease;
            }

            ._sk-mobile-menu-btn:hover,
            ._sk-mobile-menu-btn:active {
              background-color: #f8fafc;
              border-color: #cbd5e1;
            }

            .navbar-top-links {
              margin: 0 !important;
              gap: 6px !important;
              min-width: 0 !important;
            }

            ._sk-smt-pill {
              font-size: 11px !important;
              padding: 5px 10px !important;
              gap: 5px !important;
              max-width: calc(100vw - 118px);
              overflow: hidden;
              text-overflow: ellipsis;
            }

            ._sk-smt-dot {
              width: 6px !important;
              height: 6px !important;
            }

            .navbar-top-links a[href*="/logout"] {
              width: 34px !important;
              height: 34px !important;
              flex-shrink: 0 !important;
            }

            /* 3. Grid Dashboard, Grafik IP & Kartu Nilai Terbaru */
            .page-heading {
              padding: 16px 10px 6px !important;
            }

            .page-heading h2 {
              font-size: 19px !important;
            }

            .wrapper-content {
              padding: 12px 10px 24px !important;
              overflow-x: hidden;
            }

            .wrapper.wrapper-content,
            .wrapper-content {
              padding-bottom: 16px !important;
            }

            .footer {
              position: relative !important;
              bottom: auto !important;
              left: auto !important;
              right: auto !important;
              width: 100% !important;
              margin-top: 24px !important;
              padding: 16px 20px !important;
              clear: both !important;
              z-index: 1 !important;
            }

            .ibox {
              margin-bottom: 16px !important;
            }

            .ibox-title {
              padding: 14px 16px !important;
            }

            .ibox-content {
              padding: 16px !important;
            }

            .ibox-content .crop {
              margin-bottom: 14px !important;
            }

            ._sk-dash-row {
              flex-direction: column !important;
              margin-left: -10px !important;
              margin-right: -10px !important;
            }

            ._sk-grades-row {
              margin-left: -10px !important;
              margin-right: -10px !important;
            }

            ._sk-dash-row > [class*="col-"],
            ._sk-grades-row > [class*="col-"] {
              width: 100% !important;
              max-width: 100% !important;
              padding-left: 10px !important;
              padding-right: 10px !important;
            }

            ._sk-ip-stats {
              gap: 6px !important;
              margin-bottom: 14px !important;
            }

            ._sk-ip-stat-box {
              padding: 8px 8px !important;
              min-width: 0;
            }

            ._sk-ip-stat-label {
              font-size: 9.5px !important;
              letter-spacing: 0.2px !important;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            ._sk-ip-stat-val {
              font-size: 15px !important;
            }

            ._sk-ip-chart-wrap {
              min-height: 185px !important;
            }

            ._sk-grades-row .ibox-title {
              flex-wrap: wrap;
              gap: 8px;
            }

            ._sk-grade-item {
              padding: 10px 12px !important;
              gap: 10px !important;
              align-items: center !important;
            }

            ._sk-grade-info {
              min-width: 0 !important;
              flex: 1 1 auto !important;
            }

            ._sk-grade-name {
              font-size: 13px !important;
              overflow-wrap: anywhere;
              word-break: break-word;
            }

            ._sk-grade-badge {
              min-width: 38px !important;
              height: 30px !important;
              padding: 0 10px !important;
              font-size: 12.5px !important;
              flex-shrink: 0 !important;
            }

            /* 4. Tabel, DataTables, Banner Peringatan & Halaman Edit Profil */
            .page-heading .alert-warning {
              padding: 14px 16px !important;
              overflow-x: auto !important;
              -webkit-overflow-scrolling: touch;
            }

            .page-heading .alert-warning table {
              width: 100% !important;
            }

            .page-heading .alert-warning table td {
              font-size: 12.5px !important;
              line-height: 1.45 !important;
              word-break: break-word !important;
            }

            .page-heading .alert-warning table td:first-child {
              width: auto !important;
              max-width: 135px !important;
              vertical-align: top !important;
              white-space: normal !important;
            }

            ._sk-table-scroll,
            .table-responsive {
              display: block !important;
              width: 100% !important;
              overflow-x: auto !important;
              -webkit-overflow-scrolling: touch;
              border-radius: 10px !important;
              border: none !important;
            }

            ._sk-table-scroll > .table,
            ._sk-table-scroll > table.dataTable {
              margin-bottom: 0 !important;
            }

            ._sk-table-scroll .table > thead > tr > th,
            ._sk-table-scroll table.dataTable > thead > tr > th,
            .table-responsive .table > thead > tr > th,
            .table-responsive table.dataTable > thead > tr > th {
              padding: 9px 10px !important;
              font-size: 11.5px !important;
              white-space: nowrap !important;
            }

            ._sk-table-scroll .table > tbody > tr > td,
            ._sk-table-scroll table.dataTable > tbody > tr > td,
            .table-responsive .table > tbody > tr > td,
            .table-responsive table.dataTable > tbody > tr > td {
              padding: 9px 10px !important;
              font-size: 12.5px !important;
            }

            ._sk-table-scroll td._sk-col-nowrap,
            ._sk-table-scroll th._sk-col-nowrap {
              white-space: nowrap !important;
            }

            ._sk-table-scroll td._sk-col-title {
              min-width: 165px;
            }

            .ibox-content:has(> table.table) {
              overflow-x: auto !important;
              -webkit-overflow-scrolling: touch;
            }

            table.dataTable tbody tr.details + tr > td {
              padding: 10px 12px !important;
            }

            .dataTables_wrapper .row > [class*="col-"] {
              width: 100% !important;
              float: none !important;
            }

            .dataTables_length,
            .dataTables_info {
              text-align: left !important;
              width: 100% !important;
              float: none !important;
              margin-bottom: 10px !important;
            }

            .dataTables_length label {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: flex-start !important;
              gap: 6px !important;
              width: 100% !important;
            }

            .dataTables_filter {
              text-align: left !important;
              width: 100% !important;
              float: none !important;
              margin-top: 8px !important;
              margin-bottom: 10px !important;
            }

            .dataTables_filter label {
              display: flex !important;
              align-items: center !important;
              justify-content: flex-start !important;
              gap: 8px !important;
              width: 100% !important;
            }

            .dataTables_filter input[type="search"] {
              flex: 1 !important;
              width: 100% !important;
              min-width: 0 !important;
              margin-left: 0 !important;
            }

            .dataTables_paginate {
              text-align: center !important;
              width: 100% !important;
              float: none !important;
              margin-bottom: 6px !important;
            }

            .dataTables_paginate .pagination {
              display: inline-flex !important;
              flex-wrap: wrap !important;
              justify-content: center !important;
              gap: 4px !important;
              margin: 8px 0 0 !important;
            }

            .dataTables_paginate .pagination > li > a,
            .dataTables_paginate .pagination > li > span {
              padding: 5px 9px !important;
              font-size: 12px !important;
              margin: 0 !important;
              line-height: 1.3 !important;
            }

            /* Halaman Edit Profil (.tabs-container & #form) */
            .tabs-container {
              min-height: 0 !important;
              height: auto !important;
              margin-top: 0 !important;
              padding-top: 0 !important;
            }

            .tabs-container .panel-body,
            .tabs-container .tab-content {
              min-height: 0 !important;
              height: auto !important;
              margin-top: 0 !important;
              padding-top: 0 !important;
            }

            .tabs-container > br {
              display: none !important;
            }

            .tabs-container .nav-tabs,
            .tabs-container .nav-tabs2 {
              display: none !important;
            }

            .tabs-container ._sk-mobile-tab-select {
              display: block !important;
              width: 100% !important;
              height: 42px !important;
              font-weight: 600 !important;
              font-size: 13.5px !important;
              border-radius: 10px !important;
              background-color: #f3f5f8 !important;
              border: 1px solid #e2e8f0 !important;
              color: #0f172a !important;
              margin-bottom: 16px !important;
            }

            #tab-1 .panel-body > .col-lg-8,
            #tab-1 .panel-body > .col-lg-4 {
              width: 100% !important;
              float: none !important;
              padding-left: 0 !important;
              padding-right: 0 !important;
            }

            #form .form-group,
            #formEmail .form-group {
              display: flex !important;
              flex-direction: column !important;
              align-items: stretch !important;
            }

            #form .form-group .control-label,
            #form .form-group > [class*="col-"],
            #formEmail .form-group .control-label,
            #formEmail .form-group > [class*="col-"] {
              width: 100% !important;
              max-width: 100% !important;
              float: none !important;
              padding-left: 0 !important;
              padding-right: 0 !important;
            }

            #form .form-group .control-label,
            #formEmail .form-group .control-label {
              padding-top: 0 !important;
              margin-bottom: 6px !important;
            }
          }
        `;

        (document.head || document.documentElement).appendChild(style);
      }

      // ── Format Keterangan Semester dari Kode (mis. 20231 -> 2023/2024 Ganjil) ──
      function formatAcademicTerm(code, smtNumber, withPrefix = true) {
        const str = String(code || '').trim();
        let termText = str;
        if (/^\d{5}$/.test(str)) {
          const year = parseInt(str.slice(0, 4), 10);
          const termDigit = str.slice(4);
          const termLabel = termDigit === '1' ? 'Ganjil' : termDigit === '2' ? 'Genap' : 'Antara';
          termText = `${year}/${year + 1} ${termLabel}`;
        }
        if (!withPrefix) return termText;
        return smtNumber ? `Semester ${smtNumber} · ${termText}` : `Semester Aktif · ${termText}`;
      }

      // ── Helper Escape HTML & Cek Nilai Terisi ──────────────────────────────────
      function escapeHtml(str) {
        return String(str ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function isFilledGrade(val) {
        if (val === null || val === undefined) return false;
        const s = String(val).trim();
        return s !== '' && s !== '-' && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'undefined';
      }

      // ── Ambil Daftar Nilai Semester Terbaru dari Respons getDetailNilai ────────
      function extractLatestTermGrades(semesters) {
        if (!Array.isArray(semesters) || semesters.length === 0) return null;

        const validSemesters = semesters
          .filter((sem) => sem && String(sem.semester || '').trim() !== '')
          .slice()
          .sort((a, b) => (parseInt(String(a.semester).trim(), 10) || 0) - (parseInt(String(b.semester).trim(), 10) || 0));

        if (validSemesters.length === 0) return null;

        const latestSem = validSemesters[validSemesters.length - 1];
        const semesterCode = String(latestSem.semester || '').trim();
        const semesterLabel = formatAcademicTerm(semesterCode, null, false);

        const rawList = Array.isArray(latestSem.nilai) ? latestSem.nilai : [];
        const items = rawList
          .filter((mk) => mk && (isFilledGrade(mk.huruf_indeks) || isFilledGrade(mk.nilai_indeks)))
          .map((mk) => {
            const kode = String(mk.kode_matkul || mk.kode_mk || mk.kode || '').trim();
            const nama = String(mk.nama_matkul || mk.matakuliah || mk.nama_mk || mk.matkul || mk.nama || 'Mata Kuliah').trim();
            const sks = parseInt(mk.sks, 10) || 0;
            const huruf = isFilledGrade(mk.huruf_indeks)
              ? String(mk.huruf_indeks).trim()
              : String(mk.nilai_indeks).trim();
            return { kode, nama, sks, huruf };
          });

        return { semesterCode, semesterLabel, items };
      }

      // ── Konversi Respons JSON /admin/Datakhs/getDetailNilai menjadi Data Grafik ──
      function buildChartDataFromApi(apiJson, officialSummary = null) {
        if (!apiJson || apiJson.status !== 'berhasil' || !Array.isArray(apiJson.data)) {
          return null;
        }

        const latestTermGrades = extractLatestTermGrades(apiJson.data);
        const points = [];
        let totalSksAll = 0;
        let totalWeightedAll = 0;

        apiJson.data.forEach((sem) => {
          if (!sem || !Array.isArray(sem.nilai) || sem.nilai.length === 0) return;

          let sks = 0;
          let nilaiAkhir = 0;

          sem.nilai.forEach((mk) => {
            const sksMk = parseInt(mk.sks, 10) || 0;
            const indeksMk = parseFloat(mk.nilai_indeks);
            if (sksMk > 0 && !Number.isNaN(indeksMk)) {
              sks += sksMk;
              nilaiAkhir += indeksMk * sksMk;
            }
          });

          if (sks <= 0) return;

          const ips = Math.round((nilaiAkhir / sks) * 100) / 100;
          totalSksAll += sks;
          totalWeightedAll += nilaiAkhir;

          const rawCode = String(sem.semester || '').trim();
          points.push({
            code: rawCode,
            label: formatAcademicTerm(rawCode, null, false),
            ip: ips,
            sks,
          });
        });

        if (points.length === 0 && !latestTermGrades) return null;

        points.sort((a, b) => (parseInt(a.code, 10) || 0) - (parseInt(b.code, 10) || 0));

        points.forEach((p, idx) => {
          p.shortLabel = `Smt ${idx + 1}`;
        });

        const computedIpk = officialSummary && officialSummary.ipk
          ? officialSummary.ipk
          : totalSksAll > 0
            ? Math.round((totalWeightedAll / totalSksAll) * 100) / 100
            : points.length > 0
              ? points[points.length - 1].ip
              : 0;

        const finalTotalSks = officialSummary && officialSummary.totalSks
          ? officialSummary.totalSks
          : totalSksAll;

        return {
          points,
          ipk: computedIpk > 0 ? Number(computedIpk.toFixed(2)) : null,
          totalSks: finalTotalSks || null,
          latestTermGrades,
          updatedAt: Date.now(),
        };
      }

      // ── Ambil Ringkasan IPK & Total SKS dari Tabel #datamahasiswa (jika ada) ───
      function extractOfficialSummaryFromDoc(doc) {
        const infoBox = doc.querySelector('#datamahasiswa');
        if (!infoBox) return null;

        let ipk = null;
        let totalSks = null;

        infoBox.querySelectorAll('tr').forEach((tr) => {
          const cells = Array.from(tr.querySelectorAll('td'));
          if (cells.length < 3) return;
          const key = cells[0].textContent.trim().toLowerCase();
          const val = cells[cells.length - 1].textContent.trim().replace(',', '.');

          if (key === 'ipk') {
            const parsed = parseFloat(val);
            if (!Number.isNaN(parsed) && parsed > 0) ipk = parsed;
          } else if (key.includes('sks total')) {
            const parsed = parseInt(val, 10);
            if (!Number.isNaN(parsed) && parsed > 0) totalSks = parsed;
          }
        });

        return ipk || totalSks ? { ipk, totalSks } : null;
      }

      // ── Ambil NIM Mahasiswa dari Halaman Dashboard atau Sidebar ────────────────
      function detectStudentNim() {
        const photoImg = document.querySelector('.nav-header img.photo-f, .ibox-content img[src*="/foto/"]');
        if (photoImg && photoImg.src) {
          const m = photoImg.src.match(/\/(\d{8,15})\.(?:jpg|jpeg|png)/i);
          if (m) return m[1];
        }

        const bodyMatch = document.body ? document.body.textContent.match(/\b(2\d{9,13})\b/) : null;
        return bodyMatch ? bodyMatch[1] : null;
      }

      // ── Render Grafik SVG Minimalis IP per Semester ─────────────────────────────
      function renderIpChart(container, data) {
        if (!container) return;

        if (!data || !data.points || data.points.length === 0) {
          container.innerHTML = `<div class="_sk-ip-empty">Memuat data Indeks Prestasi dari KHS...</div>`;
          return;
        }

        const pts = data.points;
        const latestIp = pts[pts.length - 1].ip.toFixed(2);
        const ipkText = data.ipk ? data.ipk.toFixed(2) : latestIp;
        const sksText = data.totalSks ? `${data.totalSks} SKS` : `${pts.length} Smt`;

        const minIpRaw = Math.min(...pts.map((p) => p.ip));
        const yMin = Math.max(0, Math.floor((minIpRaw - 0.35) * 2) / 2);
        const yMax = 4.0;
        const yRange = Math.max(0.5, yMax - yMin);

        const W = 460;
        const H = 245;
        const padL = 38;
        const padR = 22;
        const padT = 32;
        const padB = 30;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const coords = pts.map((p, i) => {
          const x = pts.length === 1
            ? padL + plotW / 2
            : padL + (i / (pts.length - 1)) * plotW;
          const ratio = Math.min(1, Math.max(0, (p.ip - yMin) / yRange));
          const y = padT + plotH - ratio * plotH;
          return { ...p, x, y };
        });

        const linePath = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
        const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

        const gridSteps = 4;
        let gridSvg = '';
        for (let s = 0; s <= gridSteps; s++) {
          const val = yMin + (s / gridSteps) * yRange;
          const gy = padT + plotH - (s / gridSteps) * plotH;
          gridSvg += `
            <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#f1f5f9" stroke-width="1" />
            <text x="${padL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" fill="#9ca3af" font-size="10.5" font-weight="500">${val.toFixed(2)}</text>
          `;
        }

        const xLabelsSvg = coords.map((c) => `
          <text x="${c.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#6b7280" font-size="11" font-weight="600">${c.shortLabel}</text>
        `).join('');

        const pointsSvg = coords.map((c, idx) => {
          // Jika titik terlalu dekat batas bawah grafik, letakkan label IP di atas; jika di atas, tetap di atas dengan ruang padT=32
          const labelY = (c.y - 9).toFixed(1);
          return `
            <g class="_sk-ip-node" data-idx="${idx}">
              <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="15" fill="transparent" />
              <text
                class="_sk-ip-val-label"
                x="${c.x.toFixed(1)}"
                y="${labelY}"
                text-anchor="middle"
                fill="#1e293b"
                font-size="10"
                font-weight="700"
                stroke="#ffffff"
                stroke-width="3"
                paint-order="stroke"
              >${c.ip.toFixed(2)}</text>
              <circle class="_sk-ip-point" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="2.8" fill="#ffffff" stroke="#1a4fd6" stroke-width="1.6" />
            </g>
          `;
        }).join('');

        container.innerHTML = `
          <div class="_sk-ip-stats">
            <div class="_sk-ip-stat-box">
              <div class="_sk-ip-stat-label">IPK Kumulatif</div>
              <div class="_sk-ip-stat-val _sk-primary-txt">${ipkText}</div>
            </div>
            <div class="_sk-ip-stat-box">
              <div class="_sk-ip-stat-label">IPS Saat Ini</div>
              <div class="_sk-ip-stat-val">${latestIp}</div>
            </div>
            <div class="_sk-ip-stat-box">
              <div class="_sk-ip-stat-label">Capaian</div>
              <div class="_sk-ip-stat-val">${sksText}</div>
            </div>
          </div>
          <div class="_sk-ip-chart-wrap">
            <div class="_sk-ip-tooltip" id="_sk-ip-tooltip"></div>
            <svg class="_sk-ip-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="_skIpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#1a4fd6" stop-opacity="0.20" />
                  <stop offset="100%" stop-color="#1a4fd6" stop-opacity="0.00" />
                </linearGradient>
              </defs>
              ${gridSvg}
              <path d="${areaPath}" fill="url(#_skIpGrad)" />
              <path d="${linePath}" fill="none" stroke="#1a4fd6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              ${xLabelsSvg}
              ${pointsSvg}
            </svg>
          </div>
        `;

        const tooltip = container.querySelector('#_sk-ip-tooltip');
        container.querySelectorAll('._sk-ip-node').forEach((node) => {
          node.addEventListener('mouseenter', () => {
            const idx = parseInt(node.getAttribute('data-idx'), 10);
            const item = coords[idx];
            if (!item || !tooltip) return;

            const sksInfo = item.sks ? ` · ${item.sks} SKS` : '';
            tooltip.innerHTML = `<strong>${item.shortLabel} · IPS ${item.ip.toFixed(2)}</strong><br><span>${item.label}${sksInfo}</span>`;

            // Sesuaikan alignment horizontal agar tooltip tidak pernah terpotong di tepi kiri/kanan kartu
            tooltip.classList.remove('_sk-align-left', '_sk-align-right');
            const pctX = (item.x / W) * 100;
            if (pctX < 22) {
              tooltip.classList.add('_sk-align-left');
            } else if (pctX > 78) {
              tooltip.classList.add('_sk-align-right');
            }

            tooltip.style.left = `${pctX}%`;
            tooltip.style.top = `${(item.y / H) * 100}%`;
            tooltip.classList.add('visible');
          });
          node.addEventListener('mouseleave', () => {
            if (tooltip) tooltip.classList.remove('visible');
          });
        });
      }

      // ── Render Widget Progres Kelulusan (di Kartu Data) ─────────────────────────
      function renderGraduationProgress(container, totalSks, semesterPoints = []) {
        if (!container) return;

        const hasSks = totalSks !== null && totalSks !== undefined && !Number.isNaN(Number(totalSks));
        const sksValue = hasSks ? Math.max(0, Number(totalSks)) : 0;
        const pct = Math.min(100, (sksValue / TARGET_SKS_LULUS) * 100);
        const pctText = `${pct.toFixed(1).replace('.', ',')}%`;
        const subText = hasSks ? `${sksValue} dari ${TARGET_SKS_LULUS} SKS` : `Memuat dari ${TARGET_SKS_LULUS} SKS...`;
        const history = (Array.isArray(semesterPoints) ? semesterPoints : [])
          .filter((point) => point && Number.isFinite(Number(point.sks)) && Number(point.sks) > 0)
          .map((point) => ({
            code: String(point.code || ''),
            sks: Number(point.sks),
          }))
          .sort((a, b) => (parseInt(a.code, 10) || 0) - (parseInt(b.code, 10) || 0));
        let cumulativeSks = 0;
        const cumulativePoints = history.map((point) => {
          const previousSks = cumulativeSks;
          cumulativeSks += point.sks;
          return {
            current: Math.min(TARGET_SKS_LULUS, cumulativeSks),
            previous: Math.min(TARGET_SKS_LULUS, previousSks),
          };
        });

        const width = 420;
        const height = 95;
        const sidePadding = 7;
        const topPadding = 9;
        const baseline = 87;
        const coordinates = cumulativePoints.map((point, index) => {
          const x = cumulativePoints.length === 1
            ? width - sidePadding
            : sidePadding + (index / (cumulativePoints.length - 1)) * (width - sidePadding * 2);
          const toY = (value) => baseline - (value / TARGET_SKS_LULUS) * (baseline - topPadding);
          return {
            x,
            currentY: toY(point.current),
            previousY: toY(point.previous),
          };
        });
        const smoothPath = (points, yKey) => {
          if (!points.length) return '';
          let path = `M ${points[0].x.toFixed(2)} ${points[0][yKey].toFixed(2)}`;
          for (let index = 0; index < points.length - 1; index += 1) {
            const previous = points[index - 1] || points[index];
            const start = points[index];
            const end = points[index + 1];
            const next = points[index + 2] || end;
            const control1X = start.x + (end.x - previous.x) / 6;
            const control1Y = start[yKey] + (end[yKey] - previous[yKey]) / 6;
            const control2X = end.x - (next.x - start.x) / 6;
            const control2Y = end[yKey] - (next[yKey] - start[yKey]) / 6;
            path += ` C ${control1X.toFixed(2)} ${control1Y.toFixed(2)}, ${control2X.toFixed(2)} ${control2Y.toFixed(2)}, ${end.x.toFixed(2)} ${end[yKey].toFixed(2)}`;
          }
          return path;
        };
        const mainLine = smoothPath(coordinates, 'currentY');
        const secondaryLine = smoothPath(coordinates, 'previousY');
        const areaPath = (line) => {
          if (!line || !coordinates.length) return '';
          const first = coordinates[0];
          const last = coordinates[coordinates.length - 1];
          return `${line} L ${last.x.toFixed(2)} ${baseline} L ${first.x.toFixed(2)} ${baseline} Z`;
        };
        const mainArea = areaPath(mainLine);
        const secondaryArea = areaPath(secondaryLine);
        const lastPoint = coordinates[coordinates.length - 1];
        const svg = `
          <svg class="_sk-grad-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="_skGradMain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1a4fd6" stop-opacity="0.22" />
                <stop offset="100%" stop-color="#1a4fd6" stop-opacity="0.02" />
              </linearGradient>
              <linearGradient id="_skGradSecondary" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#06b6d4" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <line class="_sk-grad-grid" x1="0" y1="35" x2="${width}" y2="35" />
            <line class="_sk-grad-grid" x1="0" y1="61" x2="${width}" y2="61" />
            ${secondaryArea ? `<path d="${secondaryArea}" fill="url(#_skGradSecondary)" />` : ''}
            ${mainArea ? `<path d="${mainArea}" fill="url(#_skGradMain)" />` : ''}
            ${secondaryLine ? `<path d="${secondaryLine}" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
            ${mainLine ? `<path d="${mainLine}" fill="none" stroke="#1a4fd6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
            ${lastPoint ? `<circle cx="${lastPoint.x.toFixed(2)}" cy="${lastPoint.currentY.toFixed(2)}" r="3" fill="#1a4fd6" />` : ''}
          </svg>
        `;

        if (!container.querySelector('._sk-grad-svg')) {
          container.innerHTML = `
            <div class="_sk-grad-header">
              <div>
                <div class="_sk-grad-title">Progres Kelulusan</div>
                <div class="_sk-grad-sub"></div>
              </div>
              <div class="_sk-grad-pct"></div>
            </div>
            <div class="_sk-grad-chart"></div>
          `;
        }

        const subEl = container.querySelector('._sk-grad-sub');
        const pctEl = container.querySelector('._sk-grad-pct');
        const chartEl = container.querySelector('._sk-grad-chart');

        if (subEl) subEl.textContent = subText;
        if (pctEl) pctEl.textContent = pctText;
        if (chartEl) {
          chartEl.innerHTML = svg;
          chartEl.setAttribute(
            'aria-label',
            `Grafik tren SKS kumulatif per semester, ${sksValue} dari ${TARGET_SKS_LULUS} SKS`
          );
          chartEl.setAttribute('role', 'img');
        }
      }

      // ── Helper Kelas Warna Badge Nilai Huruf ───────────────────────────────────
      function getGradeBadgeClass(huruf) {
        const first = String(huruf || '').trim().toUpperCase().charAt(0);
        if (first === 'A') return '_sk-grade-a';
        if (first === 'B') return '_sk-grade-b';
        if (first === 'C') return '_sk-grade-c';
        if (first === 'D' || first === 'E' || first === 'F' || first === 'T' || first === 'K') return '_sk-grade-d';
        return '';
      }

      // ── Render Kartu Nilai Terbaru Semester Ini ─────────────────────────────────
      function renderLatestGrades(cardBody, termPillEl, latestTermGrades, markAsSeen = false) {
        if (!cardBody) return;

        if (termPillEl) {
          if (latestTermGrades && latestTermGrades.semesterLabel) {
            termPillEl.textContent = latestTermGrades.semesterLabel;
            termPillEl.hidden = false;
          } else {
            termPillEl.hidden = true;
          }
        }

        if (!latestTermGrades) {
          cardBody.innerHTML = `<div class="_sk-grades-empty">Memuat nilai terbaru semester ini...</div>`;
          return;
        }

        const items = Array.isArray(latestTermGrades.items) ? latestTermGrades.items : [];
        if (items.length === 0) {
          cardBody.innerHTML = `<div class="_sk-grades-empty">Belum ada nilai mata kuliah yang keluar untuk semester ini.</div>`;
          return;
        }

        let seenData = null;
        try {
          seenData = JSON.parse(localStorage.getItem(SEEN_GRADES_KEY) || 'null');
        } catch (_) {}

        const semesterCode = latestTermGrades.semesterCode || '';
        const prevGrades = seenData && seenData.semester === semesterCode && seenData.grades && typeof seenData.grades === 'object'
          ? seenData.grades
          : {};

        const allCurrentGrades = {};
        const enriched = items.map((item, index) => {
          const key = item.kode || item.nama;
          allCurrentGrades[key] = item.huruf;
          const isNew = !(key in prevGrades) || prevGrades[key] !== item.huruf;
          return { ...item, isNew, index };
        });

        enriched.sort((a, b) => {
          if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
          return a.index - b.index;
        });

        const visibleItems = enriched.slice(0, 6);

        cardBody.innerHTML = `
          <div class="_sk-grades-list">
            ${visibleItems.map((item) => {
              const metaParts = [];
              if (item.kode) metaParts.push(escapeHtml(item.kode));
              if (item.sks > 0) metaParts.push(`${item.sks} SKS`);
              const metaText = metaParts.join(' · ');
              const badgeClass = getGradeBadgeClass(item.huruf);

              return `
                <div class="_sk-grade-item">
                  <div class="_sk-grade-info">
                    <div class="_sk-grade-title-row">
                      <span class="_sk-grade-name">${escapeHtml(item.nama)}</span>
                      ${item.isNew ? '<span class="_sk-grade-new-badge">BARU</span>' : ''}
                    </div>
                    ${metaText ? `<div class="_sk-grade-meta">${metaText}</div>` : ''}
                  </div>
                  <span class="_sk-grade-badge ${badgeClass}">${escapeHtml(item.huruf)}</span>
                </div>
              `;
            }).join('')}
          </div>
        `;

        if (markAsSeen && semesterCode) {
          try {
            localStorage.setItem(SEEN_GRADES_KEY, JSON.stringify({
              semester: semesterCode,
              grades: allCurrentGrades,
            }));
          } catch (_) {}
        }
      }

      // ── Ambil Data KHS langsung dari Endpoint POST /admin/Datakhs/getDetailNilai ──
      async function fetchKhsFromApi(nim, officialSummary = null) {
        if (!nim) return null;
        try {
          const formData = new FormData();
          formData.append('nim', nim);
          formData.append('semester', 'all');

          const resp = await fetch('https://siakad.uin-antasari.ac.id/admin/Datakhs/getDetailNilai', {
            method: 'POST',
            body: formData,
            credentials: 'include',
          });
          if (!resp.ok) return null;

          const json = await resp.json();
          return buildChartDataFromApi(json, officialSummary);
        } catch (_) {
          return null;
        }
      }

      // ── Sinkronisasi Data KHS di Background untuk Halaman Dashboard ────────────
      async function fetchAndSyncKhs(chartContainer, khsHref, extraTargets = {}) {
        const nim = detectStudentNim();
        const { gradWidget, gradesBody, gradesTermPill } = extraTargets;

        let officialSummary = extractOfficialSummaryFromDoc(document);
        try {
          const pageResp = await fetch(khsHref || 'https://siakad.uin-antasari.ac.id/mahasiswa/datakhs', {
            credentials: 'include',
          });
          if (pageResp.ok) {
            const html = await pageResp.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            officialSummary = extractOfficialSummaryFromDoc(doc) || officialSummary;
          }
        } catch (_) {}

        const chartData = await fetchKhsFromApi(nim, officialSummary);
        if (chartData) {
          localStorage.setItem(KHS_CACHE_KEY, JSON.stringify(chartData));
          if (chartData.points && chartData.points.length > 0) {
            renderIpChart(chartContainer, chartData);
          } else if (chartContainer) {
            const targetUrl = khsHref || 'https://siakad.uin-antasari.ac.id/mahasiswa/datakhs';
            chartContainer.innerHTML = `<div class="_sk-ip-empty">Belum ada data Indeks Prestasi yang dapat ditampilkan. <a href="${targetUrl}">Buka halaman KHS</a></div>`;
          }
          renderGraduationProgress(
            gradWidget,
            chartData.totalSks ?? (officialSummary ? officialSummary.totalSks : 0),
            chartData.points
          );
          renderLatestGrades(gradesBody, gradesTermPill, chartData.latestTermGrades, true);
          return;
        }

        if (officialSummary && typeof officialSummary.totalSks === 'number') {
          renderGraduationProgress(gradWidget, officialSummary.totalSks);
        } else if (!localStorage.getItem(KHS_CACHE_KEY)) {
          renderGraduationProgress(gradWidget, 0);
        }

        if (!localStorage.getItem(KHS_CACHE_KEY)) {
          if (chartContainer) {
            const targetUrl = khsHref || 'https://siakad.uin-antasari.ac.id/mahasiswa/datakhs';
            chartContainer.innerHTML = `<div class="_sk-ip-empty">Belum ada data KHS yang dapat ditampilkan. <a href="${targetUrl}">Buka halaman KHS</a></div>`;
          }
          if (gradesBody) {
            gradesBody.innerHTML = `<div class="_sk-grades-empty">Belum ada nilai mata kuliah yang keluar untuk semester ini.</div>`;
          }
        }
      }

      // ── Toggle Collapse / Expand Sidebar & Simpan ke localStorage ──────────────
      function toggleSidebar(collapse) {
        const shouldCollapse = typeof collapse === 'boolean'
          ? collapse
          : !isSidebarCollapsed();

        localStorage.setItem(SIDEBAR_STATE_KEY, shouldCollapse ? '1' : '0');
        syncSidebarClasses();

        const sideMenu = document.getElementById('side-menu');
        if (sideMenu) {
          sideMenu.style.display = 'block';
        }

        if (shouldCollapse) {
          document.querySelectorAll('#side-menu li.active:not(._sk-current-page)').forEach((li) => {
            li.classList.remove('active');
            const sub = li.querySelector(':scope > ul');
            if (sub) {
              sub.classList.remove('in');
              sub.style.height = '';
            }
          });
        }
      }

      injectFonts();
      injectStyles();

      document.addEventListener('DOMContentLoaded', () => {
        const syncHeaderScrollState = (e) => {
          const target = e && e.target && e.target !== document ? e.target : null;
          const scrollTop = Math.max(
            window.scrollY || 0,
            document.documentElement ? document.documentElement.scrollTop : 0,
            document.body ? document.body.scrollTop : 0,
            target && typeof target.scrollTop === 'number' ? target.scrollTop : 0
          );
          document.documentElement.classList.toggle('_sk-scrolled', scrollTop > 4);
        };

        syncHeaderScrollState();
        document.addEventListener('scroll', syncHeaderScrollState, { passive: true, capture: true });
        window.addEventListener('scroll', syncHeaderScrollState, { passive: true });

        document.querySelectorAll('.ibox-content a[href*="//mahasiswa/"]').forEach((link) => {
          const href = link.getAttribute('href') || '';
          const cleanHref = href.replace(/(^|[^:])\/{2,}(?=mahasiswa\/)/g, '$1/');
          if (cleanHref !== href) link.setAttribute('href', cleanHref);
        });
        initMobileProfileTabs();

        syncMobileViewportHeight();
        window.addEventListener('resize', syncMobileViewportHeight);
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', syncMobileViewportHeight);
          window.visualViewport.addEventListener('scroll', syncMobileViewportHeight);
        }

        syncSidebarClasses();
        injectFonts();

        const styleEl = document.getElementById('_sk-inner-style');
        if (styleEl && document.head) {
          document.head.appendChild(styleEl);
        }

        const STUDENT_NAME_KEY = '_sk_student_name_v1';
        const STUDENT_NIM_KEY = '_sk_student_nim_v1';
        let studentNim = detectStudentNim();
        if (studentNim) {
          localStorage.setItem(STUDENT_NIM_KEY, studentNim);
        } else {
          studentNim = (localStorage.getItem(STUDENT_NIM_KEY) || '').trim();
        }

        const normalizeStudentName = (value) => {
          const name = String(value || '')
            .trim()
            .replace(/^:+\s*/, '')
            .replace(/\s+/g, ' ')
            .trim();
          if (!name || ['image', 'mahasiswa'].includes(name.toLocaleLowerCase())) return '';

          return name.toLocaleLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, separator, letter) =>
            separator + letter.toUpperCase()
          );
        };
        const extractStudentName = (doc) => {
          const sidebarName = doc.querySelector('.nav-header .profile-element strong.font-bold');
          if (sidebarName) {
            const name = normalizeStudentName(sidebarName.textContent);
            if (name) return name;
          }

          const dashboardName = doc.querySelector('.ibox-content .col-md-8 > h2');
          if (dashboardName) {
            const name = normalizeStudentName(dashboardName.textContent);
            if (name) return name;
          }

          const rows = doc.querySelectorAll('tr');
          for (const row of rows) {
            const cells = row.cells;
            if (cells.length < 2) continue;
            const label = cells[0].textContent.replace(/[:\s]+/g, ' ').trim().toLowerCase();
            if (label !== 'nama' && label !== 'nama mahasiswa') continue;

            const name = normalizeStudentName(cells[cells.length - 1].textContent);
            if (name) return name;
          }

          const profileName = doc.querySelector('.nav-header .profile-element strong, .profile-element strong');
          if (profileName) {
            const name = normalizeStudentName(profileName.textContent);
            if (name) return name;
          }

          const headings = doc.querySelectorAll(
            '.navbar-top-links .welcome-message, .page-heading h1, .page-heading h2, .page-heading h3, .page-heading, h1, h2, h3'
          );
          for (const heading of headings) {
            const text = heading.textContent.replace(/\s+/g, ' ').trim();
            const greeting = text.match(/^(?:selamat datang(?: kembali)?|halo|hai)(?:\s*[,!:]\s*|\s+)(.+)$/i);
            const profileHeading = text.match(/^(?:nama(?: mahasiswa)?|profil mahasiswa|biodata mahasiswa)\s*[:\-–]\s*(.+)$/i);
            const candidate = greeting ? greeting[1] : profileHeading ? profileHeading[1] : '';
            if (/^(?:di|ke|pada)\s+/i.test(candidate)) continue;
            const name = normalizeStudentName(candidate);
            if (name) return name;
          }

          return '';
        };
        const updateStudentProfile = (name) => {
          const profileElement = document.querySelector('.nav-header .profile-element');
          if (profileElement && name) profileElement.title = name;

          const displayValue = studentNim || name || 'Mahasiswa';
          const desktopName = profileElement
            ? profileElement.querySelector('strong.font-bold, strong')
            : null;
          if (desktopName) desktopName.textContent = displayValue;

          const mobileName = document.querySelector('.nav-header ._sk-mobile-profile-name');
          if (mobileName) mobileName.textContent = displayValue;
        };

        let studentName = extractStudentName(document);
        if (!studentName) {
          studentName = normalizeStudentName(localStorage.getItem(STUDENT_NAME_KEY));
        }
        if (studentName) localStorage.setItem(STUDENT_NAME_KEY, studentName);
        else localStorage.removeItem(STUDENT_NAME_KEY);

        function tagTableColumnsForMobile(table) {
          if (!table || !table.tHead) return;
          const headerCells = Array.from(table.tHead.querySelectorAll('tr:first-child th'));
          if (headerCells.length === 0) return;

          const nowrapIndices = [];
          const titleIndices = [];
          headerCells.forEach((th, idx) => {
            const text = (th.textContent || '').trim();
            if (/^(no\.?|kode(\s*mk)?|sks|smt|semester|nilai|huruf|indeks|bobot|mutu|aksi)$/i.test(text) || /\b(kode|sks)\b/i.test(text)) {
              nowrapIndices.push(idx);
              th.classList.add('_sk-col-nowrap');
            } else if (/mata\s*kuliah|nama\s*(mk|matkul)/i.test(text)) {
              titleIndices.push(idx);
            }
          });

          Array.from(table.tBodies || []).forEach((tbody) => {
            Array.from(tbody.rows || []).forEach((tr) => {
              if (tr.classList.contains('details') || tr.cells.length < headerCells.length) return;
              nowrapIndices.forEach((idx) => {
                if (tr.cells[idx]) tr.cells[idx].classList.add('_sk-col-nowrap');
              });
              titleIndices.forEach((idx) => {
                if (tr.cells[idx]) tr.cells[idx].classList.add('_sk-col-title');
              });
            });
          });
        }

        function wrapTablesForMobileScroll(root = document) {
          if (!root || !root.querySelectorAll) return;
          root.querySelectorAll('.ibox-content table.table, .panel-body table.table, .dataTables_wrapper table.dataTable, table.dataTable').forEach((table) => {
            if (table.closest('td, th')) return;

            // Jika sebelumnya terbungkus di luar .dataTables_wrapper, pindahkan pembungkus tepat mengelilingi <table>
            const dtWrapper = table.closest('.dataTables_wrapper');
            const outerScroll = dtWrapper ? dtWrapper.closest('._sk-table-scroll') : null;
            if (dtWrapper && outerScroll && outerScroll.contains(dtWrapper)) {
              outerScroll.parentNode.insertBefore(dtWrapper, outerScroll);
              outerScroll.remove();
            }

            if (!table.closest('._sk-table-scroll, .table-responsive')) {
              const wrapper = document.createElement('div');
              wrapper.className = '_sk-table-scroll';
              table.parentNode.insertBefore(wrapper, table);
              wrapper.appendChild(table);
            }

            tagTableColumnsForMobile(table);
          });
        }

        wrapTablesForMobileScroll();

        window.addEventListener('load', () => {
          syncSidebarClasses();
          const sideMenu = document.getElementById('side-menu');
          if (sideMenu) sideMenu.style.display = 'block';
          wrapTablesForMobileScroll();
        });

        const contentWrap = document.querySelector('.wrapper-content');
        if (contentWrap) {
          let tableSyncQueued = false;
          const tableObserver = new MutationObserver((mutations) => {
            const relevant = mutations.some((m) =>
              m.target?.closest?.('table.table, table.dataTable') ||
              Array.from(m.addedNodes).some((node) =>
                node.nodeType === 1 && (node.tagName === 'TABLE' || node.tagName === 'TR' || node.querySelector?.('table'))
              )
            );
            if (!relevant || tableSyncQueued) return;
            tableSyncQueued = true;
            requestAnimationFrame(() => {
              tableSyncQueued = false;
              wrapTablesForMobileScroll(contentWrap);
              tableObserver.takeRecords();
            });
          });
          tableObserver.observe(contentWrap, { childList: true, subtree: true });
        }

        // 1. Jika user membuka halaman /mahasiswa/datakhs, ikut sinkronkan cache grafik
        if (/\/datakhs\b/i.test(window.location.pathname)) {
          const nim = detectStudentNim();
          const officialSummary = extractOfficialSummaryFromDoc(document);
          fetchKhsFromApi(nim, officialSummary).then((chartData) => {
            if (chartData) {
              localStorage.setItem(KHS_CACHE_KEY, JSON.stringify(chartData));
            }
          });
        }

        // 2. Tandai menu halaman yang sedang aktif saat ini (_sk-current-page) agar tidak ganda fokus
        document.querySelectorAll('#side-menu li.active').forEach((li) => {
          li.classList.add('_sk-current-page');
        });

        document.addEventListener('click', (e) => {
          if (window.matchMedia('(max-width: 768px)').matches) return;
          if (!isSidebarCollapsed()) return;
          if (!e.target.closest('.navbar-static-side')) {
            document.querySelectorAll('#side-menu > li.active:not(._sk-current-page)').forEach((li) => {
              li.classList.remove('active');
              const sub = li.querySelector(':scope > ul');
              if (sub) {
                sub.classList.remove('in');
                sub.style.height = '';
              }
            });
          }
        });

        // 2b. Drawer Sidebar Mobile: Backdrop, Tombol Hamburger, Tutup Otomatis
        if (document.body && !document.getElementById('_sk-mobile-backdrop')) {
          const backdrop = document.createElement('div');
          backdrop.id = '_sk-mobile-backdrop';
          backdrop.className = '_sk-mobile-backdrop';
          backdrop.addEventListener('click', () => setMobileNavOpen(false));
          document.body.appendChild(backdrop);
        }

        const topNavbar = document.querySelector('.navbar-static-top.white-bg');
        if (topNavbar && !document.getElementById('_sk-mobile-menu-btn')) {
          const menuBtn = document.createElement('button');
          menuBtn.type = 'button';
          menuBtn.id = '_sk-mobile-menu-btn';
          menuBtn.className = '_sk-mobile-menu-btn';
          menuBtn.title = 'Menu navigasi';
          menuBtn.setAttribute('aria-label', 'Buka menu navigasi');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          `;
          menuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = document.documentElement.classList.contains('_sk-mobile-nav-open');
            if (!isOpen) syncMobileViewportHeight();
            setMobileNavOpen(!isOpen);
          });
          topNavbar.insertBefore(menuBtn, topNavbar.firstChild);
        }

        const pageTitle = document.querySelector('.page-heading h2')?.textContent.trim();
        if (topNavbar && pageTitle) {
          let pageTitleElement = topNavbar.querySelector('._sk-header-page-title');
          if (!pageTitleElement) {
            pageTitleElement = document.createElement('div');
            pageTitleElement.className = '_sk-header-page-title';
          }
          pageTitleElement.textContent = pageTitle;

          const topLinks = topNavbar.querySelector('.navbar-top-links');
          if (topLinks) {
            topNavbar.insertBefore(pageTitleElement, topLinks);
          } else if (!pageTitleElement.parentElement) {
            topNavbar.appendChild(pageTitleElement);
          }
        }

        const sideMenuEl = document.getElementById('side-menu');
        if (sideMenuEl) {
          sideMenuEl.addEventListener('click', (e) => {
            if (!window.matchMedia('(max-width: 768px)').matches) return;
            const link = e.target.closest('a');
            if (!link) return;
            const parentLi = link.closest('li');
            const hasSubmenu = parentLi && parentLi.querySelector(':scope > ul');
            const href = (link.getAttribute('href') || '').trim();
            if (hasSubmenu || !href || href === '#' || href.startsWith('javascript:')) return;
            setMobileNavOpen(false);
          });
        }

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && document.documentElement.classList.contains('_sk-mobile-nav-open')) {
            setMobileNavOpen(false);
          }
        });

        window.addEventListener('resize', () => {
          if (!window.matchMedia('(max-width: 768px)').matches && document.documentElement.classList.contains('_sk-mobile-nav-open')) {
            setMobileNavOpen(false);
          }
        });

        // 3. Tombol tutup sidebar & tombol logo UIN ala Gemini
        const navHeader = document.querySelector('.nav-header');
        if (navHeader && !document.getElementById('_sk-sidebar-close')) {
          const closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.id = '_sk-sidebar-close';
          closeBtn.className = '_sk-sidebar-close-btn';
          closeBtn.title = 'Tutup sidebar';
          closeBtn.setAttribute('aria-label', 'Tutup sidebar');
          closeBtn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <line x1="9" y1="3" x2="9" y2="21"/>
              <polyline points="15 15 12 12 15 9"/>
            </svg>
          `;
          closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.matchMedia('(max-width: 768px)').matches) {
              setMobileNavOpen(false);
              return;
            }
            toggleSidebar(true);
          });
          navHeader.appendChild(closeBtn);
        }

        const profileElement = navHeader && navHeader.querySelector('.profile-element');
        if (profileElement) {
          const photo = profileElement.querySelector('.photo-f');
          if (photo && !profileElement.querySelector('._sk-mobile-profile-photo')) {
            const mobilePhoto = photo.cloneNode(true);
            mobilePhoto.classList.add('_sk-mobile-profile-photo');
            profileElement.appendChild(mobilePhoto);
          }

          let profileMeta = profileElement.querySelector('._sk-mobile-profile-meta');
          if (!profileMeta) {
            profileMeta = document.createElement('div');
            profileMeta.className = '_sk-mobile-profile-meta';

            const nameEl = document.createElement('div');
            nameEl.className = '_sk-mobile-profile-name';
            profileMeta.appendChild(nameEl);

            const roleEl = document.createElement('div');
            roleEl.className = '_sk-mobile-profile-role';
            roleEl.textContent = 'Mahasiswa';
            profileMeta.appendChild(roleEl);

            profileElement.appendChild(profileMeta);
          }
          updateStudentProfile(studentName);
        }

        if (!studentName) {
          const fetchStudentName = async () => {
            const profilePaths = [
              '/mahasiswa/dashboard',
              '/mahasiswa/biodata',
              '/mahasiswa/datakhs',
            ];
            for (const path of profilePaths) {
              try {
                const response = await fetch(new URL(path, window.location.origin), {
                  credentials: 'include',
                });
                if (!response.ok) {
                  console.warn(`Gagal mengambil nama mahasiswa dari ${path}: HTTP ${response.status}`);
                  continue;
                }

                const html = await response.text();
                const profileDoc = new DOMParser().parseFromString(html, 'text/html');
                const fetchedName = extractStudentName(profileDoc);
                if (!fetchedName) continue;

                localStorage.setItem(STUDENT_NAME_KEY, fetchedName);
                updateStudentProfile(fetchedName);
                return;
              } catch (error) {
                console.warn(`Gagal mengambil nama mahasiswa dari ${path}.`, error);
              }
            }
          };
          fetchStudentName();
        }

        const logoEl = document.querySelector('.logo-element');
        if (logoEl) {
          logoEl.title = 'Buka sidebar';
          logoEl.setAttribute('role', 'button');
          logoEl.setAttribute('tabindex', '0');
          logoEl.innerHTML = `
            <img class="_sk-logo-img" src="https://idr-uin-min.vercel.app/logo-uin.png" alt="Logo UIN Antasari" />
            <span class="_sk-logo-open-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
                <polyline points="13 9 16 12 13 15"/>
              </svg>
            </span>
          `;
          logoEl.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSidebar(false);
          });
        }

        // 4. Hitung jumlah semester dari list #navsmt sebelum DOM Dashboard dirombak
        const smtItems = document.querySelectorAll('#navsmt li a');
        let smtCount = parseInt(localStorage.getItem('_sk_smt_count') || '0', 10);
        if (smtItems.length > 0) {
          smtCount = smtItems.length;
          localStorage.setItem('_sk_smt_count', String(smtCount));
        }

        // 5. Perbarui tampilan Semester Aktif di Header
        const welcomeMsg = document.querySelector('.navbar-top-links .welcome-message');
        if (welcomeMsg) {
          const codeBadge = welcomeMsg.querySelector('.label');
          const rawCode = codeBadge ? codeBadge.textContent.trim() : '';
          const formattedText = formatAcademicTerm(rawCode, smtCount || null);
          welcomeMsg.innerHTML = `<span class="_sk-smt-pill"><span class="_sk-smt-dot"></span>${formattedText}</span>`;
        }

        // 6. Ubah tombol Log out menjadi ikon minimalis
        const logoutLink = document.querySelector('.navbar-top-links a[href*="/logout"]');
        if (logoutLink) {
          const logoutHref = logoutLink.href;
          logoutLink.setAttribute('title', 'Keluar (Log out)');
          logoutLink.setAttribute('aria-label', 'Keluar (Log out)');
          logoutLink.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          `;

          const logoutModal = document.createElement('div');
          logoutModal.className = '_sk-logout-modal';
          logoutModal.hidden = true;
          logoutModal.innerHTML = `
            <div class="_sk-logout-dialog" role="dialog" aria-modal="true" aria-labelledby="_sk-logout-title" aria-describedby="_sk-logout-description">
              <h2 id="_sk-logout-title">Keluar dari SIAKAD?</h2>
              <p id="_sk-logout-description">Sesi login Anda akan diakhiri dan Anda harus masuk kembali untuk mengakses layanan akademik.</p>
              <div class="_sk-logout-actions">
                <button type="button" class="_sk-logout-cancel">Batal</button>
                <button type="button" class="_sk-logout-confirm">Ya, Keluar</button>
              </div>
            </div>
          `;
          document.body.appendChild(logoutModal);

          const cancelLogout = logoutModal.querySelector('._sk-logout-cancel');
          const confirmLogout = logoutModal.querySelector('._sk-logout-confirm');
          const closeLogoutModal = () => {
            logoutModal.hidden = true;
          };

          logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            logoutModal.hidden = false;
            cancelLogout.focus();
          });
          cancelLogout.addEventListener('click', closeLogoutModal);
          confirmLogout.addEventListener('click', () => {
            window.location.href = logoutHref;
          });
          logoutModal.addEventListener('click', (e) => {
            if (e.target === logoutModal) closeLogoutModal();
          });
          document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !logoutModal.hidden) {
              closeLogoutModal();
            }
          });
        }

        // 7. Kustomisasi Khusus Halaman Dashboard:
        //    Sembunyikan Berita & Pengumuman, Akun, Semester, dan Terakhir Login;
        //    Tampilkan Data (kiri) sejajar dengan Grafik IP per Semester (kanan)
        const dataTitle = Array.from(document.querySelectorAll('.ibox-title h5'))
          .find((el) => el.textContent.trim() === 'Data');

        if (dataTitle) {
          const setImportantStyles = (element, styles) => {
            Object.entries(styles).forEach(([property, value]) => {
              element.style.setProperty(property, value, 'important');
            });
          };
          const setDashboardHeaderStyles = (header) => {
            if (!header) return;
            setImportantStyles(header, {
              display: 'flex',
              'align-items': 'center',
              'justify-content': 'space-between',
              'min-height': '54px',
              padding: '12px 20px',
              'border-bottom': '1px solid #eef2f6',
              'box-sizing': 'border-box',
            });
          };
          const dataHeader = dataTitle.closest('.ibox-title');
          setDashboardHeaderStyles(dataHeader);

          const titlesToHide = [
            'Berita dan Pengumuman',
            'Akun',
            'Semester',
            'Terakhir Login',
          ];

          document.querySelectorAll('.ibox-title h5').forEach((h5) => {
            if (titlesToHide.includes(h5.textContent.trim())) {
              const box = h5.closest('.ibox') || h5.parentElement?.parentElement;
              const col = box ? box.closest('[class*="col-"]') : null;
              if (col) {
                col.style.display = 'none';
              } else if (box) {
                box.style.display = 'none';
              }
            }
          });

          const dataIbox = dataTitle.closest('.ibox');
          const dataCol = dataIbox ? dataIbox.closest('[class*="col-"]') : null;
          const mainRow = dataCol ? dataCol.parentElement : null;

          if (mainRow && dataCol && dataIbox) {
            dataCol.className = 'col-lg-6 col-md-6';
            mainRow.classList.add('_sk-dash-row');

            // 7a. Widget Progres Kelulusan pada kartu Data
            const dataContent = dataIbox.querySelector('.ibox-content');
            let gradWidget = null;
            if (dataContent) {
              dataContent.classList.add('_sk-data-content');

              const profileLink = dataContent.querySelector('a[href*="editprofile"]')
                || Array.from(dataContent.querySelectorAll('a, button')).find((el) =>
                  /edit\s*profil/i.test(el.textContent || '')
                );
              if (profileLink && dataHeader) {
                const profileLinkParent = profileLink.parentElement;
                profileLink.classList.remove('btn', 'btn-sm', 'btn-primary');
                profileLink.classList.add('_sk-ip-header-link');
                dataHeader.appendChild(profileLink);
                if (profileLinkParent && profileLinkParent !== dataContent
                  && !profileLinkParent.children.length
                  && !(profileLinkParent.textContent || '').trim()) {
                  profileLinkParent.remove();
                }
              }

              const identityColumn = dataContent.querySelector('.col-md-8');
              if (identityColumn) {
                const studentName = identityColumn.querySelector('h2');
                if (studentName) {
                  setImportantStyles(studentName, {
                    'font-size': '17px',
                    'font-weight': '700',
                    margin: '0 0 4px 0',
                    color: '#0f172a',
                  });
                }

                identityColumn.querySelectorAll('p').forEach((line) => {
                  if (/nim\b|email/i.test(line.textContent || '')) {
                    setImportantStyles(line, {
                      'font-size': '13px',
                      color: '#475569',
                      margin: '0 0 3px 0',
                    });
                  }
                });
                if (!identityColumn.querySelector('p')) {
                  Array.from(identityColumn.children).forEach((line) => {
                    if (line !== studentName && /nim\b|email/i.test(line.textContent || '')) {
                      setImportantStyles(line, {
                        'font-size': '13px',
                        color: '#475569',
                        margin: '0 0 3px 0',
                      });
                    }
                  });
                }

                identityColumn.querySelectorAll('hr').forEach((rule) => {
                  if (rule.previousElementSibling
                    && rule.previousElementSibling.tagName === 'HR') {
                    rule.remove();
                  }
                });
              }

              const credentialTables = new Set();
              const emailRows = [];
              const passwordRows = [];
              dataContent.querySelectorAll('h4').forEach((heading) => {
                const headingText = (heading.textContent || '').replace(/\s+/g, ' ').trim();
                if (/email institusi untuk akses ke google workspace/i.test(headingText)) {
                  heading.remove();
                }
              });
              dataContent.querySelectorAll('table tr').forEach((row) => {
                const rowText = (row.textContent || '').replace(/\s+/g, ' ').trim();
                if (/email\s*[:\-]?\s*(?:institusi|institutional)/i.test(rowText)
                  || /[\w.+-]+@mhs\.uin-antasari\.ac\.id/i.test(rowText)) {
                  emailRows.push(row);
                  if (row.closest('table')) credentialTables.add(row.closest('table'));
                }
                if (/password\s*[:\-]?\s*awal/i.test(rowText)) {
                  passwordRows.push(row);
                  if (row.closest('table')) credentialTables.add(row.closest('table'));
                }
              });
              const passwordCell = dataContent.querySelector('#td-pass');
              const passwordRow = passwordCell && passwordCell.closest('tr');
              if (passwordRow && !passwordRows.includes(passwordRow)) {
                passwordRows.push(passwordRow);
                if (passwordRow.closest('table')) credentialTables.add(passwordRow.closest('table'));
              }

              const rowValue = (row) => {
                const text = (row.textContent || '').replace(/\s+/g, ' ').trim();
                const field = row.querySelector('input, textarea');
                if (field && field.value) return field.value.trim();
                const address = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
                if (address) return address[0];
                const cells = Array.from(row.cells || []);
                const labelPattern = /email\s*[:\-]?\s*(?:institusi|institutional)?/i;
                const labelIndex = cells.findIndex((cell) => labelPattern.test(cell.textContent || ''));
                const candidates = cells.filter((cell, index) => index !== labelIndex);
                for (const cell of candidates) {
                  const field = cell.querySelector('input, textarea');
                  const value = field ? field.value : (cell.textContent || '').trim();
                  if (value) return value;
                }
                if (cells.length === 1) {
                  return cells[0].textContent
                    .replace(/^\s*email\s*[:\-]?\s*(?:institusi|institutional)?\s*/i, '')
                    .trim();
                }
                return '';
              };

              const institutionalEmail = emailRows.map(rowValue).find(Boolean) || '';
              const passwordCode = dataContent.querySelector('#td-pass code');
              const initialPassword = passwordCode ? passwordCode.textContent.trim() : '';

              if (credentialTables.size) {
                const infoCard = document.createElement('section');
                infoCard.className = '_sk-account-card';
                infoCard.setAttribute('aria-label', 'Informasi akun institusi');

                const cardHeader = document.createElement('div');
                cardHeader.className = '_sk-account-card-header';
                const cardTitle = document.createElement('span');
                cardTitle.textContent = 'Email Institusi';
                const workspaceLink = document.createElement('a');
                workspaceLink.href = 'https://mail.google.com/';
                workspaceLink.target = '_blank';
                workspaceLink.rel = 'noopener noreferrer';
                workspaceLink.textContent = 'Google Workspace ↗';
                cardHeader.append(cardTitle, workspaceLink);
                infoCard.appendChild(cardHeader);

                const makeRow = (labelText, valueText) => {
                  const row = document.createElement('div');
                  row.className = '_sk-account-row';
                  const label = document.createElement('span');
                  label.className = '_sk-account-label';
                  label.textContent = labelText;
                  const valueGroup = document.createElement('div');
                  valueGroup.className = '_sk-account-value-group';
                  const value = document.createElement('span');
                  value.className = '_sk-account-value';
                  value.textContent = valueText || 'Tidak tersedia';
                  valueGroup.appendChild(value);
                  row.append(label, valueGroup);
                  infoCard.appendChild(row);
                };
                const makeIcon = (name) => {
                  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                  svg.setAttribute('viewBox', '0 0 24 24');
                  svg.setAttribute('width', '14');
                  svg.setAttribute('height', '14');
                  svg.setAttribute('fill', 'none');
                  svg.setAttribute('stroke', 'currentColor');
                  svg.setAttribute('stroke-width', '2');
                  svg.setAttribute('stroke-linecap', 'round');
                  svg.setAttribute('stroke-linejoin', 'round');
                  const addPath = (d) => {
                    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                    path.setAttribute('d', d);
                    svg.appendChild(path);
                  };
                  if (name === 'eye') {
                    addPath('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z');
                    const pupil = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    pupil.setAttribute('cx', '12');
                    pupil.setAttribute('cy', '12');
                    pupil.setAttribute('r', '3');
                    svg.appendChild(pupil);
                  } else if (name === 'eye-off') {
                    addPath('M3 3l18 18');
                    addPath('M10.6 10.6a2 2 0 0 0 2.8 2.8');
                    addPath('M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.5 17.5 0 0 1-3.1 3.8');
                    addPath('M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 3.2-.5');
                  }
                  return svg;
                };
                const setActionIcon = (button, name, title, ariaLabel) => {
                  button.replaceChildren(makeIcon(name));
                  button.title = title;
                  button.setAttribute('aria-label', ariaLabel);
                };
                const makeAction = (iconName, title, ariaLabel) => {
                  const button = document.createElement('button');
                  button.type = 'button';
                  button.className = '_sk-account-action';
                  setActionIcon(button, iconName, title, ariaLabel);
                  return button;
                };
                makeRow('Email', institutionalEmail);

                const passwordValue = document.createElement('span');
                passwordValue.className = '_sk-account-value';
                passwordValue.textContent = initialPassword ? '•••••••••••' : 'Tidak tersedia';
                const passwordRow = document.createElement('div');
                passwordRow.className = '_sk-account-row';
                const passwordLabel = document.createElement('span');
                passwordLabel.className = '_sk-account-label';
                passwordLabel.textContent = 'Password Awal';
                const passwordActions = document.createElement('div');
                passwordActions.className = '_sk-account-value-group';
                const revealButton = makeAction('eye', 'Tampilkan password awal', 'Tampilkan password awal');
                let passwordVisible = false;
                revealButton.disabled = !initialPassword;
                revealButton.addEventListener('click', () => {
                  passwordVisible = !passwordVisible;
                  passwordValue.textContent = passwordVisible ? initialPassword : '•••••••••••';
                  setActionIcon(
                    revealButton,
                    passwordVisible ? 'eye-off' : 'eye',
                    passwordVisible ? 'Sembunyikan password awal' : 'Tampilkan password awal',
                    passwordVisible ? 'Sembunyikan password awal' : 'Tampilkan password awal'
                  );
                });
                passwordActions.append(passwordValue, revealButton);
                passwordRow.append(passwordLabel, passwordActions);
                infoCard.appendChild(passwordRow);

                const note = document.createElement('div');
                note.className = '_sk-account-note';
                note.textContent = 'Segera ubah password awal jika belum';
                infoCard.appendChild(note);

                const insertionTable = Array.from(credentialTables).slice(-1)[0];
                if (insertionTable.parentElement) {
                  insertionTable.insertAdjacentElement('afterend', infoCard);
                } else {
                  dataContent.appendChild(infoCard);
                }
                credentialTables.forEach((table) => {
                  table.querySelectorAll('tr').forEach((row) => {
                    if (emailRows.includes(row) || passwordRows.includes(row)) row.remove();
                  });
                  const hasDataRows = Array.from(table.querySelectorAll('tr')).some((row) =>
                    row.querySelector('td') && (row.textContent || '').trim()
                  );
                  if (!hasDataRows) table.remove();
                });
              }

              gradWidget = document.createElement('div');
              gradWidget.id = '_sk-grad-widget';
              gradWidget.className = '_sk-grad-widget';
              dataContent.appendChild(gradWidget);
              renderGraduationProgress(gradWidget, null);
            }

            const sidebarKhsLink = document.querySelector('#side-menu a[href*="datakhs"]');
            const khsHref = sidebarKhsLink
              ? sidebarKhsLink.getAttribute('href')
              : 'https://siakad.uin-antasari.ac.id/mahasiswa/datakhs';

            const sidebarNilaiLink = document.querySelector('#side-menu a[href*="nilaimhs"]');
            const nilaiHref = sidebarNilaiLink
              ? sidebarNilaiLink.getAttribute('href')
              : 'https://siakad.uin-antasari.ac.id/mahasiswa/nilaimhs';

            const chartCol = document.createElement('div');
            chartCol.className = 'col-lg-6 col-md-6';
            chartCol.innerHTML = `
              <div class="ibox float-e-margins">
                <div class="ibox-title">
                  <h5>Indeks Prestasi per Semester</h5>
                  <a href="${khsHref}" class="_sk-ip-header-link">Detail KHS</a>
                </div>
                <div class="ibox-content" id="_sk-ip-card-body">
                  <div class="_sk-ip-empty">Memuat data Indeks Prestasi dari KHS...</div>
                </div>
              </div>
            `;
            setDashboardHeaderStyles(chartCol.querySelector('.ibox-title'));
            mainRow.appendChild(chartCol);

            // 7b. Kartu "Nilai Terbaru Semester Ini" di baris bawah (lebar penuh col-lg-12)
            const gradesRow = document.createElement('div');
            gradesRow.className = 'row _sk-grades-row';
            gradesRow.innerHTML = `
              <div class="col-lg-12">
                <div class="ibox float-e-margins">
                  <div class="ibox-title">
                    <div class="_sk-grades-title-wrap">
                      <h5>Nilai Terbaru Semester Ini</h5>
                      <span class="_sk-grades-term-pill" id="_sk-grades-term-pill" hidden></span>
                    </div>
                    <a href="${nilaiHref}" class="_sk-ip-header-link">Lihat Semua Nilai</a>
                  </div>
                  <div class="ibox-content" id="_sk-grades-card-body">
                    <div class="_sk-grades-empty">Memuat nilai terbaru semester ini...</div>
                  </div>
                </div>
              </div>
            `;
            mainRow.insertAdjacentElement('afterend', gradesRow);

            const chartBody = chartCol.querySelector('#_sk-ip-card-body');
            const gradesBody = gradesRow.querySelector('#_sk-grades-card-body');
            const gradesTermPill = gradesRow.querySelector('#_sk-grades-term-pill');

            try {
              const cached = JSON.parse(localStorage.getItem(KHS_CACHE_KEY) || 'null');
              if (cached) {
                if (cached.points && cached.points.length > 0) {
                  renderIpChart(chartBody, cached);
                }
                if ((cached.totalSks !== null && cached.totalSks !== undefined)
                  || Array.isArray(cached.points)) {
                  renderGraduationProgress(gradWidget, cached.totalSks, cached.points);
                }
                if (cached.latestTermGrades) {
                  renderLatestGrades(gradesBody, gradesTermPill, cached.latestTermGrades, false);
                }
              }
            } catch (_) {}

            fetchAndSyncKhs(chartBody, khsHref, {
              gradWidget,
              gradesBody,
              gradesTermPill,
            });
          }
        }
      });
  }

  if (/^\/(index\.php\/)?mahasiswa\//i.test(cleanPath)) {
    runInnerRedesign();
  } else {
    runLoginRedesign();
  }
})();