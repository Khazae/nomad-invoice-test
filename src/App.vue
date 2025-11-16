<template>
  <div id="app">
    <InvoicesList />
  </div>
</template>

<script setup lang="ts">
import InvoicesList from "./components/InvoicesList.vue";
</script>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background-color: #f5f5f5;
}

#app {
  min-height: 100vh;
}
</style>
