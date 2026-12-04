<!-- Entrada: docente o estudiante con usuario y clave, o invitado sin registro -->
<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { entrar, entrarInvitado, docenteSinCambiar, CLAVE_INICIAL_DOCENTE } from "../logica/usuarios.js";
import { estado } from "../logica/api.js";

const router = useRouter();
const usuario = ref("");
const clave = ref("");
const error = ref("");
const cargando = ref(false);
const campoUsuario = ref(null);


async function enviar() {
  if (cargando.value) return;
  error.value = "";
  cargando.value = true;
  const r = await entrar(usuario.value, clave.value);
  cargando.value = false;
  if (!r.ok) { error.value = r.error; return; }
  router.replace(r.usuario.rol === "admin" ? { name: "admin" } : { name: "cursos" });
}

function invitado() { entrarInvitado(); router.replace({ name: "cursos" }); }

onMounted(() => campoUsuario.value && campoUsuario.value.focus());
</script>

<template>
  <section class="vista">
    <article class="card acceso">
      <h2 class="question">Entrar a Reto Saber</h2>
      <p class="muted">Escribe tu usuario y tu clave. Si eres docente, entra con tu usuario de docente.</p>
      <form class="formulario" @submit.prevent="enviar">
        <label>Usuario
          <input ref="campoUsuario" v-model="usuario" class="inp" type="text" autocomplete="username" autocapitalize="none" spellcheck="false">
        </label>
        <label>Clave
          <input v-model="clave" class="inp" type="password" autocomplete="current-password">
        </label>
        <p v-if="error" class="error-form" role="alert">{{ error }}</p>
        <button class="primary" type="submit" :disabled="cargando">Entrar</button>
      </form>
      <p v-if="docenteSinCambiar()" class="nota-clave">
        Primera vez: usuario <b>docente</b> y clave <b>{{ CLAVE_INICIAL_DOCENTE }}</b>. Cámbiala en el panel del docente.
      </p>
      <p class="estado-datos" :class="{ activo: estado.servidor }">{{ estado.servidor ? "Datos guardados en MySQL" : "Datos guardados solo en este equipo" }}</p>
      <hr class="separador">
      <button class="secondary" type="button" @click="invitado">Jugar como invitado</button>
      <p class="muted pequeno">Como invitado puedes jugar, pero tus resultados no quedan registrados para el docente.</p>
    </article>
  </section>
</template>
