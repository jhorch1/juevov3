// Solo en la app de Android: el botón Atrás del celular lleva a la vista anterior
// y, en la primera vista, cierra la app.
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { rutaPadre, volverA } from "./navegacion.js";

export function prepararAndroid(router) {
  if (!Capacitor.isNativePlatform()) return;
  App.addListener("backButton", () => {
    const padre = rutaPadre(router.currentRoute.value);
    if (padre) volverA(router, padre);
    else App.exitApp();
  });
}
