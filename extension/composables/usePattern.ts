import { ref, computed } from 'vue';

// 1. Le moule d'un caractère (exporté pour être utilisable partout)
export interface PositionSlot {
  id: string;
  type: 'fixed' | 'lower' | 'upper' | 'digit' | 'alphanum';
  label: string;
  val: string;
  count: number;
}

export interface Field {
  id: number;
  name: string;        // Nom intelligent (ex: "username", "password", ou "Cible #1")
  selector: string;
  inputType: string;
  positions: PositionSlot[];
  validated: boolean;
}

const fields = ref<Field[]>([
  { id: 1, name: 'CIBLE 1', selector: '', inputType: '', positions: [], validated: false },
  { id: 2, name: 'CIBLE 2', selector: '', inputType: '', positions: [], validated: false },
]);

const MAX_FIELDS = 2;

const activeFieldIndex = ref(0);
const currentField = computed(() => fields.value[activeFieldIndex.value]);
const positions = computed(() => currentField.value.positions);
const hasTarget = computed(() => currentField.value.selector !== '');

// Navigation entre les champs
function goToField(index: number) {
  if (index >= 0 && index < MAX_FIELDS) {
    activeFieldIndex.value = index;
  }
}

// Crée un slot complet selon le type
function createPosition(type: PositionSlot['type']): PositionSlot {
  const map: Record<PositionSlot['type'], Omit<PositionSlot, 'id'>> = {
    fixed:    { type: 'fixed',    label: '?',      val: '?',                                     count: 1  },
    lower:    { type: 'lower',    label: 'a-z',    val: 'abcdefghijklmnopqrstuvwxyz',            count: 26 },
    upper:    { type: 'upper',    label: 'A-Z',    val: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',            count: 26 },
    digit:    { type: 'digit',    label: '0-9',    val: '0123456789',                             count: 10 },
    alphanum: { type: 'alphanum', label: 'a-z0-9', val: 'abcdefghijklmnopqrstuvwxyz0123456789',  count: 36 },
  };
  return { id: String(Date.now()), ...map[type] };
}

// Ajoute une position au champ actif
function addPosition(type: PositionSlot['type']) {
  fields.value[activeFieldIndex.value].positions.push(createPosition(type));
}

// 4. Fonction pour supprimer une position
function removePosition(index: number) {
  fields.value[activeFieldIndex.value].positions.splice(index, 1);
}

// 5. Calcul du masque (ex: "[0-9] [0-9] [0-9]")
const maskPreview = computed(() => {
  return positions.value
    .map(p => p.type === 'fixed' ? `'${p.label}'` : `[${p.label}]`)
    .join(' ');
});

const totalCombinations = computed(() => {
  if (positions.value.length === 0) return 0;
  return positions.value.reduce((total, p) => total * p.count, 1);
});

// Calcul/Estimation du temps d'execution
const estimatedTime = computed(() => {
  const total = totalCombinations.value;
  if (total === 0) return '—';

  const totalSeconds = total * 0.5; // 500ms = 0.5s

  if (totalSeconds < 60) {
    return `${Math.round(totalSeconds)}s`;
  }
  
  const minutes = Math.floor(totalSeconds / 60);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
});

// Réception des événements de sélection
browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'INPUT_SELECTED') {
    const field = fields.value[activeFieldIndex.value];
    field.selector  = message.selector;
    field.inputType = message.inputType ?? '';

    // Déduction automatique et intelligente du libellé :
    // 1. Attribut name (ex: "username", "voucher", "ticket")
    // 2. Attribut id (ex: "inputPassword" -> "password" ou "#id")
    // 3. Type si spécifique (ex: "password")
    // 4. Fallback sur le sélecteur
    let smartName = message.name;
    if (!smartName && message.id) {
      smartName = `#${message.id}`;
    }
    if (!smartName && message.inputType === 'password') {
      smartName = 'password';
    }
    if (!smartName) {
      smartName = message.selector;
    }

    field.name = smartName;
    console.log(`🎯 Champ #${field.id} [${field.name}] lié :`, message.selector);
  }
});

export function usePattern() {
  return {
    fields,
    activeFieldIndex,
    currentField,
    positions,
    hasTarget,
    maskPreview,
    totalCombinations,
    estimatedTime,
    MAX_FIELDS,
    addPosition,
    removePosition,
    createPosition,
    goToField,
  };
}
