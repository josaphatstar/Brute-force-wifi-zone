  <script setup lang="ts">
  import { ref, computed } from 'vue';
  import { usePattern } from '@/composables/usePattern';

  type ExecutionStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

  const { fields } = usePattern();
  const executionId = ref(0);
  const executionStatus = ref<ExecutionStatus>('idle');
  const isRunning = computed(() => executionStatus.value === 'running');


  async function startExecution() {
    const currentExecutionId = ++executionId.value;
    const targetFields = fields.value.filter(f => f.selector !== '');

    if (targetFields.length === 0) return;

    const [tab] = await browser.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });

    if (!tab?.id) return;

    executionStatus.value = 'running';

    try {
      for (const field of targetFields) {
        const value = field.positions
          .map(pos => pos.type === 'fixed' ? pos.val : pos.val[0] ?? '')
          .join('');

        const response = await browser.tabs.sendMessage(tab.id, {
          action: 'FILL_FIELD',
          selector: field.selector,
          value,
        });

        if (currentExecutionId !== executionId.value || (executionStatus.value as ExecutionStatus) === 'idle') return;

        if (!response?.success) {
          executionStatus.value = 'error';
          return;
        }
      }

      const submitResponse = await browser.tabs.sendMessage(tab.id, {
        action: 'SUBMIT_LOCAL_FORM',
        selector: targetFields[0]!.selector,
      });

      executionStatus.value = submitResponse?.success
        ? 'completed'
        : 'error';
    } catch (error) {
      console.error('Erreur pendant l’exécution :', error);
      executionStatus.value = 'error';
    }
  }
  </script>

  <template>
    <div class="execution-section">
      <span class="section-title">CONTRÔLE D'EXÉCUTION</span>

      <div class="execution-card">

        <!-- Statut -->
        <div class="status-row">
          <span class="status-text">
            {{
              {
                idle: 'Prêt à tester',
                running: 'Exécution en cours',
                paused: 'Exécution en pause',
                completed: 'Opération terminée',
                error: 'Une erreur est survenue'
              }[executionStatus]
            }}
          </span>

          <span class="status-badge">
            <span class="status-dot"></span>
            <span>
              {{
                {
                  idle: 'EN ATTENTE',
                  running: 'EN COURS',
                  paused: 'EN PAUSE',
                  completed: 'TERMINÉ',
                  error: 'ERREUR'
                }[executionStatus]
              }}
            </span>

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
          <button class="btn-run" type="button" @click="startExecution" :disabled="executionStatus === 'running' || executionStatus === 'paused'">
            Démarrer
          </button>
          
          <button class="btn-secondary" type="button" :disabled="!['running', 'paused'].includes(executionStatus)" @click="executionStatus = executionStatus === 'running' ? 'paused' : 'running'">
            {{ executionStatus === 'paused' ? 'Reprendre' : 'Pause' }}
          </button>

          <button class="btn-secondary" type="button" :disabled="executionStatus === 'idle'" @click="executionId ++; executionStatus = 'idle'">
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