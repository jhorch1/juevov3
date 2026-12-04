<!-- Quién está jugando, acceso al panel del docente y botón para salir -->
<script setup>
import { useRoute, useRouter } from "vue-router";
import { sesion, salir } from "../logica/usuarios.js";

const route = useRoute();
const router = useRouter();

function cerrar() { salir(); router.replace({ name: "login" }); }
</script>

<template>
  <div v-if="sesion.usuario" class="barra-usuario">
    <span class="quien">
      <b>{{ sesion.usuario.nombre }}</b>
      <small v-if="sesion.usuario.rol === 'admin'">Docente</small>
      <small v-else-if="sesion.usuario.rol === 'invitado'">Sin registro</small>
      <small v-else-if="sesion.usuario.grupo">Grupo {{ sesion.usuario.grupo }}</small>
    </span>
    <RouterLink v-if="sesion.usuario.rol === 'admin' && route.name !== 'admin'" class="ghost" :to="{ name: 'admin' }">Panel del docente</RouterLink>
    <RouterLink v-if="sesion.usuario.rol === 'admin' && route.name === 'admin'" class="ghost" :to="{ name: 'cursos' }">Ir al juego</RouterLink>
    <button class="ghost" type="button" @click="cerrar">Salir</button>
  </div>
</template>
