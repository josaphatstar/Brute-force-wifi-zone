document.addEventListener("DOMContentLoaded", () => {
  let isPicking = false;
  let selectedElements = [];

  const btnTogglePicker = document.getElementById("btnTogglePicker");
  const pickerBtnText = document.getElementById("pickerBtnText");
  const btnClearAll = document.getElementById("btnClearAll");
  const elementsList = document.getElementById("elementsList");
  const emptyState = document.getElementById("emptyState");
  const counterText = document.getElementById("counterText");

  // Charger les éléments sauvegardés
  chrome.storage.local.get(["bf_selected_elements"], (result) => {
    if (result.bf_selected_elements && Array.isArray(result.bf_selected_elements)) {
      selectedElements = result.bf_selected_elements;
      renderElements();
    }
  });

  // Sauvegarder dans le storage local
  function saveElements() {
    chrome.storage.local.set({ bf_selected_elements: selectedElements });
  }

  // Récupérer l'onglet actif
  async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  // S'assure que le content script est bien injecté
  async function ensureContentScriptInjected(tabId) {
    try {
      await chrome.tabs.sendMessage(tabId, { action: "PING" });
    } catch (e) {
      // Injection manuelle si la page était déjà ouverte avant le chargement de l'extension
      await chrome.scripting.insertCSS({
        target: { tabId },
        files: ["content/picker.css"],
      });
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content/picker.js"],
      });
    }
  }

  // Mise à jour visuelle du bouton Picker
  function setPickerState(active) {
    isPicking = active;
    if (isPicking) {
      btnTogglePicker.classList.add("btn-active");
      pickerBtnText.textContent = "Arrêter la sélection (ou Échap)";
    } else {
      btnTogglePicker.classList.remove("btn-active");
      pickerBtnText.textContent = "Activer la sélection manuelle";
    }
  }

  // Bascule du mode sélection
  btnTogglePicker.addEventListener("click", async () => {
    const tab = await getActiveTab();
    if (!tab?.id) return;

    await ensureContentScriptInjected(tab.id);

    if (!isPicking) {
      chrome.tabs.sendMessage(tab.id, { action: "START_PICKER" }, () => {
        setPickerState(true);
      });
    } else {
      chrome.tabs.sendMessage(tab.id, { action: "STOP_PICKER" }, () => {
        setPickerState(false);
      });
    }
  });

  // Vider la liste
  btnClearAll.addEventListener("click", async () => {
    selectedElements = [];
    saveElements();
    renderElements();

    const tab = await getActiveTab();
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { action: "CLEAR_PINS" });
    }
  });

  // Écoute des messages venant du content script
  chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "ELEMENT_SELECTED") {
      const item = message.payload;
      // Éviter les doublons stricts de sélecteur
      const exists = selectedElements.some((el) => el.selector === item.selector);
      if (!exists) {
        selectedElements.push(item);
        saveElements();
        renderElements();
      }
    } else if (message.action === "PICKER_CANCELLED") {
      setPickerState(false);
    }
  });

  // Rendu des éléments dans le panneau latéral
  function renderElements() {
    counterText.textContent = `${selectedElements.length} élément${selectedElements.length > 1 ? "s" : ""} détecté${selectedElements.length > 1 ? "s" : ""}`;

    if (selectedElements.length === 0) {
      emptyState.style.display = "block";
      elementsList.innerHTML = "";
      return;
    }

    emptyState.style.display = "none";
    elementsList.innerHTML = "";

    selectedElements.forEach((el, index) => {
      const card = document.createElement("div");
      card.className = "element-card";

      const idVal = el.id ? `#${escapeHTML(el.id)}` : '<span class="empty">aucun</span>';
      const nameVal = el.name ? escapeHTML(el.name) : '<span class="empty">aucun</span>';
      const classVal = el.classList?.length > 0 ? `.${escapeHTML(el.classList.join(" ."))}` : '<span class="empty">aucune</span>';
      const phVal = el.placeholder ? `"${escapeHTML(el.placeholder)}"` : '<span class="empty">aucun</span>';
      const typeBadge = el.type ? `<span class="card-type">${escapeHTML(el.type)}</span>` : "";

      card.innerHTML = `
        <div class="card-header">
          <div class="card-title">
            <span class="card-tag">&lt;${escapeHTML(el.tagName)}&gt;</span>
            <span class="card-pin">#${index + 1}</span>
            ${typeBadge}
          </div>
          <button class="btn-remove" title="Supprimer cet élément" data-index="${index}">✖</button>
        </div>

        <div class="prop-grid">
          <div class="prop-item">
            <span class="prop-label">ID</span>
            <span class="prop-val ${el.id ? "highlight-id" : ""}">${idVal}</span>
          </div>
          <div class="prop-item">
            <span class="prop-label">Name</span>
            <span class="prop-val">${nameVal}</span>
          </div>
          <div class="prop-item">
            <span class="prop-label">Classes</span>
            <span class="prop-val ${el.classList?.length ? "highlight-class" : ""}">${classVal}</span>
          </div>
          <div class="prop-item">
            <span class="prop-label">Placeholder</span>
            <span class="prop-val">${phVal}</span>
          </div>
        </div>

        <div class="selector-box">
          <span class="selector-text" title="${escapeHTML(el.selector)}">${escapeHTML(el.selector)}</span>
          <button class="btn-copy" data-selector="${escapeHTML(el.selector)}">Copier</button>
        </div>
      `;

      // Bouton supprimer
      card.querySelector(".btn-remove").addEventListener("click", (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        selectedElements.splice(idx, 1);
        saveElements();
        renderElements();
      });

      // Bouton copier
      const btnCopy = card.querySelector(".btn-copy");
      btnCopy.addEventListener("click", (e) => {
        const selector = e.target.dataset.selector;
        navigator.clipboard.writeText(selector).then(() => {
          btnCopy.textContent = "Copié !";
          btnCopy.style.background = "#10b981";
          btnCopy.style.color = "#022c22";
          setTimeout(() => {
            btnCopy.textContent = "Copier";
            btnCopy.style.background = "";
            btnCopy.style.color = "";
          }, 1500);
        });
      });

      elementsList.appendChild(card);
    });
  }

  function escapeHTML(str) {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
