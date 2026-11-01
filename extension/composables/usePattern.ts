import { ref, computed } from 'vue';

// 1. Le moule d'un caractère (exporté pour être utilisable partout)
export interface PositionSlot {
  id: string;
  type: 'fixed' | 'lower' | 'upper' | 'digit' | 'alphanum';
  label: string;
}

// 2. La liste partagée de nos positions
const positions = ref<PositionSlot[]>([]);

// Enregistrement de la selection de la cible 
const targetSelector = ref<string|null>(null);




// 3. Fonction pour ajouter une position
function addPosition(type: PositionSlot['type']) {
  const defaultLabels: Record<PositionSlot['type'], string> = {
    fixed: 'FIXE',
    lower: 'a-z',
    upper: 'A-Z',
    digit: '0-9',
    alphanum: 'a-z0-9',
  };

  positions.value.push({
    id: String(Date.now()),
    type,
    label: defaultLabels[type],
  });
}

// 4. Fonction pour supprimer une position
function removePosition(index: number) {
  positions.value.splice(index, 1);
}

// 5. Calcul du masque (ex: "[0-9] [0-9] [0-9]")
const maskPreview = computed(() => {
  return positions.value
    .map(p => p.type === 'fixed' ? `'${p.label}'` : `[${p.label}]`)
    .join(' ');
});

const totalCombinations = computed(() => {
    if (positions.value.length === 0)
        return 0;

    const possibilities : Record<PositionSlot['type'], number> = {
        fixed : 1,
        lower : 26,
        upper : 26,
        digit : 10,
        alphanum : 62,
    }

    let total = 1;
    for (const pos of positions.value){
        total = total * possibilities[pos.type];
    }
    return total;
})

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

browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'INPUT_SELECTED') {
    targetSelector.value = message.selector;
    console.log('🎯 Cible enregistrée dans la Sidepanel :', message.selector);
  }
});


export function usePattern() {
    return {
        positions,
        targetSelector,
        addPosition,
        removePosition,
        maskPreview,
        totalCombinations,
        estimatedTime,
    }
}