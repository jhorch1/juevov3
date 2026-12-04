<!-- Marco de la app: encabezado, camino de vuelta y la vista actual -->
<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import Migas from "./componentes/Migas.vue";
import BotonApariencia from "./componentes/BotonApariencia.vue";

const route = useRoute();
const enJuego = computed(() => route.name === "juego");
</script>

<template>
  <main class="wrap">
    <header class="cabecera" :class="{ compacta: enJuego }">
      <div class="marca">
        <h1 class="brand"><RouterLink :to="{ name: 'cursos' }">Reto <mark>Saber</mark></RouterLink></h1>
        <p class="subbrand">Matemáticas de 1° a 11°</p>
      </div>
      <BotonApariencia />
    </header>
    <Migas v-if="!enJuego" />
    <RouterView v-slot="{ Component, route: r }">
      <Transition name="vista" mode="out-in">
        <component :is="Component" :key="r.fullPath" />
      </Transition>
    </RouterView>
  </main>
</template>
