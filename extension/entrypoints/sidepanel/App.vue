<script setup lang="ts">
import StudioHeader from '@/components/StudioHeader.vue';
import PatternBuilder from '@/components/PatternBuilder.vue';
import AnalysisCard from '@/components/AnalysisCard.vue';
import ExecutionCard from '@/components/ExecutionCard.vue';
</script>

<template>
  <div class="devtools-panel">
    <StudioHeader />

    <div class="panel-body">
      <PatternBuilder/>
      <AnalysisCard/>
      <ExecutionCard/>
    </div>
  </div>
</template>

<style scoped>
.devtools-panel {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-panel);
}

.panel-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  overflow-y: auto;
}
</style>