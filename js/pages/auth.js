import { ONBOARDING_SLIDES } from '../data.js';
import { bindThemeToggle, renderThemeButton } from '../components.js';
import { showToast, state } from '../state.js';

export function renderOnboarding(app, rerender) {
  const slide = ONBOARDING_SLIDES[state.onboardingSlide] || ONBOARDING_SLIDES[0];
  const isLast = state.onboardingSlide === ONBOARDING_SLIDES.length - 1;

  app.innerHTML = `
    <div class="screen" style="background:var(--bg-card);justify-content:space-between;">
      <header class="flex-between" style="padding:16px;">
        <div class="flex-row gap-2">
          <div style="width:36px;height:36px;border-radius:10px;background:var(--brand-primary);display:flex;align-items:center;justify-content:center;color:#00201d;box-shadow:var(--shadow-sm);">
            <span class="material-symbols-outlined filled">shopping_bag</span>
          </div>
          <span class="font-display text-md fw-semibold">TokoKita</span>
        </div>
        <div class="flex-row gap-2">
          ${renderThemeButton(false)}
          <a href="#/home" class="text-sm fw-semibold text-teal" style="padding:6px 10px;">Lewati</a>
        </div>
      </header>

      <main class="flex-col" style="align-items:center;text-align:center;padding:12px 24px;">
        <div style="width:248px;height:248px;border-radius:24px;overflow:hidden;background:var(--brand-soft);box-shadow:var(--shadow-sm);margin-bottom:20px;">
          <img src="${slide.image}" alt="Ilustrasi TokoKita" style="width:100%;height:100%;object-fit:cover;" />
        </div>
        <div class="badge-official" style="border-radius:9999px;padding:5px 12px;margin-bottom:12px;">
          <span class="material-symbols-outlined filled" style="font-size:14px;">${slide.badgeIcon}</span>
          <span>${slide.badge}</span>
        </div>
        <h1 class="font-display text-2xl fw-bold" style="white-space:pre-line;margin-bottom:8px;">${slide.title}</h1>
        <p class="text-base text-muted" style="max-width:330px;">${slide.desc}</p>

        <div class="flex-row gap-2" style="margin-top:24px;">
          ${ONBOARDING_SLIDES.map(
            (_, idx) => `
            <button data-slide="${idx}" aria-label="Slide ${idx + 1}" style="height:8px;width:${idx === state.onboardingSlide ? '24px' : '8px'};border-radius:9999px;background:${idx === state.onboardingSlide ? 'var(--brand-primary)' : 'var(--border-subtle)'};transition:width 0.2s;"></button>
          `
          ).join('')}
        </div>
      </main>

      <footer class="flex-col gap-3" style="padding:16px 16px 24px;">
        <button class="btn btn-primary btn-full" id="btn-onboard-next">
          <span>${isLast ? 'Mulai Belanja' : 'Lanjut'}</span>
          <span class="material-symbols-outlined" style="font-size:18px;">arrow_forward</span>
        </button>
        <a href="#/home" class="text-center text-sm fw-semibold text-muted" style="padding:8px;">Masuk sebagai Tamu</a>
      </footer>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('[data-slide]').forEach((dot) => {
    dot.addEventListener('click', () => {
      state.onboardingSlide = Number(dot.dataset.slide);
      rerender();
    });
  });

  app.querySelector('#btn-onboard-next').addEventListener('click', () => {
    if (isLast) {
      window.location.hash = '#/login';
    } else {
      state.onboardingSlide += 1;
      rerender();
    }
  });
}

let authMode = 'login';
let otpStep = false;

export function renderLogin(app, rerender) {
  app.innerHTML = `
    <div class="screen" style="background:var(--bg-card);padding:20px 16px 28px;justify-content:space-between;">
      <div>
        <header class="flex-between" style="margin-bottom:20px;">
          <a href="#/onboarding" class="icon-btn" aria-label="Kembali">
            <span class="material-symbols-outlined">arrow_back</span>
          </a>
          <div class="flex-row gap-2">
            <span class="material-symbols-outlined filled" style="color:var(--brand-primary);">shopping_bag</span>
            <span class="font-display text-md fw-bold">TokoKita</span>
          </div>
          ${renderThemeButton(false)}
        </header>

        <div class="segmented" style="margin-bottom:24px;">
          <button class="segmented-btn ${authMode === 'login' ? 'active' : ''}" data-mode="login">Masuk</button>
          <button class="segmented-btn ${authMode === 'register' ? 'active' : ''}" data-mode="register">Daftar</button>
        </div>

        ${
          !otpStep
            ? `
          <h1 class="font-display text-2xl fw-bold" style="margin-bottom:6px;">
            ${authMode === 'login' ? 'Selamat datang kembali!' : 'Buat akun TokoKita'}
          </h1>
          <p class="text-base text-muted" style="margin-bottom:20px;">
            ${
              authMode === 'login'
                ? 'Masuk dengan nomor HP atau email terdaftar untuk lanjut belanja.'
                : 'Daftar cepat untuk nikmati promo Flash Sale & Gratis Ongkir.'
            }
          </p>

          <form id="auth-form" class="flex-col gap-4">
            ${
              authMode === 'register'
                ? `
              <div class="input-group">
                <label class="input-label">Nama Lengkap</label>
                <div class="input-box">
                  <span class="material-symbols-outlined text-muted">person</span>
                  <input type="text" id="auth-name" placeholder="Contoh: Budi Santoso" value="${state.user.name}" required />
                </div>
              </div>
            `
                : ''
            }
            <div class="input-group">
              <label class="input-label">Nomor HP atau Email</label>
              <div class="input-box">
                <span class="material-symbols-outlined text-muted">smartphone</span>
                <input type="text" id="auth-identifier" value="${state.user.phone}" placeholder="081234567890 atau budi@email.com" required />
              </div>
              <span class="text-xs text-muted">Contoh: 081234567890 atau budi@email.com</span>
            </div>

            <div class="flex-between">
              <label class="flex-row gap-2 text-sm" style="cursor:pointer;">
                <span class="check-box checked"><span class="material-symbols-outlined" style="font-size:15px;">check</span></span>
                <span>Ingat saya</span>
              </label>
              <button type="button" id="btn-forgot" class="text-sm fw-semibold text-teal">Lupa Password?</button>
            </div>

            <button type="submit" class="btn btn-primary btn-full" style="margin-top:4px;">
              Kirim Kode OTP
            </button>
          </form>

          <div class="flex-row gap-3" style="margin:20px 0;">
            <div class="divider"></div>
            <span class="text-xs text-muted" style="white-space:nowrap;">atau masuk dengan</span>
            <div class="divider"></div>
          </div>

          <button type="button" id="btn-google" class="btn btn-outline btn-full" style="border-color:var(--border-subtle);color:var(--text-primary);">
            <span class="material-symbols-outlined" style="color:#e53935;">account_circle</span>
            <span>Lanjutkan dengan Google</span>
          </button>
        `
            : `
          <h1 class="font-display text-2xl fw-bold" style="margin-bottom:6px;">Verifikasi Kode OTP</h1>
          <p class="text-base text-muted" style="margin-bottom:24px;">
            Masukkan 4 digit kode yang dikirim ke <strong>${state.user.phone}</strong>.
          </p>
          <div class="flex-row gap-3" style="justify-content:center;margin-bottom:24px;">
            ${[4, 8, 2, 9]
              .map(
                (n) => `
              <input type="text" maxlength="1" value="${n}" class="otp-digit" style="width:54px;height:56px;text-align:center;font-size:22px;font-weight:700;border-radius:12px;border:1.5px solid var(--brand-primary);background:var(--bg-subtle);" />
            `
              )
              .join('')}
          </div>
          <button type="button" id="btn-verify-otp" class="btn btn-primary btn-full">Verifikasi & Masuk</button>
          <button type="button" id="btn-back-auth" class="btn btn-soft btn-full mt-3">Ubah Nomor HP</button>
        `
        }
      </div>

      <p class="text-xs text-muted text-center" style="margin-top:24px;">
        Dengan masuk, kamu menyetujui <span class="fw-semibold text-teal">Syarat & Ketentuan</span> TokoKita.
      </p>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      authMode = btn.dataset.mode;
      otpStep = false;
      rerender();
    });
  });

  const form = app.querySelector('#auth-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      otpStep = true;
      showToast('Kode OTP dikirim: 4829');
      rerender();
    });
  }

  const btnForgot = app.querySelector('#btn-forgot');
  if (btnForgot) {
    btnForgot.addEventListener('click', () => {
      showToast('Tautan reset password dikirim ke email/HP Anda');
    });
  }

  const btnGoogle = app.querySelector('#btn-google');
  if (btnGoogle) {
    btnGoogle.addEventListener('click', () => {
      showToast('Berhasil masuk sebagai Budi Santoso');
      window.location.hash = '#/home';
    });
  }

  const btnVerify = app.querySelector('#btn-verify-otp');
  if (btnVerify) {
    btnVerify.addEventListener('click', () => {
      otpStep = false;
      showToast('Selamat datang di TokoKita!');
      window.location.hash = '#/home';
    });
  }

  const btnBackAuth = app.querySelector('#btn-back-auth');
  if (btnBackAuth) {
    btnBackAuth.addEventListener('click', () => {
      otpStep = false;
      rerender();
    });
  }
}
