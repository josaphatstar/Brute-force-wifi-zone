<script setup lang="ts">
import { ref } from 'vue';

const isRunning = ref(false);

type ExecutionStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

const executionStatus = ref<ExecutionStatus>('idle');

function startExecution() {
  isRunning.value = true;
  executionStatus.value = 'running';
}
</script>

<template>
  <div class="execution-section">
    <span class="section-title">CONTRÔLE D'EXÉCUTION</span>

    <div class="execution-card">

      <!-- Statut -->
      <div class="status-row">
        <span class="status-text">
          {{ isRunning ? 'Exécution en cours' : 'Prêt à tester' }}
        </span>

        <span class="status-badge">
          <span class="status-dot"></span>
          <span> {{ executionStatus === 'running' ? 'EN COURS' : executionStatus === 'paused' ? 'EN PAUSE' : 'EN ATTENTE' }} </span>
        </span>
      </div>

      <!-- Progression -->
      <div class="progress-heading">
        <span>Progression</span>
        <span class="progress-percent">0%</span>
      </div>

      <div class="progress-track">
        <div class="progress-bar" style="width: 0%;"></div>
      </div>

      <!-- Boutons de contrôle -->
      <div class="actions-row">
        <button class="btn-run" type="button" @click="startExecution">
          Démarrer
        </button>
        
        <button class="btn-secondary" type="button" :disabled="!['running', 'paused'].includes(executionStatus)" @click="executionStatus = executionStatus === 'running' ? 'paused' : 'running'">
          {{ executionStatus === 'paused' ? 'Reprendre' : 'Pause' }}
        </button>

        <button class="btn-secondary" type="button" :disabled="!isRunning" @click="isRunning = false; executionStatus = 'idle'">  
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