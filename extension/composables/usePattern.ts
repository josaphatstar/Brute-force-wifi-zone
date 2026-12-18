import { ref, computed } from 'vue';

export interface PositionSlot {
  id: string;
  type: 'fixed' | 'lower' | 'upper' | 'digit' | 'alphanum';
  label: string;
  val: string;
  count: number;
}

export interface Field {
  id: number;
  name: string;        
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
const currentField = computed<Field>(() => fields.value[activeFieldIndex.value] ?? fields.value[0]!);
const positions = computed(() => currentField.value.positions);
const hasTarget = computed(() => currentField.value.selector !== '');

function goToField(index: number) {
  if (index >= 0 && index < MAX_FIELDS) {
    activeFieldIndex.value = index;
  }
}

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

function addPosition(type: PositionSlot['type']) {
  currentField.value.positions.push(createPosition(type));
}

function removePosition(index: number) {
  currentField.value.positions.splice(index, 1);
}

const maskPreview = computed(() => {
  return positions.value
    .map(p => p.type === 'fixed' ? `'${p.label}'` : `[${p.label}]`)
    .join(' ');
});

const firstCombination = computed(() => {
  return positions.value
    .map(pos => pos.type === 'fixed' ? pos.val : pos.val[0] ?? '')
    .join('');
});

const previewCombinations = computed(() => {
  let results = [''];

  for (const pos of positions.value) {
    const chars = pos.type === 'fixed'
      ? [pos.val]
      : pos.val.split('');

    results = results
      .flatMap(prefix => chars.map(char => prefix + char))
      .slice(0, 5);
  }

  return positions.value.length ? results : [];
});

const totalCombinations = computed(() => {
  if (positions.value.length === 0) return 0;
  return positions.value.reduce((total, p) => total * p.count, 1);
});

const estimatedTime = computed(() => {
  const total = totalCombinations.value;
  if (total === 0) return '—';

  const totalSeconds = total * 0.5; 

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

browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'INPUT_SELECTED') {
    const field = currentField.value;
    field.selector  = message.selector;
    field.inputType = message.inputType ?? '';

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
    firstCombination,
    previewCombinations,
    totalCombinations,
    estimatedTime,
    MAX_FIELDS,
    addPosition,
    removePosition,
    createPosition,
    goToField,
  };
}