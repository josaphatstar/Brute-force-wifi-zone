(() => {
  let isPicking = false;
  let overlayEl = null;
  let badgeEl = null;
  let hoveredEl = null;
  let selectedPins = [];

  // Initialisation des éléments visuels dans le DOM
  function initDOMHelpers() {
    if (!overlayEl) {
      overlayEl = document.createElement("div");
      overlayEl.id = "bf-highlight-overlay";
      document.body.appendChild(overlayEl);
    }
    if (!badgeEl) {
      badgeEl = document.createElement("div");
      badgeEl.id = "bf-inspect-badge";
      document.body.appendChild(badgeEl);
    }
  }

  // Calcul d'un sélecteur CSS robuste et résistant
  function computeRobustSelector(el) {
    if (!(el instanceof Element)) return "";

    const tag = el.tagName.toLowerCase();

    // 1. Essai avec l'ID
    if (el.id) {
      const idSelector = `#${CSS.escape(el.id)}`;
      try {
        if (document.querySelectorAll(idSelector).length === 1) {
          return idSelector;
        }
      } catch (e) {}
    }

    // 2. Essai avec l'attribut name
    const name = el.getAttribute("name");
    if (name) {
      const nameSelector = `${tag}[name="${CSS.escape(name)}"]`;
      try {
        if (document.querySelectorAll(nameSelector).length === 1) {
          return nameSelector;
        }
      } catch (e) {}
    }

    // 3. Essai avec les classes CSS
    const validClasses = Array.from(el.classList).filter((c) => !c.startsWith("bf-"));
    if (validClasses.length > 0) {
      const classSelector = `${tag}.${validClasses.map((c) => CSS.escape(c)).join(".")}`;
      try {
        if (document.querySelectorAll(classSelector).length === 1) {
          return classSelector;
        }
      } catch (e) {}

      // Essai classe par classe
      for (const cls of validClasses) {
        const singleClass = `${tag}.${CSS.escape(cls)}`;
        try {
          if (document.querySelectorAll(singleClass).length === 1) {
            return singleClass;
          }
        } catch (e) {}
      }
    }

    // 4. Essai avec le type (ex: input[type="password"])
    const type = el.getAttribute("type");
    if (type) {
      const typeSelector = `${tag}[type="${CSS.escape(type)}"]`;
      try {
        if (document.querySelectorAll(typeSelector).length === 1) {
          return typeSelector;
        }
      } catch (e) {}
    }

    // 5. Essai avec placeholder
    const placeholder = el.getAttribute("placeholder");
    if (placeholder) {
      const phSelector = `${tag}[placeholder="${CSS.escape(placeholder)}"]`;
      try {
        if (document.querySelectorAll(phSelector).length === 1) {
          return phSelector;
        }
      } catch (e) {}
    }

    // 6. Sélecteur hiérarchique avec le formulaire parent si présent
    const form = el.closest("form");
    if (form) {
      const formId = form.id ? `#${CSS.escape(form.id)} ` : "form ";
      const formSelector = `${formId}${tag}`;
      try {
        const matches = Array.from(document.querySelectorAll(formSelector));
        const index = matches.indexOf(el);
        if (matches.length === 1) return formSelector;
        if (index !== -1) return `${formSelector}:nth-of-type(${index + 1})`;
      } catch (e) {}
    }

    // 7. Repli sur le rang direct dans le document
    const allSameTags = Array.from(document.querySelectorAll(tag));
    const idx = allSameTags.indexOf(el);
    return idx >= 0 ? `${tag}:nth-of-type(${idx + 1})` : tag;
  }

  // Extraction complète des métadonnées du DOM
  function extractElementInfo(el) {
    const validClasses = Array.from(el.classList).filter((c) => !c.startsWith("bf-"));
    const tag = el.tagName.toLowerCase();
    const type = el.getAttribute("type") || (tag === "input" ? "text" : null);

    return {
      tagName: tag,
      id: el.id || null,
      classList: validClasses,
      name: el.getAttribute("name") || null,
      type: type,
      placeholder: el.getAttribute("placeholder") || null,
      value: el.value || null,
      text: el.innerText ? el.innerText.trim().slice(0, 30) : null,
      selector: computeRobustSelector(el),
    };
  }

  // Positionne l'overlay et l'infobulle sur l'élément survolé
  function updateHighlight(el) {
    if (!el || el === overlayEl || el === badgeEl || el.classList?.contains("bf-pin-badge")) {
      return;
    }

    hoveredEl = el;
    const rect = el.getBoundingClientRect();
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    // Positionnement de la boîte de surbrillance
    overlayEl.style.width = `${rect.width}px`;
    overlayEl.style.height = `${rect.height}px`;
    overlayEl.style.top = `${rect.top + scrollY}px`;
    overlayEl.style.left = `${rect.left + scrollX}px`;
    overlayEl.style.display = "block";

    // Contenu textuel de l'infobulle
    const tag = el.tagName.toLowerCase();
    const idText = el.id ? `<span class="bf-id">#${el.id}</span>` : "";
    const classText = el.classList.length > 0
      ? `<span class="bf-class">.${Array.from(el.classList).filter((c) => !c.startsWith("bf-")).slice(0, 2).join(".")}</span>`
      : "";
    const type = el.getAttribute("type");
    const typeBadge = type ? `<span class="bf-type">${type}</span>` : "";

    badgeEl.innerHTML = `<span class="bf-tag">&lt;${tag}&gt;</span>${idText}${classText}${typeBadge}`;

    // Positionnement de l'infobulle au-dessus de l'élément (ou en dessous si trop proche du haut)
    let badgeTop = rect.top + scrollY - 32;
    if (badgeTop < scrollY + 4) {
      badgeTop = rect.bottom + scrollY + 6;
    }

    badgeEl.style.top = `${badgeTop}px`;
    badgeEl.style.left = `${Math.max(scrollX + 4, rect.left + scrollX)}px`;
    badgeEl.style.display = "block";
  }

  function hideHighlight() {
    if (overlayEl) overlayEl.style.display = "none";
    if (badgeEl) badgeEl.style.display = "none";
    hoveredEl = null;
  }

  // Gestion du survol
  function handleMouseMove(e) {
    if (!isPicking) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target && target !== hoveredEl) {
      updateHighlight(target);
    }
  }

  // Pose d'un pin persistant sur la page
  function addPinToElement(el, index) {
    el.classList.add("bf-selected-element");

    const rect = el.getBoundingClientRect();
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    const pin = document.createElement("div");
    pin.className = "bf-pin-badge";
    pin.textContent = `Input #${index}`;
    pin.style.top = `${rect.top + scrollY - 14}px`;
    pin.style.left = `${rect.left + scrollX}px`;

    document.body.appendChild(pin);
    selectedPins.push({ el, pin });
  }

  // Capture du clic
  function handleClick(e) {
    if (!isPicking) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const target = hoveredEl || document.elementFromPoint(e.clientX, e.clientY);
    if (!target) return;

    const info = extractElementInfo(target);
    const pinIndex = selectedPins.length + 1;
    addPinToElement(target, pinIndex);

    // Envoi des propriétés de l'élément au Sidepanel
    chrome.runtime.sendMessage({
      action: "ELEMENT_SELECTED",
      payload: {
        ...info,
        pinIndex: pinIndex,
      },
    });

    hideHighlight();
  }

  // Annulation avec la touche Échap
  function handleKeyDown(e) {
    if (!isPicking) return;
    if (e.key === "Escape") {
      stopPicking();
      chrome.runtime.sendMessage({ action: "PICKER_CANCELLED" });
    }
  }

  // Activation du mode sélection
  function startPicking() {
    initDOMHelpers();
    isPicking = true;
    document.body.classList.add("bf-picker-active");

    window.addEventListener("mousemove", handleMouseMove, true);
    window.addEventListener("click", handleClick, true);
    window.addEventListener("keydown", handleKeyDown, true);
  }

  // Désactivation du mode sélection
  function stopPicking() {
    isPicking = false;
    document.body.classList.remove("bf-picker-active");
    hideHighlight();

    window.removeEventListener("mousemove", handleMouseMove, true);
    window.removeEventListener("click", handleClick, true);
    window.removeEventListener("keydown", handleKeyDown, true);
  }

  // Nettoyage des pins sur la page
  function clearPins() {
    selectedPins.forEach(({ el, pin }) => {
      try {
        el.classList.remove("bf-selected-element");
        pin.remove();
      } catch (e) {}
    });
    selectedPins = [];
  }

  // Écoute des messages venant du Side Panel
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "START_PICKER") {
      startPicking();
      sendResponse({ status: "STARTED" });
    } else if (request.action === "STOP_PICKER") {
      stopPicking();
      sendResponse({ status: "STOPPED" });
    } else if (request.action === "CLEAR_PINS") {
      clearPins();
      sendResponse({ status: "CLEARED" });
    }
    return true;
  });
})();
