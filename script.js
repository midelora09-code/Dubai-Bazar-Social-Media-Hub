(() => {
  'use strict';

  const STORAGE_KEY = 'dubai_bazar_hub_settings_v1';
  const ADMIN_PASSWORD = '000000'; // Change this to your preferred password

  const DEFAULT_SETTINGS = {
    shopName: 'Dubai Bazar',
    typingText: 'Dubai Bazar',
    urls: {
      youtube: 'https://youtube.com',
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      whatsapp: 'https://wa.me/919000000000',
      telegram: 'https://t.me/',
      call: '+919000000000',
    },
    visibility: {
      youtube: true,
      instagram: true,
      facebook: true,
      whatsapp: true,
      telegram: true,
      call: true,
      qr: true,
    },
    qrFilename: 'qr.jpg',
  };

  // DOM References
  const typingTextEl = document.getElementById('typingText');
  const socialLinks = {
    youtube: document.getElementById('link-youtube'),
    instagram: document.getElementById('link-instagram'),
    facebook: document.getElementById('link-facebook'),
    whatsapp: document.getElementById('link-whatsapp'),
    telegram: document.getElementById('link-telegram'),
    call: document.getElementById('link-call'),
  };

  const qrSection = document.getElementById('qrSection');
  const qrImage = document.getElementById('qrImage');
  const qrFallback = document.getElementById('qrFallback');
  const downloadQrBtn = document.getElementById('downloadQrBtn');

  // Modals & Controls
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const passwordModal = document.getElementById('passwordModal');
  const closePasswordModal = document.getElementById('closePasswordModal');
  const cancelPasswordBtn = document.getElementById('cancelPasswordBtn');
  const passwordForm = document.getElementById('passwordForm');
  const adminPasswordInput = document.getElementById('adminPasswordInput');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const passwordError = document.getElementById('passwordError');

  const adminModal = document.getElementById('adminModal');
  const closeAdminModal = document.getElementById('closeAdminModal');
  const adminForm = document.getElementById('adminForm');
  const previewChangesBtn = document.getElementById('previewChangesBtn');
  const resetSettingsBtn = document.getElementById('resetSettingsBtn');
  const toastEl = document.getElementById('toast');

  // Admin Inputs
  const inputs = {
    shopName: document.getElementById('inputShopName'),
    typingText: document.getElementById('inputTypingText'),
    youtube: document.getElementById('inputYoutube'),
    instagram: document.getElementById('inputInstagram'),
    facebook: document.getElementById('inputFacebook'),
    whatsapp: document.getElementById('inputWhatsapp'),
    telegram: document.getElementById('inputTelegram'),
    call: document.getElementById('inputCall'),
    visYoutube: document.getElementById('visYoutube'),
    visInstagram: document.getElementById('visInstagram'),
    visFacebook: document.getElementById('visFacebook'),
    visWhatsApp: document.getElementById('visWhatsApp'),
    visTelegram: document.getElementById('visTelegram'),
    visCall: document.getElementById('visCall'),
    visQr: document.getElementById('visQr'),
    qrFilename: document.getElementById('inputQrFile'),
  };

  let currentSettings = loadSettings();
  let typingTimer = null;
  let toastTimer = null;

  function deepMergeDefaults(saved) {
    return {
      shopName: saved?.shopName || DEFAULT_SETTINGS.shopName,
      typingText: saved?.typingText || DEFAULT_SETTINGS.typingText,
      urls: {
        youtube: saved?.urls?.youtube ?? DEFAULT_SETTINGS.urls.youtube,
        instagram: saved?.urls?.instagram ?? DEFAULT_SETTINGS.urls.instagram,
        facebook: saved?.urls?.facebook ?? DEFAULT_SETTINGS.urls.facebook,
        whatsapp: saved?.urls?.whatsapp ?? DEFAULT_SETTINGS.urls.whatsapp,
        telegram: saved?.urls?.telegram ?? DEFAULT_SETTINGS.urls.telegram,
        call: saved?.urls?.call ?? DEFAULT_SETTINGS.urls.call,
      },
      visibility: {
        youtube: saved?.visibility?.youtube ?? DEFAULT_SETTINGS.visibility.youtube,
        instagram: saved?.visibility?.instagram ?? DEFAULT_SETTINGS.visibility.instagram,
        facebook: saved?.visibility?.facebook ?? DEFAULT_SETTINGS.visibility.facebook,
        whatsapp: saved?.visibility?.whatsapp ?? DEFAULT_SETTINGS.visibility.whatsapp,
        telegram: saved?.visibility?.telegram ?? DEFAULT_SETTINGS.visibility.telegram,
        call: saved?.visibility?.call ?? DEFAULT_SETTINGS.visibility.call,
        qr: saved?.visibility?.qr ?? DEFAULT_SETTINGS.visibility.qr,
      },
      qrFilename: (saved?.qrFilename || DEFAULT_SETTINGS.qrFilename).trim(),
    };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepMergeDefaults(DEFAULT_SETTINGS);
      return deepMergeDefaults(JSON.parse(raw));
    } catch (error) {
      console.warn('Could not read settings from localStorage:', error);
      return deepMergeDefaults(DEFAULT_SETTINGS);
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Could not save settings to localStorage:', error);
      showToast('Failed to save settings in browser storage.');
      return false;
    }
  }

  function sanitizeTel(value) {
    return String(value || '').replace(/[^\d+]/g, '');
  }

  function normalizeUrl(url, fallback) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return fallback;
    if (/^(https?:\/\/|tel:|mailto:)/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function runTypingAnimation(text) {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }

    const finalText = String(text || DEFAULT_SETTINGS.typingText);
    typingTextEl.textContent = '';
    const titleEl = typingTextEl.parentElement;
    if (titleEl) titleEl.setAttribute('aria-label', finalText);

    let index = 0;
    const typeNext = () => {
      if (index < finalText.length) {
        typingTextEl.textContent += finalText.charAt(index);
        index += 1;
        typingTimer = setTimeout(typeNext, 95);
      }
    };

    typeNext();
  }

  function applySettings(settings) {
    document.title = settings.shopName || DEFAULT_SETTINGS.shopName;
    runTypingAnimation(settings.typingText || settings.shopName || DEFAULT_SETTINGS.typingText);

    // Update Social & Contact Links
    const appKeys = ['youtube', 'instagram', 'facebook', 'whatsapp', 'telegram', 'call'];
    appKeys.forEach((key) => {
      const el = socialLinks[key];
      if (!el) return;

      el.hidden = !settings.visibility[key];

      if (key === 'call') {
        const tel = sanitizeTel(settings.urls.call);
        el.href = tel ? `tel:${tel}` : '#';
      } else {
        el.href = normalizeUrl(settings.urls[key], DEFAULT_SETTINGS.urls[key]);
      }
    });

    // Update QR Section
    qrSection.hidden = !settings.visibility.qr;
    const qrFile = settings.qrFilename || 'qr.jpg';
    qrFallback.hidden = true;
    qrImage.hidden = false;
    qrImage.src = qrFile;
    downloadQrBtn.href = qrFile;
    downloadQrBtn.setAttribute(
      'download',
      `${(settings.shopName || 'Dubai-Bazar').replace(/\s+/g, '-')}-PhonePe-QR.jpg`
    );
  }

  function populateAdminForm(settings) {
    inputs.shopName.value = settings.shopName;
    inputs.typingText.value = settings.typingText;
    inputs.youtube.value = settings.urls.youtube;
    inputs.instagram.value = settings.urls.instagram;
    inputs.facebook.value = settings.urls.facebook;
    inputs.whatsapp.value = settings.urls.whatsapp;
    inputs.telegram.value = settings.urls.telegram;
    inputs.call.value = settings.urls.call;

    inputs.visYoutube.checked = settings.visibility.youtube;
    inputs.visInstagram.checked = settings.visibility.instagram;
    inputs.visFacebook.checked = settings.visibility.facebook;
    inputs.visWhatsApp.checked = settings.visibility.whatsapp;
    inputs.visTelegram.checked = settings.visibility.telegram;
    inputs.visCall.checked = settings.visibility.call;
    inputs.visQr.checked = settings.visibility.qr;
    inputs.qrFilename.value = settings.qrFilename;
  }

  function readSettingsFromForm() {
    return {
      shopName: inputs.shopName.value.trim() || DEFAULT_SETTINGS.shopName,
      typingText: inputs.typingText.value.trim() || DEFAULT_SETTINGS.typingText,
      urls: {
        youtube: inputs.youtube.value.trim(),
        instagram: inputs.instagram.value.trim(),
        facebook: inputs.facebook.value.trim(),
        whatsapp: inputs.whatsapp.value.trim(),
        telegram: inputs.telegram.value.trim(),
        call: inputs.call.value.trim(),
      },
      visibility: {
        youtube: inputs.visYoutube.checked,
        instagram: inputs.visInstagram.checked,
        facebook: inputs.visFacebook.checked,
        whatsapp: inputs.visWhatsApp.checked,
        telegram: inputs.visTelegram.checked,
        call: inputs.visCall.checked,
        qr: inputs.visQr.checked,
      },
      qrFilename: inputs.qrFilename.value.trim() || DEFAULT_SETTINGS.qrFilename,
    };
  }

  function showToast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (passwordModal.hidden && adminModal.hidden) {
      document.body.style.overflow = '';
    }
  }

  // QR Error Handling
  qrImage.addEventListener('error', () => {
    qrImage.hidden = true;
    qrFallback.hidden = false;
  });

  qrImage.addEventListener('load', () => {
    qrImage.hidden = false;
    qrFallback.hidden = true;
  });

  // Password Modal Events
  openSettingsBtn.addEventListener('click', () => {
    adminPasswordInput.value = '';
    adminPasswordInput.type = 'password';
    togglePasswordBtn.textContent = 'Show';
    passwordError.hidden = true;
    openModal(passwordModal);
    setTimeout(() => adminPasswordInput.focus(), 50);
  });

  closePasswordModal.addEventListener('click', () => closeModal(passwordModal));
  cancelPasswordBtn.addEventListener('click', () => closeModal(passwordModal));

  togglePasswordBtn.addEventListener('click', () => {
    const isHidden = adminPasswordInput.type === 'password';
    adminPasswordInput.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
    togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });

  passwordForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (adminPasswordInput.value === ADMIN_PASSWORD) {
      passwordError.hidden = true;
      closeModal(passwordModal);
      populateAdminForm(currentSettings);
      openModal(adminModal);
    } else {
      passwordError.hidden = false;
      adminPasswordInput.select();
    }
  });

  // Admin Modal Events
  closeAdminModal.addEventListener('click', () => closeModal(adminModal));

  previewChangesBtn.addEventListener('click', () => {
    const draft = readSettingsFromForm();
    applySettings(draft);
    showToast('Preview updated on homepage');
  });

  adminForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const updated = readSettingsFromForm();
    if (saveSettings(updated)) {
      currentSettings = updated;
      applySettings(currentSettings);
      closeModal(adminModal);
      showToast('Settings saved successfully');
    }
  });

  resetSettingsBtn.addEventListener('click', () => {
    const confirmed = window.confirm('Reset all Dubai Bazar settings to default?');
    if (!confirmed) return;

    currentSettings = deepMergeDefaults(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('Could not clear localStorage:', error);
    }
    populateAdminForm(currentSettings);
    applySettings(currentSettings);
    showToast('Settings reset to default');
  });

  // Close modals on backdrop click or Escape key
  [passwordModal, adminModal].forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!passwordModal.hidden) closeModal(passwordModal);
      if (!adminModal.hidden) closeModal(adminModal);
    }
  });

  // Initialize Homepage
  applySettings(currentSettings);
})();
