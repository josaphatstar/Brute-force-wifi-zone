document.addEventListener("DOMContentLoaded", () => {
  const webpageCanvas = document.getElementById("webpageCanvas");
  const devtoolsHoverBox = document.getElementById("devtoolsHoverBox");
  const hoverTagText = document.getElementById("hoverTagText");
  const hoverSizeText = document.getElementById("hoverSizeText");
  const hoverLockBadge = document.getElementById("hoverLockBadge");
  const devtoolsErrorToast = document.getElementById("devtoolsErrorToast");
  const devtoolsErrorToastText = document.getElementById("devtoolsErrorToastText");
  let toastTimeout = null;

  // Header inspecteur
  const btnTopPointer = document.getElementById("btnTopPointer");
  const topPointerLabel = document.getElementById("topPointerLabel");

  // Navigation de champ
  const activeBadgeText = document.getElementById("activeBadgeText");
  const sessionBadge = document.getElementById("sessionBadge");
  const btnPrevField = document.getElementById("btnPrevField");
  const btnNextField = document.getElementById("btnNextField");

  // Cible détectée
  const targetElementCode = document.getElementById("targetElementCode");
  const targetTypePill = document.getElementById("targetTypePill");

  // Structure des caractères (Pattern Studio)
  const charsEmptyState = document.getElementById("charsEmptyState");
  const positionsEditor = document.getElementById("positionsEditor");
  const quickAddBtns = document.querySelectorAll(".btn-quick-add");

  // Toggles de contraintes
  const chkNoConsecutive = document.getElementById("chkNoConsecutive");
  const chkNoDuplicates = document.getElementById("chkNoDuplicates");
  const chkExcludeChars = document.getElementById("chkExcludeChars");
  const syncOptionDivider = document.getElementById("syncOptionDivider");
  const syncOptionRow = document.getElementById("syncOptionRow");
  const chkSyncSameValue = document.getElementById("chkSyncSameValue");

  // Analyse Combinatoire
  const entropyValueText = document.getElementById("entropyValueText");
  const entropyBar = document.getElementById("entropyBar");
  const totalCombinationsText = document.getElementById("totalCombinationsText");
  const estimatedTimeText = document.getElementById("estimatedTimeText");

  // Bouton Valider
  const btnValidate = document.getElementById("btnValidate");

  // Champs validés (0 / 2) & Slots pré-structurés
  const configuredCount = document.getElementById("configuredCount");
  const btnResetAll = document.getElementById("btnResetAll");
  const slotVoucher = document.getElementById("slotVoucher");
  const slotVoucherDot = document.getElementById("slotVoucherDot");
  const slotVoucherTitle = document.getElementById("slotVoucherTitle");
  const slotVoucherSelector = document.getElementById("slotVoucherSelector");

  const slotPassword = document.getElementById("slotPassword");
  const slotPasswordDot = document.getElementById("slotPasswordDot");
  const slotPasswordTitle = document.getElementById("slotPasswordTitle");
  const slotPasswordSelector = document.getElementById("slotPasswordSelector");

  // Popover modal pour éditer une position
  const typePopoverModal = document.getElementById("typePopoverModal");
  const popoverPosNum = document.getElementById("popoverPosNum");
  const popoverCustomRow = document.getElementById("popoverCustomRow");
  const popoverInputVal = document.getElementById("popoverInputVal");
  const btnSavePos = document.getElementById("btnSavePos");
  const btnDeletePos = document.getElementById("btnDeletePos");

  // État de l'application
  let isPicking = false;
  let activeFieldIndex = 0; // 0 = Champ #1, 1 = Champ #2
  const MAX_FIELDS = 2;

  // Données des deux champs
  const fields = [
    {
      id: 1,
      name: "Identifiant / Voucher",
      el: document.getElementById("inputUsername"),
      selector: "input#inputUsername",
      type: "text",
      positions: [],
      validated: false,
    },
    {
      id: 2,
      name: "Mot de passe",
      el: document.getElementById("inputPassword"),
      selector: 'input[type="password"]',
      type: "password",
      positions: [],
      validated: false,
    },
  ];

  let editingPosIndex = null;
  let selectedPopoverType = "fixed";

  // Obtenir le nombre de champs validés
  function getValidatedCount() {
    return fields.filter((f) => f.validated).length;
  }

  // Calcul dynamique de l'espace combinatoire & temps estimé
  function updateCombinatorics() {
    const currentPositions = fields[activeFieldIndex].positions;

    if (currentPositions.length === 0) {
      totalCombinationsText.textContent = "0";
      entropyValueText.textContent = "- - -";
      entropyBar.style.width = "0%";
      estimatedTimeText.textContent = "—";
      btnValidate.classList.remove("ready");
      return;
    }

    let total = 1;
    currentPositions.forEach((pos) => {
      let c = pos.count;
      if (chkNoDuplicates.checked && pos.type !== "fixed") {
        c = Math.max(1, c - 1);
      }
      total *= c;
    });

    totalCombinationsText.textContent = total.toLocaleString("fr-FR");

    // Calcul de l'entropie (bits)
    const entropy = Math.log2(total);
    entropyValueText.textContent = `~${entropy.toFixed(1)} bits`;
    const pct = Math.min(100, Math.round((entropy / 32) * 100));
    entropyBar.style.width = `${pct}%`;

    // Temps estimé à 500ms par tentative (2 tentatives / sec)
    const totalSeconds = total * 0.5;
    estimatedTimeText.textContent = formatDuration(totalSeconds);

    btnValidate.classList.add("ready");
  }

  function formatDuration(seconds) {
    if (seconds <= 0) return "—";
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) {
      const m = Math.floor(seconds / 60);
      const s = Math.round(seconds % 60);
      return `${m}m ${s > 0 ? s + "s" : ""}`.trim();
    }
    if (seconds < 86400) {
      const h = (seconds / 3600).toFixed(1);
      return `${h}h`;
    }
    const d = (seconds / 86400).toFixed(1);
    return `${d}j`;
  }

  // Rendu des cartes de position
  function renderPositions() {
    positionsEditor.innerHTML = "";
    const currentPositions = fields[activeFieldIndex].positions;

    if (currentPositions.length === 0) {
      charsEmptyState.style.display = "flex";
      positionsEditor.style.display = "none";
      updateCombinatorics();
      return;
    }

    charsEmptyState.style.display = "none";
    positionsEditor.style.display = "flex";

    currentPositions.forEach((pos, idx) => {
      const card = document.createElement("div");
      card.className = `pos-card pos-type-${pos.type}`;
      card.title = `Position #${idx + 1} - Cliquer pour modifier`;

      let typeTagText = "Fixe";
      if (pos.type === "lower") typeTagText = "a-z";
      if (pos.type === "upper") typeTagText = "A-Z";
      if (pos.type === "digit") typeTagText = "0-9";
      if (pos.type === "custom-digit") typeTagText = "2-9";
      if (pos.type === "alphanum") typeTagText = "a-z0-9";

      card.innerHTML = `
        <span class="pos-card-index">#${idx + 1}</span>
        <span class="pos-card-glyph">${pos.label}</span>
        <span class="pos-card-tag">${typeTagText}</span>
        <span class="pos-card-choices">${pos.count} choix</span>
      `;

      card.addEventListener("click", () => {
        openPopover(idx);
      });

      positionsEditor.appendChild(card);
    });

    updateCombinatorics();
  }

  // Boutons Quick-Add (Ajout en 1 clic direct)
  quickAddBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      let newPos = null;

      if (type === "fixed") {
        newPos = { type: "fixed", label: "4", val: "4", count: 1 };
      } else if (type === "lower") {
        newPos = { type: "lower", label: "a-z", val: "abcdefghijklmnopqrstuvwxyz", count: 26 };
      } else if (type === "upper") {
        newPos = { type: "upper", label: "A-Z", val: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", count: 26 };
      } else if (type === "digit") {
        newPos = { type: "digit", label: "0-9", val: "0123456789", count: 10 };
      } else if (type === "custom-digit") {
        newPos = { type: "custom-digit", label: "2-9", val: "23456789", count: 8 };
      } else if (type === "alphanum") {
        newPos = { type: "alphanum", label: "a-z0-9", val: "abcdefghijklmnopqrstuvwxyz0123456789", count: 36 };
      }

      if (newPos) {
        fields[activeFieldIndex].positions.push(newPos);
        renderPositions();
      }
    });
  });

  // Toggles de contraintes
  chkNoConsecutive.addEventListener("change", updateCombinatorics);
  chkNoDuplicates.addEventListener("change", updateCombinatorics);
  chkExcludeChars.addEventListener("change", updateCombinatorics);

  // Synchronisation Champ #1 -> Champ #2
  chkSyncSameValue.addEventListener("change", () => {
    if (activeFieldIndex === 1 && chkSyncSameValue.checked) {
      fields[1].positions = JSON.parse(JSON.stringify(fields[0].positions));
      renderPositions();
    }
  });

  // Gestion du Popover Contextuel
  function openPopover(index) {
    editingPosIndex = index;
    const pos = fields[activeFieldIndex].positions[index];
    selectedPopoverType = pos.type;

    popoverPosNum.textContent = `#${index + 1}`;
    popoverInputVal.value = pos.label;

    document.querySelectorAll(".pop-opt-btn").forEach((btn) => {
      btn.classList.toggle("active-opt", btn.dataset.type === pos.type);
    });

    popoverCustomRow.style.display = pos.type === "fixed" ? "flex" : "none";
    typePopoverModal.style.display = "flex";
  }

  document.querySelectorAll(".pop-opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPopoverType = btn.dataset.type;
      document.querySelectorAll(".pop-opt-btn").forEach((b) => b.classList.remove("active-opt"));
      btn.classList.add("active-opt");

      popoverCustomRow.style.display = selectedPopoverType === "fixed" ? "flex" : "none";
    });
  });

  btnSavePos.addEventListener("click", () => {
    if (editingPosIndex === null) return;
    const list = fields[activeFieldIndex].positions;

    if (selectedPopoverType === "fixed") {
      const customVal = popoverInputVal.value.trim() || "x";
      list[editingPosIndex] = { type: "fixed", label: customVal, val: customVal, count: 1 };
    } else if (selectedPopoverType === "lower") {
      list[editingPosIndex] = { type: "lower", label: "a-z", val: "abcdefghijklmnopqrstuvwxyz", count: 26 };
    } else if (selectedPopoverType === "upper") {
      list[editingPosIndex] = { type: "upper", label: "A-Z", val: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", count: 26 };
    } else if (selectedPopoverType === "digit") {
      list[editingPosIndex] = { type: "digit", label: "0-9", val: "0123456789", count: 10 };
    }

    typePopoverModal.style.display = "none";
    renderPositions();
  });

  btnDeletePos.addEventListener("click", () => {
    const list = fields[activeFieldIndex].positions;
    if (editingPosIndex !== null && list.length > 0) {
      list.splice(editingPosIndex, 1);
      typePopoverModal.style.display = "none";
      renderPositions();
    }
  });

  typePopoverModal.addEventListener("click", (e) => {
    if (e.target === typePopoverModal) {
      typePopoverModal.style.display = "none";
    }
  });

  // Mise à jour de l'affichage du champ actif
  function updateFieldView() {
    const field = fields[activeFieldIndex];

    activeBadgeText.textContent = `CHAMP #${activeFieldIndex + 1}`;
    sessionBadge.textContent = `${activeFieldIndex + 1} / 2`;

    btnPrevField.disabled = activeFieldIndex === 0;
    btnNextField.disabled = activeFieldIndex === 1;

    // Affichage de la cible
    targetElementCode.textContent = field.selector;
    targetTypePill.textContent = field.type.toUpperCase();

    // Mise en surbrillance sur le formulaire
    document.querySelectorAll(".form-control").forEach((el) => {
      el.classList.remove("active-target");
    });
    if (field.el) {
      field.el.classList.add("active-target");
    }

    // Option synchronisation affichée pour le 2e champ
    if (activeFieldIndex === 1) {
      syncOptionRow.style.display = "flex";
      syncOptionDivider.style.display = "block";
    } else {
      syncOptionRow.style.display = "none";
      syncOptionDivider.style.display = "none";
    }

    // Mise à jour des slots pré-structurés
    updateSlotsUI();

    // Rendu des positions pour ce champ
    renderPositions();
  }

  // Navigation flèches < et >
  btnPrevField.addEventListener("click", () => {
    if (activeFieldIndex > 0) {
      activeFieldIndex--;
      updateFieldView();
    }
  });

  btnNextField.addEventListener("click", () => {
    if (activeFieldIndex < MAX_FIELDS - 1) {
      activeFieldIndex++;
      updateFieldView();
    }
  });

  // Mise à jour visuelle des slots 0 / 2
  function updateSlotsUI() {
    const validatedCount = getValidatedCount();
    configuredCount.textContent = validatedCount;

    if (validatedCount > 0) {
      btnResetAll.style.display = "inline-block";
    } else {
      btnResetAll.style.display = "none";
    }

    // Slot 1 : Voucher
    const f1 = fields[0];
    slotVoucherSelector.textContent = f1.selector;
    if (f1.validated) {
      slotVoucher.className = "slot-card validated-slot";
      slotVoucherDot.textContent = "✔";
      slotVoucherTitle.textContent = "Identifiant / Voucher";
    } else if (activeFieldIndex === 0) {
      slotVoucher.className = "slot-card active-slot";
      slotVoucherDot.textContent = "◎";
      slotVoucherTitle.textContent = "Identifiant / Voucher";
    } else {
      slotVoucher.className = "slot-card";
      slotVoucherDot.textContent = "○";
    }

    // Slot 2 : Password
    const f2 = fields[1];
    slotPasswordSelector.textContent = f2.selector;
    if (f2.validated) {
      slotPassword.className = "slot-card validated-slot";
      slotPasswordDot.textContent = "✔";
      slotPasswordTitle.textContent = "Mot de passe";
    } else if (activeFieldIndex === 1) {
      slotPassword.className = "slot-card active-slot";
      slotPasswordDot.textContent = "◎";
      slotPasswordTitle.textContent = "Mot de passe";
    } else {
      slotPassword.className = "slot-card";
      slotPasswordDot.textContent = "○";
    }
  }

  // Clic sur les slots pour changer de champ actif
  slotVoucher.addEventListener("click", () => {
    activeFieldIndex = 0;
    updateFieldView();
  });

  slotPassword.addEventListener("click", () => {
    activeFieldIndex = 1;
    updateFieldView();
  });

  // Bouton "✔ Valider ce champ"
  btnValidate.addEventListener("click", () => {
    const field = fields[activeFieldIndex];
    if (field.positions.length === 0) return;

    field.validated = true;
    if (field.el) {
      field.el.classList.remove("active-target");
      field.el.classList.add("validated-target");
    }

    updateSlotsUI();

    // Passer au champ suivant s'il reste un champ non validé
    if (activeFieldIndex === 0 && !fields[1].validated) {
      activeFieldIndex = 1;
      updateFieldView();
      startPicking();
    } else {
      // 2 champs validés : verrouillage des nouvelles sélections
      lockElementSelectionOnly();
    }
  });

  // Verrouillage de l'ajout de nouveaux champs (le cadre vert reste visible)
  function lockElementSelectionOnly() {
    isPicking = true;
    webpageCanvas.style.cursor = "crosshair";

    btnTopPointer.classList.remove("inactive");
    topPointerLabel.textContent = "Actif (Échap)";

    btnValidate.classList.remove("ready");
    btnValidate.innerHTML = `<span class="btn-val-icon">✔</span> 2 champs validés`;
    btnValidate.disabled = true;

    sessionBadge.textContent = "2 / 2 (Complet)";
    updateSlotsUI();
  }

  // Activation / Désactivation du mode inspecteur
  btnTopPointer.addEventListener("click", () => {
    if (isPicking) {
      stopPicking(null);
    } else {
      startPicking();
    }
  });

  function startPicking() {
    isPicking = true;
    if (devtoolsErrorToast) devtoolsErrorToast.style.display = "none";

    btnTopPointer.classList.remove("inactive");
    topPointerLabel.textContent = "Actif (Échap)";
    webpageCanvas.style.cursor = "crosshair";
  }

  function stopPicking(newSelectedEl) {
    isPicking = false;
    webpageCanvas.style.cursor = "default";
    devtoolsHoverBox.style.display = "none";
    if (devtoolsErrorToast) devtoolsErrorToast.style.display = "none";

    btnTopPointer.classList.add("inactive");
    topPointerLabel.textContent = "Pointer";

    if (newSelectedEl) {
      handleElementSelected(newSelectedEl);
    }
  }

  function handleElementSelected(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : "";
    const cls = el.className ? `.${el.className.replace(/active-target|validated-target/g, "").trim().split(" ")[0]}` : "";
    const selector = `${tag}${id || cls}`;

    fields[activeFieldIndex].el = el;
    fields[activeFieldIndex].selector = selector;
    fields[activeFieldIndex].type = el.getAttribute("type") || "text";

    updateFieldView();
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPicking) {
      stopPicking(null);
    }
  });

  // Affichage d'un message d'erreur contextuel sur le cadre vert
  function showDevtoolsError(message) {
    if (!devtoolsErrorToast || !devtoolsErrorToastText) return;
    devtoolsErrorToastText.textContent = message;
    devtoolsErrorToast.style.display = "flex";

    devtoolsErrorToast.style.animation = "none";
    void devtoolsErrorToast.offsetWidth;
    devtoolsErrorToast.style.animation = "devtools-shake 0.35s cubic-bezier(0.36, 0.07, 0.19, 0.97) both";

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      if (devtoolsErrorToast) devtoolsErrorToast.style.display = "none";
    }, 2500);
  }

  // Survol : Cadre VERT actif pour tous les éléments du DOM
  webpageCanvas.addEventListener("mousemove", (e) => {
    if (!isPicking) return;

    devtoolsHoverBox.style.display = "none";
    const target = document.elementFromPoint(e.clientX, e.clientY);
    devtoolsHoverBox.style.display = "block";

    if (!target || !webpageCanvas.contains(target) || target === webpageCanvas) {
      devtoolsHoverBox.style.display = "none";
      return;
    }

    const canvasRect = webpageCanvas.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    devtoolsHoverBox.style.width = `${targetRect.width}px`;
    devtoolsHoverBox.style.height = `${targetRect.height}px`;
    devtoolsHoverBox.style.top = `${targetRect.top - canvasRect.top}px`;
    devtoolsHoverBox.style.left = `${targetRect.left - canvasRect.left}px`;
    devtoolsHoverBox.style.display = "block";

    const tag = target.tagName.toLowerCase();
    const idText = target.id ? `#${target.id}` : (target.className ? `.${target.className.replace(/active-target|validated-target/g, "").trim().split(" ")[0]}` : "");

    // LE CADRE RESTE VERT DANS TOUS LES CAS (Style Nuxt DevTools)
    hoverTagText.textContent = `<${tag}${idText}>`;
    devtoolsHoverBox.style.borderColor = "var(--nuxt-green)";
    devtoolsHoverBox.style.boxShadow = "0 0 16px var(--nuxt-green-glow)";
    devtoolsHoverBox.style.background = "rgba(0, 220, 130, 0.08)";

    if (getValidatedCount() >= MAX_FIELDS) {
      if (hoverLockBadge) hoverLockBadge.style.display = "inline-flex";
    } else {
      if (hoverLockBadge) hoverLockBadge.style.display = "none";
    }

    hoverSizeText.textContent = `${Math.round(targetRect.width)} × ${Math.round(targetRect.height)}`;
  });

  webpageCanvas.addEventListener("mouseleave", () => {
    if (isPicking) {
      devtoolsHoverBox.style.display = "none";
    }
  });

  // Clic sur un élément lors du pointage
  webpageCanvas.addEventListener("click", (e) => {
    if (!isPicking) return;

    devtoolsHoverBox.style.display = "none";
    const target = document.elementFromPoint(e.clientX, e.clientY);

    if (!target || !webpageCanvas.contains(target)) return;

    e.preventDefault();
    e.stopPropagation();

    // RÈGLE 1 : Si 2 champs sont déjà validés, sélection bloquée avec cadre vert visible
    if (getValidatedCount() >= MAX_FIELDS) {
      devtoolsHoverBox.style.display = "block";
      devtoolsHoverBox.style.borderColor = "var(--nuxt-green)";
      devtoolsHoverBox.style.boxShadow = "0 0 16px var(--nuxt-green-glow)";
      showDevtoolsError("Sélection bloquée : maximum 2 champs déjà configurés");
      return;
    }

    // RÈGLE 2 : Seuls les inputs sont acceptés
    if (target.tagName.toLowerCase() !== "input") {
      devtoolsHoverBox.style.display = "block";
      devtoolsHoverBox.style.borderColor = "var(--nuxt-green)";
      showDevtoolsError("Seul un champ <input> peut être sélectionné");
      return;
    }

    stopPicking(target);
  });

  // Tout réinitialiser
  btnResetAll.addEventListener("click", () => {
    document.querySelectorAll(".form-control").forEach((item) => {
      item.classList.remove("active-target", "validated-target");
      item.value = "";
    });

    fields[0].positions = [];
    fields[0].validated = false;
    fields[0].selector = "input#inputUsername";
    fields[0].el = document.getElementById("inputUsername");

    fields[1].positions = [];
    fields[1].validated = false;
    fields[1].selector = 'input[type="password"]';
    fields[1].el = document.getElementById("inputPassword");

    activeFieldIndex = 0;

    if (hoverLockBadge) hoverLockBadge.style.display = "none";
    if (devtoolsErrorToast) devtoolsErrorToast.style.display = "none";

    btnValidate.disabled = false;
    btnValidate.innerHTML = `<span class="btn-val-icon">✔</span> Valider ce champ`;

    updateFieldView();
    startPicking();
  });

  // Initialisation au démarrage
  updateFieldView();
  startPicking();
});
