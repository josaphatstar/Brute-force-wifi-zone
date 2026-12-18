<script setup lang="ts">
import { usePattern } from '@/composables/usePattern';

const {
  totalCombinations,
  estimatedTime,
  firstCombination,
  previewCombinations,
} = usePattern();
</script>

<template>
  <div class="analysis-section">
    <span class="section-title">ANALYSE COMBINATOIRE</span>
    <div class="metrics-grid">
      <div class="metric-tile">
        <span class="metric-label">Combinaisons valides</span>
        <span class="metric-val">{{ totalCombinations.toLocaleString('fr-FR') }}</span>
      </div>

      <div class="metric-tile">
        <span class="metric-label">Temps estimé (500ms)</span>
        <span class="metric-val">{{ estimatedTime }}</span>
      </div>
    </div>


    <div class="metric-tile">
      <span class="metric-label">Première combinaison</span>
      <span class="metric-val">{{ firstCombination }}</span>
    </div>

    <div class="metric-tile">
      <span class="metric-label">Aperçu des combinaisons</span>

      <span
        v-for="(combination, index) in previewCombinations"
        :key="index"
        class="metric-val"
      >
        {{ combination }}
      </span>
    </div>
    
  </div>
</template>

<style scoped>
.analysis-section {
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

.analysis-card {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.entropy-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.entropy-label {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 600;
}

.entropy-value {
  font-size: 11px;
  font-family: var(--font-mono);
  color: var(--cyan-accent);
  font-weight: 600;
  letter-spacing: 0.02em;
}

.entropy-track {
  height: 3px;
  background: #1e293b;
  border-radius: 999px;
  overflow: hidden;
}

.entropy-bar {
  height: 100%;
  background: var(--cyan-accent);
  border-radius: inherit;
  transition: width 0.3s ease;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 2px;
}

.metric-tile {
  background: #090e1a;
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-label {
  font-size: 10px;
  color: var(--text-dim);
  font-weight: 500;
}

.metric-val {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 800;
  color: #fff;
}
</style>