# Reto Saber · Matemáticas (1° a 11°)

Juego de matemáticas por grados. Hecho con **Vue 3 + Vite**; se empaqueta como **.exe** con Electron y como **app Android** con Capacitor.

## Cómo se juega

1. **Curso**: Primaria (1° a 6°) o Bachiller (7° a 11°).
2. **Grado**.
3. **Modo**:
   - **Arcade**: las respuestas caen y se atrapan con la mochila, 3 vidas.
   - **Tranquilo**: sin tiempo y sin vidas.
   - **Parejas**: 12 cartas boca abajo, 6 preguntas (reverso **?**) y sus 6 respuestas (reverso **=**).
4. **Tema** del grado (52 temas en total).

En Arcade y Tranquilo cada ronda tiene 6 preguntas. Con 4 aciertos (hasta 5°) o 5 (desde 6°) Blobi explota; con las 6 bien se ganan 3 estrellas.

En Parejas se voltean dos cartas por intento: si son una pregunta y su respuesta, quedan abiertas con un número; si no, se vuelven a tapar. Gana con 10 intentos o menos: 3 estrellas; con 13 o menos: 2; al terminar: 1. (Con 6 parejas, alguien con muy buena memoria necesita unos 10 intentos.) Las preguntas que solo se entienden viendo las opciones ("¿Cuál de estos números es primo?") no salen como carta, y en una misma ronda no hay dos respuestas que valgan lo mismo (como 1/2 y 0,5).

El botón **Modo oscuro / Modo claro** de arriba a la derecha cambia entre cuaderno y pizarra, y el juego lo recuerda. Mientras no se toque, sigue el modo del equipo (Windows, Android o el navegador). En el .exe también cambia el color de la barra de la ventana.

### Preguntas que no se repiten

Las preguntas se inventan al azar con números nuevos cada vez. Además, el juego guarda en el equipo un historial por tema:

- No repite las preguntas de las últimas rondas (recuerda las últimas 60 de cada tema).
- Las preguntas que el estudiante **falló** vuelven en las rondas siguientes (hasta 2 por ronda, elegidas al azar) con la etiqueta *Repaso · la fallaste antes*. Cuando la responde bien, sale del repaso.
- Si no tiene falladas, de vez en cuando (1 de cada 3 rondas) repite una que ya respondió bien, como repaso.
- Cada tema puede inventar entre 64 y varios miles de preguntas distintas.
- El historial es del tema, no del modo: lo que falla en Parejas vuelve también en Arcade y Tranquilo, y al revés.
- En Parejas, una pregunta cuenta como fallada si se une con una carta que **ya se había visto** y no era su pareja (eso es un error de cuenta). Si la carta era nueva, fue mala suerte y no cuenta.

## Comandos

