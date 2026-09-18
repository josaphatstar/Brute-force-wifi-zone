document.addEventListener("DOMContentLoaded", () => {
  const webpageCanvas = document.getElementById("webpageCanvas");
  const devtoolsHoverBox = document.getElementById("devtoolsHoverBox");
  const hoverTagText = document.getElementById("hoverTagText");
  const hoverSizeText = document.getElementById("hoverSizeText");

  // Panneau & Boutons de pointage
  const sessionBadge = document.getElementById("sessionBadge");
  const activeBadgeText = document.getElementById("activeBadgeText");
  const targetElementCode = document.getElementById("targetElementCode");
  const targetTypePill = document.getElementById("targetTypePill");
  const btnTopPointer = document.getElementById("btnTopPointer");
  const topPointerLabel = document.getElementById("topPointerLabel");
  const btnRePick = document.getElementById("btnRePick");

  // Constructeur de positions
  const positionsEditor = document.getElementById("positionsEditor");
  const btnAddPos = document.getElementById("btnAddPos");
  const btnResetPos = document.getElementById("btnResetPos");
  const entropyTag = document.getElementById("entropyTag");
  const patternPreviewCode = document.getElementById("patternPreviewCode");
  const totalCombinationsText = document.getElementById("totalCombinationsText");
  const btnNextPreviewVal = document.getElementById("btnNextPreviewVal");

  // Options & Actions
  const syncOptionRow = document.getElementById("syncOptionRow");
  const chkSyncSameValue = document.getElementById("chkSyncSameValue");
  const btnTestInject = document.getElementById("btnTestInject");
  const btnValidate = document.getElementById("btnValidate");
  const btnAddSecondField = document.getElementById("btnAddSecondField");

  // Champs validés
  const configuredList = document.getElementById("configuredList");
  const configuredCount = document.getElementById("configuredCount");
  const emptyConfiguredHint = document.getElementById("emptyConfiguredHint");
  const btnResetAll = document.getElementById("btnResetAll");

  let isPicking = false;
  let currentTargetEl = document.getElementById("inputUsername");
  let validatedFields = [];
  const MAX_FIELDS = 2;

  // Modèle de positions par défaut (Motif classique 4wXXD)
  const defaultPositions = [
    { type: "fixed", label: "4", val: "4", count: 1 },
    { type: "fixed", label: "w", val: "w", count: 1 },
    { type: "lower", label: "[a-z]", val: "abcdefghijklmnopqrstuvwxyz", count: 25 },
    { type: "lower", label: "[a-z]", val: "abcdefghijklmnopqrstuvwxyz", count: 24 },
    { type: "digit", label: "[2-9]", val: "23456789", count: 7 },
  ];
  let currentPositions = JSON.parse(JSON.stringify(defaultPositions));

  // Échantillons de démonstration
  const sampleCodes = ["4wab2", "4wfc2", "4wgm8", "4wzr6", "4wpt7", "4wkd3", "4wgd7"];
  let sampleIndex = 0;

  // Calcul du volume et de l'entropie
  function updateCombinatorics() {
    let total = 1;
    currentPositions.forEach((pos) => {
      total *= pos.count;
    });

    const entropy = Math.round(Math.log2(total) * 10) / 10;
    entropyTag.textContent = `${entropy} bits`;
    totalCombinationsText.textContent = total.toLocaleString("fr-FR");
  }

  // Rendu de l'éditeur de positions
  function renderPositions() {
    positionsEditor.innerHTML = "";
    currentPositions.forEach((pos, idx) => {
      const slot = document.createElement("div");
      slot.className = "pos-slot";

      const typeClass = pos.type === "fixed" ? "pos-fixed" : (pos.type === "lower" ? "pos-lower" : "pos-digit");

      slot.innerHTML = `
        <span class="pos-num">#${idx + 1}</span>
        <button class="pos-chip ${typeClass}" title="Cliquer pour modifier">${pos.label}</button>
      `;

      slot.querySelector(".pos-chip").addEventListener("click", () => {
        if (pos.type === "fixed") {
          pos.type = "lower";
          pos.label = "[a-z]";
          pos.count = 26;
        } else if (pos.type === "lower") {
          pos.type = "digit";
          pos.label = "[0-9]";
          pos.count = 10;
        } else {
          pos.type = "fixed";
          pos.label = "x";
          pos.count = 1;
        }
        renderPositions();
        updateCombinatorics();
        generateCandidate();
      });

      positionsEditor.appendChild(slot);
    });

    updateCombinatorics();
  }

  function generateCandidate() {
    patternPreviewCode.textContent = sampleCodes[sampleIndex % sampleCodes.length];
  }

  btnNextPreviewVal.addEventListener("click", () => {
    sampleIndex++;
    generateCandidate();
  });

  btnAddPos.addEventListener("click", () => {
    currentPositions.push({
      type: "digit",
      label: "[0-9]",
      val: "0123456789",
      count: 10,
    });
    renderPositions();
    generateCandidate();
  });

  btnResetPos.addEventListener("click", () => {
    currentPositions = JSON.parse(JSON.stringify(defaultPositions));
    renderPositions();
    generateCandidate();
  });

  // Mise à jour de l'affichage de la cible en cours
  function updateTargetDisplay(el) {
    currentTargetEl = el;

    document.querySelectorAll(".form-control, .btn-portal-submit").forEach((item) => {
      item.classList.remove("active-target");
    });
    if (el) {
      el.classList.add("active-target");
    }

    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : "";
    const cls = el.className ? `.${el.className.replace(/active-target|validated-target|flash-inject/g, "").trim().split(" ")[0]}` : "";
    const identifier = id || cls || "";
    const type = el.getAttribute("type") || (tag === "input" ? "text" : tag);

    targetElementCode.textContent = `<${tag}${identifier}>`;
    targetTypePill.textContent = type;

    // Si on est sur le 2e champ, afficher l'option de liaison
    if (validatedFields.length === 1) {
      syncOptionRow.style.display = "flex";
    } else {
      syncOptionRow.style.display = "none";
    }

    sessionBadge.textContent = `${validatedFields.length + 1} / ${MAX_FIELDS} max`;
    activeBadgeText.textContent = `Champ #${validatedFields.length + 1} en cours`;
  }

  // Saisie dans le champ actif
  btnTestInject.addEventListener("click", () => {
    if (!currentTargetEl) return;

    const val = patternPreviewCode.textContent.trim();
    currentTargetEl.value = val;

    // Effet flash vert
    currentTargetEl.classList.add("flash-inject");
    setTimeout(() => currentTargetEl.classList.remove("flash-inject"), 300);

    // Si liaison automatique cochée et champ 2 existant
    if (validatedFields.length === 0 && chkSyncSameValue.checked) {
      const passEl = document.getElementById("inputPassword");
      if (passEl && passEl.classList.contains("validated-target")) {
        passEl.value = val;
      }
    }
  });

  // Bouton "✔ Valider"
  btnValidate.addEventListener("click", () => {
    if (!currentTargetEl) return;

    const selectorText = targetElementCode.textContent;
    const patternSummary = currentPositions.map((p) => p.label).join("");

    currentTargetEl.classList.remove("active-target");
    currentTargetEl.classList.add("validated-target");

    validatedFields.push({
      el: currentTargetEl,
      selector: selectorText,
      pattern: patternSummary,
    });

    renderValidatedList();

    // Gestion 1 à 2 champs max
    if (validatedFields.length < MAX_FIELDS) {
      // 1er champ validé : on affiche le bouton pour ajouter le 2e champ optionnel
      btnAddSecondField.style.display = "flex";
      // On déclenche automatiquement le mode pointer pour le 2e champ
      startPicking();
    } else {
      // 2 champs validés : terminé
      btnAddSecondField.style.display = "none";
      btnValidate.disabled = true;
      btnValidate.style.opacity = "0.5";
      btnValidate.innerHTML = `<span>✔</span> 2 champs validés (Complet)`;
      sessionBadge.textContent = "2 / 2 (Complet)";
      activeBadgeText.textContent = "Tous les champs configurés";
    }
  });

  // Déclencheurs du mode Pointer
  btnTopPointer.addEventListener("click", () => {
    if (isPicking) {
      stopPicking(null);
    } else {
      startPicking();
    }
  });

  btnRePick.addEventListener("click", () => {
    startPicking();
  });

  btnAddSecondField.addEventListener("click", () => {
    startPicking();
  });

  // Activation du mode Pointer (Style Nuxt DevTools)
  function startPicking() {
    isPicking = true;

    // Mise à jour visuelle des boutons
    btnTopPointer.classList.add("active");
    topPointerLabel.textContent = "Actif (Échap)";
    btnRePick.textContent = "Survolez la page...";
    btnRePick.style.color = "var(--nuxt-green)";
    btnRePick.style.borderColor = "var(--nuxt-green)";

    webpageCanvas.style.cursor = "crosshair";
  }

  // Désactivation du mode Pointer
  function stopPicking(newSelectedEl) {
    isPicking = false;
    webpageCanvas.style.cursor = "default";
    devtoolsHoverBox.style.display = "none";

    btnTopPointer.classList.remove("active");
    topPointerLabel.textContent = "Pointer";
    btnRePick.textContent = "⌖ Pointer";
    btnRePick.style.color = "";
    btnRePick.style.borderColor = "";

    if (newSelectedEl) {
      btnValidate.disabled = false;
      btnValidate.style.opacity = "1";
      btnValidate.innerHTML = `<span>✔</span> Valider`;

      if (validatedFields.length === 1) {
        btnAddSecondField.style.display = "none";
      }

      updateTargetDisplay(newSelectedEl);
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPicking) {
      stopPicking(null);
    }
  });

  // Survol des éléments : Cadre vert Nuxt DevTools avec tag et dimensions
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
    const idText = target.id ? `#${target.id}` : (target.className ? `.${target.className.replace(/active-target|validated-target|flash-inject/g, "").trim().split(" ")[0]}` : "");
    hoverTagText.textContent = `<${tag}${idText}>`;
    hoverSizeText.textContent = `${Math.round(targetRect.width)} × ${Math.round(targetRect.height)}`;
  });

  webpageCanvas.addEventListener("mouseleave", () => {
    if (isPicking) {
      devtoolsHoverBox.style.display = "none";
    }
  });

  // Clic pour sélectionner l'élément
  webpageCanvas.addEventListener("click", (e) => {
    if (!isPicking) return;

    e.preventDefault();
    e.stopPropagation();

    devtoolsHoverBox.style.display = "none";
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (!target || !webpageCanvas.contains(target)) return;

    stopPicking(target);
  });

  // Rendu de la liste des champs validés
  function renderValidatedList() {
    configuredCount.textContent = validatedFields.length;
    if (validatedFields.length > 0) {
      emptyConfiguredHint.style.display = "none";
      btnResetAll.style.display = "inline-block";
    } else {
      emptyConfiguredHint.style.display = "block";
      btnResetAll.style.display = "none";
    }

    configuredList.innerHTML = "";
    validatedFields.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "configured-card";
      card.innerHTML = `
        <div>
          <span class="conf-check">✔</span>
          <span class="conf-tag">#${idx + 1} ${item.selector}</span>
        </div>
        <code class="conf-pattern">${item.pattern}</code>
      `;
      configuredList.appendChild(card);
    });
  }

  // Réinitialisation complète
  btnResetAll.addEventListener("click", () => {
    document.querySelectorAll(".form-control, .btn-portal-submit").forEach((item) => {
      item.classList.remove("active-target", "validated-target");
      item.value = "";
    });
    validatedFields = [];
    renderValidatedList();

    btnAddSecondField.style.display = "none";
    btnValidate.disabled = false;
    btnValidate.style.opacity = "1";
    btnValidate.innerHTML = `<span>✔</span> Valider`;

    updateTargetDisplay(document.getElementById("inputUsername"));
  });

  // Initialisation
  renderPositions();
  generateCandidate();
  updateTargetDisplay(currentTargetEl);
});
