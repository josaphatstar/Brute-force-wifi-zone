<script setup lang="ts">
import { usePattern } from '@/composables/usePattern';
import { ref } from 'vue';

const { currentField, firstCombination, previewCombinations } = usePattern();

const combinationIndex = ref(0);
const testValue = ref('');

async function testFill() {

  const [tab] = await browser.tabs.query({
    active: true,
    lastFocusedWindow: true,  
  });

  if (!tab?.id) return;

  await browser.tabs.sendMessage(tab.id, {
  action: 'TEST_FILL',
  selector: currentField.value.selector,
  value: previewCombinations.value[combinationIndex.value],
});

// Avancer uniquement après l'envoi réussi
if (previewCombinations.value.length > 0) {
  combinationIndex.value =
    (combinationIndex.value + 1) % previewCombinations.value.length;
}
  

}

</script>

<template>
  <div class="execution-section">
    <span class="section-title">CONTRÔLE D'EXÉCUTION</span>
    <input
      v-model="testValue"
      type="text"
      placeholder="Valeur à tester"
    />

    <p class="status-text">
      Valeur générée : {{ firstCombination }}
    </p>

    <button
      class="btn-run"
      type="button"
      @click="testFill"
    >
      Démarrer test
    </button>

    <div class="execution-card">
      <div class="status-row">
        <span class="status-text">Prêt à tester</span>
        <span class="status-badge">
          <span class="status-dot"></span>
          <span>EN ATTENTE</span>
        </span>
      </div>

      <div class="progress-heading">
        <span>Progression</span>
        <span class="progress-percent">0%</span>
      </div>
      <div class="progress-track">
        <div class="progress-bar" style="width: 0%;"></div>
      </div>

      <div class="actions-row">
        <button class="btn-run" type="button">
          Démarrer
        </button>
        <button class="btn-secondary" type="button" disabled>
          Pause
        </button>
        <button class="btn-secondary" type="button" disabled>
          Arrêter
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.execution-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: var(--text-dim);
}

.execution-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.status-row,
.progress-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.status-text {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 500;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: #090e1a;
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #475569;
}

.progress-heading {
  color: var(--text-dim);
  font-family: var(--font-mono);
  font-size: 10px;
}

.progress-percent {
  color: var(--text-muted);
  font-weight: 700;
}

.progress-track {
  height: 6px;
  background: #1e293b;
  border-radius: 999px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #0891b2, #22d3ee);
  border-radius: inherit;
  transition: width 0.2s ease;
}

.actions-row {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

.btn-run {
  flex: 2;
  min-height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(0, 199, 255, 0.4);
  border-radius: 6px;
  background: rgba(0, 199, 255, 0.12);
  color: var(--cyan-accent);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-run:hover:not(:disabled) {
  background: rgba(0, 199, 255, 0.2);
  border-color: var(--cyan-accent);
}

.btn-secondary {
  flex: 1;
  min-height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  background: #090e1a;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-secondary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>