<script setup lang="ts">
import { ref } from 'vue';
import { usePattern } from '@/composables/usePattern';

const {
  fields,
  activeFieldIndex,
  currentField,
  positions,
  hasTarget,
  maskPreview,
  addPosition,
  removePosition,
  goToField,
  MAX_FIELDS,
} = usePattern();

const editingIndex = ref<number|null>(null);

function startEditing(idx: number) {
  editingIndex.value = idx;
}

function stopEditing(pos?: any) {
  if (pos) {
    if (!pos.label.trim()) {
      pos.label = '?';
    }
    pos.val = pos.label;
  }
  editingIndex.value = null;
}
</script>

<template>
  <div class="pattern-builder">
    
    <!-- Navigation entre les champs (Onglets segmentés modernes) -->
    <div class="fields-segmented-tabs">
      <button
        v-for="(f, i) in fields"
        :key="f.id"
        :class="['tab-item', { 'is-active': activeFieldIndex === i }]"
        type="button"
        @click="goToField(i)"
      >
        <span class="tab-indicator" :class="{ 'has-target': f.selector !== '' }">
          {{ f.selector !== '' ? '●' : '○' }}
        </span>
        <span class="tab-label">{{ f.name }}</span>
        <span v-if="f.selector" class="tab-badge-tag">{{ f.positions.length }} pos</span>
      </button>
    </div>

    <!-- Barre de la cible sélectionnée -->
    <div class="target-row">
      <div class="target-info">
        <code :class="['target-value', { 'is-empty': !hasTarget }]">
          {{ currentField.selector || 'Aucun champ sélectionné (cliquez sur Viseur)' }}
        </code>
      </div>
      <span v-if="hasTarget" class="target-lock-badge" title="Champ verrouillé">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
      </span>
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
          :class="['pos-card', `pos-type-${pos.type}`]"
        >
          <span class="pos-card-index">P{{ idx + 1 }}</span>

          <!-- Mode saisie inline pour chaîne de caractères fixe -->
          <input
            v-if="pos.type === 'fixed' && editingIndex === idx"
            v-model="pos.label"
            class="pos-card-input"
            type="text"
            :size="Math.max(pos.label?.length || 1, 2)"
            placeholder="chaîne..."
            autofocus
            @blur="stopEditing(pos)"
            @keydown.enter="stopEditing(pos)"
          />

          <!-- Mode affichage normal cliquable -->
          <span
            v-else
            class="pos-card-pill"
            :title="pos.type === 'fixed' ? 'Cliquer pour modifier la valeur' : ''"
            @click="pos.type === 'fixed' ? startEditing(idx) : null"
          >
            {{ pos.type === 'fixed' ? `'${pos.label}'` : pos.label }}
          </span>
          <button class="pos-card-remove" title="Supprimer" @click="removePosition(idx)">×</button>
        </div>
      </div>

      <div v-if="positions.length > 0" class="pattern-preview">
        <span class="pattern-preview-label">MASQUE</span>
        <span class="pattern-preview-separator">·</span>
        <code class="pattern-preview-text">{{ maskPreview }}</code>
      </div>
    </div>

    <!-- 3. Boutons d'ajout rapide (Palette unifiée sobre & pro) -->
    <div class="quick-add-row">
      <button class="btn-quick-add" :disabled="!hasTarget" @click="addPosition('fixed')">+ Fixe</button>
      <button class="btn-quick-add" :disabled="!hasTarget" @click="addPosition('lower')">+ a-z</button>
      <button class="btn-quick-add" :disabled="!hasTarget" @click="addPosition('upper')">+ A-Z</button>
      <button class="btn-quick-add" :disabled="!hasTarget" @click="addPosition('digit')">+ 0-9</button>
      <button class="btn-quick-add" :disabled="!hasTarget" @click="addPosition('alphanum')">+ a-z0-9</button>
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

/* Onglets segmentés modernes (Navigation des champs) */
.fields-segmented-tabs {
  display: flex;
  background: #090e1a;
  padding: 3px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  gap: 4px;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-dim);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tab-item:hover {
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.03);
}

.tab-item.is-active {
  background: #131929;
  color: #fff;
  border-color: rgba(0, 199, 255, 0.25);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

.tab-indicator {
  font-size: 8px;
  color: var(--text-dim);
}

.tab-indicator.has-target {
  color: #00dc82; /* Vert : cible déjà configurée */
}

.tab-item.is-active .tab-indicator {
  color: var(--cyan-accent); /* Cyan : champ actif en cours d'édition */
}

.tab-badge-tag {
  font-size: 9px;
  font-family: var(--font-mono);
  background: rgba(255, 255, 255, 0.06);
  padding: 1px 5px;
  border-radius: 3px;
  color: var(--text-muted);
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

/* 4. Les cartes individuelles de caractères - Style sobre et unifié */
.pos-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #090e1a;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 6px;
  padding: 4px 6px 4px 8px;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.pos-card:hover {
  border-color: rgba(255, 255, 255, 0.18);
  background: #0d1526;
}

.pos-card-index {
  font-size: 9px;
  font-weight: 700;
  color: #475569;
  font-family: var(--font-mono);
}

.pos-card-pill {
  padding: 2px 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.03);
  color: #cbd5e1;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pos-card-pill:hover {
  border-color: rgba(0, 199, 255, 0.4);
  color: #fff;
  background: rgba(0, 199, 255, 0.08);
}

/* Accent subtil sur le caractère fixe personnalisé */
.pos-type-fixed .pos-card-pill {
  border-color: rgba(0, 199, 255, 0.3);
  color: var(--cyan-accent);
  background: rgba(0, 199, 255, 0.05);
}

.pos-card-remove {
  width: 15px;
  height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(248, 113, 113, 0.25);
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.08);
  color: #f87171;
  font-size: 11px;
  cursor: pointer;
  padding: 0;
  transition: all 0.15s ease;
}

.pos-card-remove:hover {
  background: rgba(239, 68, 68, 0.25);
  border-color: #f87171;
}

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

/* 6. Les boutons du bas (Quick-Add) - Palette unifiée, moderne & sobre */
.quick-add-row {
  display: flex;
  gap: 5px;
}

.btn-quick-add {
  flex: 1;
  background: #090e1a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  padding: 7px 2px;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s ease;
}

.btn-quick-add:hover:not(:disabled) {
  border-color: rgba(0, 199, 255, 0.35);
  background: rgba(0, 199, 255, 0.06);
  color: #fff;
  transform: translateY(-1px);
}

.btn-quick-add:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  pointer-events: none;
}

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

.target-lock-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  color: #00dc82;
  background: rgba(0, 220, 130, 0.1);
  border: 1px solid rgba(0, 220, 130, 0.3);
  border-radius: 5px;
}

.pos-card-input {
  min-width: 32px;
  max-width: 160px;
  background: #1e293b;
  border: 1.5px solid var(--cyan-accent);
  border-radius: 4px;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  padding: 2px 6px;
  outline: none;
  box-sizing: content-box;
}
</style>
