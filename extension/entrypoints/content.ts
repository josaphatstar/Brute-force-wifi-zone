export default defineContentScript({
  matches: ['*://*/*', 'file:///*'],
  registration: 'manifest',

  main() {
    console.log('⚡ Content script Nuxt DevTools chargé sur la page.');

    let isInspecting = false;
    let hoveredElement: HTMLElement | null = null;
    let selectedElement: HTMLElement | null = null;
    let toastTimeout: any = null;

    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @keyframes devtools-shake {
        10%, 90% { transform: translate3d(-1px, 0, 0); }
        20%, 80% { transform: translate3d(2px, 0, 0); }
        30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
        40%, 60% { transform: translate3d(4px, 0, 0); }
      }
      .devtools-shaking {
        animation: devtools-shake 0.35s cubic-bezier(0.36, 0.07, 0.19, 0.97) both !important;
      }
    `;
    document.head.appendChild(styleEl);

    // 2. Création de l'overlay DevTools
    const overlay = document.createElement('div');
    overlay.id = '__devtools-universal-overlay';
    overlay.style.cssText = `
      position: fixed !important;
      pointer-events: none !important;
      z-index: 2147483647 !important;
      border: 2px solid #00c7ff !important;
      background: rgba(0, 199, 255, 0.08) !important;
      box-shadow: 0 0 16px rgba(0, 199, 255, 0.45) !important;
      border-radius: 4px !important;
      display: none !important;
      transition: top 0.05s ease-out, left 0.05s ease-out, width 0.05s ease-out, height 0.05s ease-out !important;
      box-sizing: border-box !important;
    `;

    const pillTag = document.createElement('div');
    pillTag.id = '__devtools-pill-tag';
    pillTag.style.cssText = `
      position: absolute !important;
      top: -28px !important;
      left: 0 !important;
      background: #090e1a !important;
      border: 1px solid #00c7ff !important;
      border-radius: 6px !important;
      padding: 3px 8px !important;
      font-family: monospace !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      color: #fff !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      white-space: nowrap !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.7) !important;
      pointer-events: none !important;
    `;
    overlay.appendChild(pillTag);

    // 4. Toast d'erreur contextuel (quand clic invalide)
    const errorToast = document.createElement('div');
    errorToast.id = '__devtools-error-toast';
    errorToast.style.cssText = `
      position: absolute !important;
      bottom: calc(100% + 34px) !important;
      left: 50% !important;
      transform: translateX(-50%) !important;
      background: #190e14 !important;
      border: 1px solid rgba(239, 68, 68, 0.8) !important;
      color: #fecaca !important;
      padding: 6px 12px !important;
      border-radius: 6px !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      font-family: sans-serif !important;
      white-space: nowrap !important;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.7), 0 0 12px rgba(239, 68, 68, 0.3) !important;
      pointer-events: none !important;
      display: none !important;
      align-items: center !important;
      gap: 6px !important;
    `;
    overlay.appendChild(errorToast);

    function ensureOverlayAttached() {
      if (!document.body.contains(overlay)) {
        document.body.appendChild(overlay);
      }
    }

    function triggerSelectionError(message: string) {
      errorToast.innerHTML = `<span style="font-size: 13px;">⛔</span> <span>${message}</span>`;
      errorToast.style.setProperty('display', 'flex', 'important');

      // Passer le cadre en rouge sang immédiatement
      overlay.style.setProperty('border-color', '#ef4444', 'important');
      overlay.style.setProperty('background', 'rgba(239, 68, 68, 0.12)', 'important');
      overlay.style.setProperty('box-shadow', '0 0 16px rgba(239, 68, 68, 0.55)', 'important');

      // Déclencher l'animation de secousse (shake)
      overlay.classList.remove('devtools-shaking');
      void overlay.offsetWidth; // Force le reflow du navigateur
      overlay.classList.add('devtools-shaking');

      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        errorToast.style.setProperty('display', 'none', 'important');
        overlay.classList.remove('devtools-shaking');
        // Rétablir le cyan
        overlay.style.setProperty('border-color', '#00c7ff', 'important');
        overlay.style.setProperty('background', 'rgba(0, 199, 255, 0.08)', 'important');
        overlay.style.setProperty('box-shadow', '0 0 16px rgba(0, 199, 255, 0.45)', 'important');
      }, 2000);
    }

    // 5. Ordres de la Sidepanel
    browser.runtime.onMessage.addListener((message) => {
      if (message.action === 'TOGGLE_INSPECT') {
        isInspecting = message.active;
        console.log('📡 Mode inspecteur :', isInspecting ? 'ACTIVÉ' : 'DÉSACTIVÉ');
        if (!isInspecting) {
          overlay.style.setProperty('display', 'none', 'important');
          errorToast.style.setProperty('display', 'none', 'important');
          hoveredElement = null;
        }
      }

      if (message.action === 'FILL_FIELD') {
        if (typeof message.selector !== 'string' ||
            typeof message.value !== 'string') {  
          return;
        }

        const success = fillField(message.selector, message.value);

        return  Promise.resolve({ success });  
      }

      if (message.action === 'SUBMIT_LOCAL_FORM') {
          if (typeof message.selector !== 'string') {
            return Promise.resolve({ success: false });
          }

          const success = submitLocalForm(message.selector);

          return Promise.resolve({ success });
        }

    });

    // 6. Survol universel de tous les éléments
    document.addEventListener('mouseover', (event) => {
      if (!isInspecting) return;

      const target = event.target as HTMLElement;
      if (!target || target === overlay || overlay.contains(target)) return;

      hoveredElement = target;
      ensureOverlayAttached();

      const rect = target.getBoundingClientRect();
      overlay.style.setProperty('top', `${rect.top}px`, 'important');
      overlay.style.setProperty('left', `${rect.left}px`, 'important');
      overlay.style.setProperty('width', `${rect.width}px`, 'important');
      overlay.style.setProperty('height', `${rect.height}px`, 'important');

      const tag = target.tagName.toLowerCase();
      const idText = target.id ? `#${target.id}` : target.className && typeof target.className === 'string' ? `.${target.className.trim().split(' ')[0]}` : '';
      const dims = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;

      pillTag.innerHTML = `
        <span style="color: #00c7ff; font-size: 11px;">⚡</span>
        <span style="color: #ffffff;">&lt;${tag}${idText}&gt;</span>
        <span style="color: #64748b; font-size: 10px; margin-left: 2px;">${dims}</span>
      `;
      overlay.style.setProperty('display', 'block', 'important');
    });

    document.addEventListener('mouseout', (event) => {
      if (!isInspecting) return;
      const target = event.target as HTMLElement;
      if (target === hoveredElement) {
        overlay.style.setProperty('display', 'none', 'important');
        errorToast.style.setProperty('display', 'none', 'important');
        hoveredElement = null;
      }
    });

    document.addEventListener('click', (event) => {
      if (!isInspecting) return;

      const target = event.target as HTMLElement;
      if (!target || target === overlay || overlay.contains(target)) return;

      event.preventDefault();
      event.stopPropagation();

      const isButtonInput =
        target.tagName === 'INPUT' &&
        ['submit', 'button', 'reset', 'image'].includes((target as HTMLInputElement).type.toLowerCase());

      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || isButtonInput) {
        triggerSelectionError("Sélection invalide : veuillez choisir un champ de saisie");
        return;
      }

      if (selectedElement) {
        selectedElement.style.removeProperty('border-color');
        selectedElement.style.removeProperty('box-shadow');
      }

      selectedElement = target;
      target.style.setProperty('border-color', '#00dc82', 'important');
      target.style.setProperty('box-shadow', '0 0 0 2px rgba(0, 220, 130, 0.25), 0 0 16px rgba(0, 220, 130, 0.45)', 'important');

      let selector = target.tagName.toLowerCase();
      if (target.id) {
        selector = `#${target.id}`;
      } else if (target.getAttribute('name')) {
        selector = `${selector}[name="${target.getAttribute('name')}"]`;
      }

      console.log('🎯 Champ verrouillé avec succès :', selector);

      overlay.style.setProperty('display', 'none', 'important');
      isInspecting = false;
      hoveredElement = null;

      browser.runtime.sendMessage({
        action: 'INPUT_SELECTED',
        selector: selector,
        tagName: target.tagName,
        inputType: (target as HTMLInputElement).type || 'text',
        id: target.id || null,
        name: target.getAttribute('name') || null,
      });

    }, true);

    // 9. Touche Échap pour annuler l'inspection
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isInspecting) {
        isInspecting = false;
        overlay.style.setProperty('display', 'none', 'important');
        errorToast.style.setProperty('display', 'none', 'important');
        hoveredElement = null;
        browser.runtime.sendMessage({ action: 'STOP_INSPECT' });
      }
    });

    // Remplissage des inputs
    function fillField(selector: string, value: string): boolean {
      const element = document.querySelector(selector);

      if (!(element instanceof HTMLInputElement)) {
        return false;
      }

      element.value = value;

      element.dispatchEvent(
        new Event('input', { bubbles: true })
      );

      element.dispatchEvent(
        new Event('change', { bubbles: true })
      );

      return true;
    }

    // Identifier le formulaire de l'input
    function findForm(selector: string): HTMLFormElement | null {
      const input = document.querySelector(selector);

      if (!(input instanceof HTMLInputElement)) {
        return null;
      }

      return input.form;
    }

    // Soumettre le formulaire
    function submitLocalForm(selector: string): boolean {
      if (window.location.protocol !== 'file:') {
        return false;
      }

      const form = findForm(selector);

      if (!form) {
        return false;
      }

      form.requestSubmit();

      return true;
    }
  },
});