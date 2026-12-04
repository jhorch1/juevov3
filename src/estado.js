// Datos que se comparten entre vistas mientras la app está abierta
import { reactive } from "vue";

export const memoria = reactive({
  resultado: null // lo llena la vista del juego al terminar y lo lee la vista de resultado
});
