<script setup lang="ts">
  import { ref } from 'vue';
  import { Target, Crosshair } from 'lucide-vue-next';

  const isInspecting = ref(false);

  // Dès qu'un champ est sélectionné sur la page, désactiver immédiatement le bouton viseur
  browser.runtime.onMessage.addListener((message) => {
    if (message.action === 'INPUT_SELECTED' || message.action === 'STOP_INSPECT') {
      isInspecting.value = false;
    }
  });

  async function toggleInspect(){
    isInspecting.value = !isInspecting.value;

    try {
      const[tab] = await browser.tabs.query({
        active : true,
        lastFocusedWindow : true
      });

      if (tab?.id) {
        await browser.tabs.sendMessage(tab.id, {
          action : "TOGGLE_INSPECT",
          active : isInspecting.value
        });
        console.log("Message envoyé à l'onglet", isInspecting.value);
      }
    }catch (err){
      console.warn("Impossible de joindre la page web", err);
    }
  }
</script>

<template>
    <header class="studio-header">
        <div class="brand">
            <div class="brand-icon-box">
                <Target :size="15" class="brand-icon"/>
            </div>
            <div class="brand-info">
                <span class="brand-name">Pattern Studio</span>
                <span class="brand-tag">Pass Research</span>
            </div>
        </div>

        <button :class="['btn-inspect-toggle', { active: isInspecting }]" @click="toggleInspect">
          <span v-if="isInspecting" class="inspect-dot"></span>
          <Crosshair v-else :size="13" />
          <span>{{ isInspecting ? 'Viseur actif...' : 'Inspecter un champ' }}</span>
        </button>

    </header>
</template>


<style scoped>
.studio-header {
  height: 54px;
  background: rgba(10, 16, 30, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-icon-box {
  width: 28px;
  height: 28px;
  background: #0f182c;
  border: 1px solid rgba(56, 189, 248, 0.25);
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.brand-icon {
  color: var(--string-cyan);
}
.brand-info {
  display: flex;
  flex-direction: column;
}
.brand-name {
  font-size: 13px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.2px;
}
.brand-tag {
  font-size: 9px;
  font-family: var(--font-mono);
  color: var(--text-dim);
  letter-spacing: 0.5px;
}
.btn-inspect-toggle {
  background: rgba(14, 23, 42, 0.8);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  border-radius: 999px;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-inspect-toggle:hover {
  border-color: var(--cyan-accent);
  color: var(--text-main);
}
.btn-inspect-toggle.active {
  background: rgba(0, 199, 255, 0.12);
  border-color: var(--cyan-accent);
  color: var(--cyan-accent);
  box-shadow: 0 0 12px rgba(0, 199, 255, 0.2);
}
.inspect-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cyan-accent);
  box-shadow: 0 0 8px var(--cyan-accent);
  animation: pulse-dot 1.5s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}
</style>