Requiere Node.js 20 o más reciente. La primera vez: `npm install`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre el juego en el navegador para desarrollar (http://localhost:8580) |
| `npm test` | Revisa los 52 temas (3.000 preguntas por tema), la lógica de las rondas y las reglas de Parejas |
| `npm run escritorio` | Abre el juego en una ventana de escritorio (Electron) |
| `npm run exe` | Crea el instalador y el .exe portable en la carpeta `instaladores/` |
| `npm run exe:portable` | Crea solo el .exe portable (sirve aunque Windows bloquee el instalador, ver abajo) |
| `npm run android:preparar` | Copia la última versión del juego al proyecto Android |
| `npm run android:abrir` | Abre el proyecto Android en Android Studio |
| `npm run android:apk` | Crea el APK de prueba (necesita el SDK de Android) |
| `npm run icono` | Vuelve a dibujar los íconos y la pantalla de carga |

### El .exe y el "Control inteligente de aplicaciones" de Windows 11

Si Windows tiene activo el **Control inteligente de aplicaciones** (Seguridad de Windows › Control de aplicaciones y navegador), `npm run exe` falla con `spawn UNKNOWN` al armar el **instalador**. Para crear el desinstalador, el empaquetador ejecuta un programa sin firma recién creado, y Windows lo bloquea. En el registro de Windows queda como evento 3077 de *CodeIntegrity*.

- Usar `npm run exe:portable`: el .exe portable no necesita ese paso.
- Con ese control encendido, Windows **tampoco deja abrir** el .exe ya hecho (ni el portable ni `win-unpacked`), porque no tiene una firma de confianza. Ese control no tiene lista de excepciones. Cada compilación nueva es un archivo distinto, así que no importa que una versión anterior sí haya abierto.
- Para abrir el juego en ese equipo sin apagar nada: `npm run escritorio`. Usa el Electron oficial, que Windows sí deja abrir.
- Si se prefiere apagarlo: *Seguridad de Windows › Control de aplicaciones y navegador › Configuración del Control inteligente de aplicaciones › Desactivado*. En Windows 11 actualizado desde abril de 2026 se puede volver a encender desde el mismo lugar; en versiones anteriores había que reinstalar Windows.
- En equipos sin ese control, al abrir un .exe sin firma puede salir el aviso azul de SmartScreen: *Más información › Ejecutar de todas formas*.
- La única forma de que abra en cualquier equipo sin avisos es firmarlo con un certificado de firma de código de confianza, que se paga cada año.

### App Android

El proyecto Android está en la carpeta `android/`. Para compilar el APK hace falta Java 21 y el SDK de Android.

**Sin Android Studio** (así se hizo en este equipo, el SDK quedó en `%LOCALAPPDATA%\Android\Sdk`):

1. Descargar las *command line tools* de Google y descomprimirlas en `Sdk\cmdline-tools\latest\`.
2. Instalar lo necesario con la herramienta nueva de Google (ya no pide aceptar licencias aparte):
   `cmdline-tools\latest\bin\android.exe sdk install --sdk="%LOCALAPPDATA%\Android\Sdk" "platform-tools" "platforms;android-37.0" "build-tools;37.0.0"`
3. Crear `android/local.properties` con la ruta del SDK **usando barras normales** (con `\` Gradle lee mal la ruta):
   `sdk.dir=C\:/Users/<usuario>/AppData/Local/Android/Sdk`
4. `npm run android:apk`. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

**Con Android Studio:** `npm run android:preparar`, luego `npm run android:abrir` y en Android Studio *Build › Build App Bundle(s) / APK(s) › Build APK(s)*.

**Instalarlo en un celular:** copiar `app-debug.apk` al teléfono, abrirlo y permitir "instalar apps de origen desconocido" cuando lo pida. Es un APK de prueba (firmado con la llave de depuración), sirve para clase pero no para subirlo a Play Store.

## Estructura

```
src/
  main.js              arranque de la app
  App.vue              encabezado (con el botón claro/oscuro), camino de vuelta y vista actual
  apariencia.js        modo claro u oscuro: sigue al equipo o lo que se eligió con el botón
  router.js            las vistas y sus direcciones (#/curso/primaria, #/grado/4 ...)
  vistas/              una vista por paso: Cursos, Grados, Modo, Temas, Juego/Parejas, Resultado
                       (VistaPartida elige VistaJuego o VistaParejas según el modo)
  componentes/         Blobi, campo del arcade, estrellas, camino de vuelta, encabezado, botón claro/oscuro
  logica/
    temas.js           los 52 temas y cómo se inventa cada pregunta
    ronda.js           arma cada ronda: preguntas nuevas, repasos y falladas
    parejas.js         cartas y reglas del juego de Parejas
    puntaje.js         estrellas, meta de Blobi, puntos y velocidad del arcade
    cursos.js          Primaria/Bachiller, grados y modos
    almacen.js         lo que se guarda en el equipo (récords, historial y modo claro/oscuro)
  estilos/base.css     estilos (cuaderno en modo claro, pizarra en modo oscuro)
electron/main.cjs      ventana del .exe
electron/preload.cjs   puente mínimo: deja que el botón claro/oscuro cambie la barra de la ventana
android/               proyecto Android (Capacitor)
pruebas/               pruebas automáticas
scripts/crear-iconos.js dibuja los íconos sin programas extra
respaldo-version-1/    la versión anterior (HTML/JS sin framework), por si se necesita
```

Para cambiar los límites de Primaria y Bachiller (por ejemplo, Primaria de 1° a 5°) se editan `desde` y `hasta` en `src/logica/cursos.js`.
