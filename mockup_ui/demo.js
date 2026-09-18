document.addEventListener("DOMContentLoaded", () => {
  const webpageCanvas = document.getElementById("webpageCanvas");
  const devtoolsHoverBox = document.getElementById("devtoolsHoverBox");
  const hoverTagText = document.getElementById("hoverTagText");
  const hoverSizeText = document.getElementById("hoverSizeText");

  // Panneau
  const sessionBadge = document.getElementById("sessionBadge");
  const activeBadgeText = document.getElementById("activeBadgeText");
  const targetElementCode = document.getElementById("targetElementCode");
  const targetTypePill = document.getElementById("targetTypePill");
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
  const btnValidateAndPickNext = document.getElementById("btnValidateAndPickNext");

  // Champs validés
  const configuredList = document.getElementById("configuredList");
  const configuredCount = document.getElementById("configuredCount");
  const emptyConfiguredHint = document.getElementById("emptyConfiguredHint");
  const btnResetAll = document.getElementById("btnResetAll");

  let isPicking = false;
  let currentTargetEl = document.getElementById("inputUsername");
  let validatedFields = [];

  // Modèle de positions par défaut (Motif classique des tickets 4wXXD)
  const defaultPositions = [
    { type: "fixed", label: "4", val: "4", count: 1 },
    { type: "fixed", label: "w", val: "w", count: 1 },
    { type: "lower", label: "[a-z]", val: "abcdefghijklmnopqrstuvwxyz", count: 25 },
    { type: "lower", label: "[a-z]", val: "abcdefghijklmnopqrstuvwxyz", count: 24 },
    { type: "digit", label: "[2-9]", val: "23456789", count: 7 },
  ];
  let currentPositions = JSON.parse(JSON.stringify(defaultPositions));

  // Échantillons de démonstration conformes aux tickets réels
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

  // Rendu de l'éditeur visuel de positions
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

      // Clic sur une puce pour changer rapidement de type (Fixe -> Minuscule -> Chiffre)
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

  // Génération d'une valeur candidate conforme
  function generateCandidate() {
    patternPreviewCode.textContent = sampleCodes[sampleIndex % sampleCodes.length];
  }

  btnNextPreviewVal.addEventListener("click", () => {
    sampleIndex++;
    generateCandidate();
  });

  // Ajouter une position supplémentaire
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

  // Réinitialiser au motif par défaut
  btnResetPos.addEventListener("click", () => {
    currentPositions = JSON.parse(JSON.stringify(defaultPositions));
    renderPositions();
    generateCandidate();
  });

  // Mise à jour de l'élément cible affiché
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

    // Affiche l'option de liaison uniquement pour le mot de passe
    if (validatedFields.length > 0 && (type === "password" || tag === "input")) {
      syncOptionRow.style.display = "flex";
    } else {
      syncOptionRow.style.display = "none";
    }

    sessionBadge.textContent = `Champ #${validatedFields.length + 1}`;
  }

  // Test de saisie immédiat dans le champ
  btnTestInject.addEventListener("click", () => {
    if (!currentTargetEl) return;

    const val = patternPreviewCode.textContent.trim();
    currentTargetEl.value = val;

    // Effet flash vert
    currentTargetEl.classList.add("flash-inject");
    setTimeout(() => currentTargetEl.classList.remove("flash-inject"), 300);
  });

  // Validation du champ actuel et passage au suivant
  btnValidateAndPickNext.addEventListener("click", () => {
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
    startPickingNext();
  });

  // Mode sélection visuelle sur la page
  function startPickingNext() {
    isPicking = true;
    btnValidateAndPickNext.style.background = "#172033";
    btnValidateAndPickNext.style.color = "var(--nuxt-green)";
    btnValidateAndPickNext.innerHTML = `<span>⌖</span> Pointez le champ suivant sur la page (ou Échap)`;
    webpageCanvas.style.cursor = "crosshair";
  }

  function stopPicking(newSelectedEl) {
    isPicking = false;
    webpageCanvas.style.cursor = "default";
    devtoolsHoverBox.style.display = "none";

    btnValidateAndPickNext.style.background = "var(--nuxt-green)";
    btnValidateAndPickNext.style.color = "#022c22";

    if (newSelectedEl) {
      activeBadgeText.textContent = `Champ #${validatedFields.length + 1} en cours`;
      btnValidateAndPickNext.innerHTML = `<span>✔</span> Valider & Pointer le champ suivant`;
      updateTargetDisplay(newSelectedEl);
    } else {
      btnValidateAndPickNext.innerHTML = `<span>✔</span> Valider & Pointer le champ suivant`;
    }
  }

  btnRePick.addEventListener("click", () => {
    startPickingNext();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPicking) {
      stopPicking(null);
    }
  });

  // Survol des éléments (Nuxt DevTools style)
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

  // Rendu des champs validés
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

  // Tout réinitialiser
  btnResetAll.addEventListener("click", () => {
    document.querySelectorAll(".form-control, .btn-portal-submit").forEach((item) => {
      item.classList.remove("active-target", "validated-target");
      item.value = "";
    });
    validatedFields = [];
    renderValidatedList();
    updateTargetDisplay(document.getElementById("inputUsername"));
  });

  // Initialisation
  renderPositions();
  generateCandidate();
  updateTargetDisplay(currentTargetEl);
});
