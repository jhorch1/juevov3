<!-- Tres estrellas grandes; las ganadas van rellenas -->
<script setup>
defineProps({ cantidad: { type: Number, required: true } });
</script>

<template>
  <div class="stars" role="img" :aria-label="cantidad + (cantidad === 1 ? ' estrella' : ' estrellas') + ' de 3'">
    <svg v-for="s in 3" :key="s" viewBox="0 0 24 24" :class="s <= cantidad ? 'on' : 'off'" aria-hidden="true">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z" />
    </svg>
  </div>
</template>
