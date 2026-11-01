<script setup lang="ts">
import {usePattern} from '@/composables/usePattern';

const {
    positions,
    targetSelector,
    addPosition,
    removePosition,
    maskPreview,
} = usePattern();

const editingIndex = ref<number|null>(null);

function startEditing(idx:number) {
  editingIndex.value = idx;
}

function stopEditing() {
  editingIndex.value = null
}
</script>

<template>
  <div class="pattern-builder">
    
        <!-- Barre de la cible sélectionnée -->
    <div class="target-row">
      <div class="target-info">
        <code :class="['target-value', { 'is-empty': !targetSelector }]">
          {{ targetSelector || 'Aucun champ sélectionné (cliquez sur Viseur)' }}
        </code>
      </div>
      <span v-if="targetSelector" class="target-badge">VERROUILLÉ</span>
    </div>

    <!-- 1. En-tête -->
    <div class="section-header">
      <span class="section-title">MOTIF DE BRUTE-FORCE</span>
      <span class="pos-count-badge">{{ positions.length }} pos.</span>
    </div>

    <!-- 2. Boîte centrale (Piste des cartes) -->
    <div class="pattern-track-container">
      <div class="position-cards-track">
        <div
            v-for="(pos, idx) in positions"
            :key="pos.id"
            :class="['pos-card', `pos-type-${pos.type}`]">
            <span class="pos-card-index">P{{idx + 1}}</span>

            <!-- 1. Mode saisie : petit input quand on clique sur un slot fixe -->
            <input
              v-if="pos.type === 'fixed' && editingIndex === idx"
              v-model="pos.label"
              class="pos-card-input"
              type="text"
              autofocus
              @blur="stopEditing"
              @keydown.enter="stopEditing"
            />

            <!-- 2. Mode affichage normal cliquable -->
            <span
              v-else
              class="pos-card-pill"
              :title="pos.type === 'fixed' ? 'Cliquer pour modifier la valeur' : ''"
              @click="pos.type === 'fixed' ? startEditing(idx) : null"
            >
              {{ pos.type === 'fixed' ? `'${pos.label}'` : pos.label }}
            </span>
            <button class="pos-card-remove" @click="positions.splice(idx, 1)">×</button>
        </div>
      </div>

      <div v-if="positions.length > 0" class="pattern-preview">
          <span class="pattern-preview-label">MASQUE</span>
          <span class="pattern-preview-separator">·</span>
          <code class="pattern-preview-text">{{ maskPreview }}</code>
      </div>
    </div>

    <!-- 3. Boutons d'ajout rapide -->
    <div class="quick-add-row">
      <button class="btn-quick-add qadd-fixed" @click="addPosition('fixed')">+ Fixe</button>
      <button class="btn-quick-add qadd-lower" @click="addPosition('lower')">+ a-z</button>
      <button class="btn-quick-add qadd-upper" @click="addPosition('upper')">+ A-Z</button>
      <button class="btn-quick-add qadd-digit" @click="addPosition('digit')">+ 0-9</button>
      <button class="btn-quick-add qadd-alphanum" @click="addPosition('alphanum')">+ a-z0-9</button>
    </div>
  </div>
</template>
<style scoped>
/* 1. Disposition globale du composant */
.pattern-builder {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 2. En-tête : Titre et badge */
.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: var(--text-dim);
}

.pos-count-badge {
  font-size: 10px;
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--cyan-accent);
  background: rgba(0, 199, 255, 0.1);
  padding: 1px 6px;
  border-radius: 4px;
}

/* 3. Boîte centrale (Piste des cartes) */
.pattern-track-container {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.position-cards-track {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* 4. Les cartes individuelles de caractères */
.pos-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #090e1a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  padding: 4px 6px 4px 8px;
}

.pos-card-index {
  font-size: 9px;
  font-weight: 700;
  color: #475569;
  font-family: var(--font-mono);
}

.pos-card-pill {
  padding: 3px 8px;
  border: 1.5px solid currentColor;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
}

.pos-card-remove {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(248, 113, 113, 0.3);
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.12);
  color: #f87171;
  font-size: 12px;
  cursor: pointer;
  padding: 0;
}

/* Couleurs par type de caractère */
.pos-type-fixed { border-color: rgba(148, 163, 184, 0.3); }
.pos-type-fixed .pos-card-pill { color: #cbd5e1; }

.pos-type-digit { border-color: rgba(192, 132, 252, 0.35); }
.pos-type-digit .pos-card-pill { color: #c084fc; }

.pos-type-lower { border-color: rgba(56, 189, 248, 0.35); }
.pos-type-lower .pos-card-pill { color: #22d3ee; }

.pos-type-upper { border-color: rgba(129, 140, 248, 0.35); }
.pos-type-upper .pos-card-pill { color: #60a5fa; }

.pos-type-alphanum { border-color: rgba(52, 211, 153, 0.35); }
.pos-type-alphanum .pos-card-pill { color: #34d399; }

/* 5. Le ruban de prévisualisation du masque */
.pattern-preview {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 6px;
  border-top: 1px dashed rgba(255, 255, 255, 0.08);
}

.pattern-preview-label {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: var(--text-dim);
}

.pattern-preview-separator {
  color: var(--text-dim);
}

.pattern-preview-text {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--cyan-accent);
}

/* 6. Les boutons du bas (Quick-Add) */
.quick-add-row {
  display: flex;
  gap: 5px;
}

.btn-quick-add {
  flex: 1;
  background: #0d1526;
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  padding: 6px 2px;
  border-radius: 999px;
  cursor: pointer;
  text-align: center;
}

.qadd-fixed { color: #94a3b8; border-color: rgba(148, 163, 184, 0.25); }
.qadd-lower { color: #38bdf8; border-color: rgba(56, 189, 248, 0.35); }
.qadd-upper { color: #818cf8; border-color: rgba(129, 140, 248, 0.35); }
.qadd-digit { color: #c084fc; border-color: rgba(192, 132, 252, 0.35); }
.qadd-alphanum { color: #34d399; border-color: rgba(52, 211, 153, 0.35); }

/* Barre de cible */
.target-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-card);
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 11px;
}

.target-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.target-label {
  font-weight: 700;
  color: var(--text-dim);
  font-size: 10px;
}

.target-value {
  font-family: var(--font-mono);
  color: #00dc82;
  font-weight: 700;
}

.target-value.is-empty {
  color: var(--text-muted);
  font-weight: 400;
  font-style: italic;
}

.target-badge {
  font-size: 9px;
  font-family: var(--font-mono);
  font-weight: 800;
  color: #00dc82;
  background: rgba(0, 220, 130, 0.1);
  border: 1px solid rgba(0, 220, 130, 0.3);
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.5px;
}

.pos-card-input {
  width: 50px;
  background: #1e293b;
  border: 1.5px solid var(--cyan-accent);
  border-radius: 999px;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  padding: 2px 6px;
  outline: none;
}
</style>