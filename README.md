# Kinova

Atlas 3D de músculos, nervios y raíces para estudiar y explicar. **Borrador: el contenido clínico está pendiente de revisión médica.**

React, Vite, Tailwind, Three.js, PWA y Capacitor 8.

## Usar

```bash
npm install
npm run dev       # navegador
npm run build     # PWA en dist/ (instalable y sin conexión; se publica con HTTPS)
npm run android   # compila, sincroniza y abre Android Studio
npm run ios       # compila, sincroniza y abre Xcode (requiere Mac)
```

Node 22 o superior. Sin Android Studio: sube el proyecto a GitHub y ejecuta la acción **Android** para descargar un APK de prueba.

Cambia `appId` en `capacitor.config.ts` antes de publicar en tiendas (y vuelve a crear `android/` e `ios/`). El nombre KINOVA ya es marca registrada de otra empresa: es provisional.

## Dónde está cada cosa

- `src/data/`: fichas, textos clínicos y movimientos (lo que debe revisar la médica).
- `src/escena/`: visor 3D, materiales de músculo, hueso y nervio.
- `public/modelos/`: modelo y texturas de fibra.
- `modelo/`: proceso que genera el modelo (`columna.mjs` y `columna.py`: columna de detalle; `piel.mjs` y `piel_1…3.py`, `piel_zonas.py`: piel). `npm install` y `node generar.mjs <anatomy-atlas> <movement-lab> <z-anatomy-glb>`.

## Interior del músculo

- `src/escena/interior.ts`: músculo, fascículo, fibra y sarcómero generados por código, sin modelos externos. Esquemático y con proporciones exageradas.
- El corte sobre el músculo real dibuja los fascículos con un patrón; no es una sección medida.
- Referencia de jerarquía visual: kaine-lab/pull-apart (MIT). No se copió su código, su modelo ni su diseño.

## Ejercicios

- `src/data/ejercicios.ts`: propuesta propia; seis se animan en el cuerpo 3D (`anim`).
- `src/data/catalogo.json`: 134 ejercicios de MoveKit (datos CC BY 4.0), filtrados para casa y nivel inicial con `recursos/catalogo.mjs`. No incluye sus videos: son de pago o solo para evaluación.

## Límites conocidos

- Todo el contenido de `src/data/` está pendiente de revisión médica (`lesiones.ts`, `ejercicios.ts`, `clinica.ts`, `estudio.ts`, `pierna.ts`).
- Esquemáticos (faltaban en el modelo de origen): médula, fascículos lateral y medial, raíces L2-S1. El nervio glúteo inferior no está.
- Territorios de sensibilidad calculados por reglas a partir de huesos y ejes; ilustrativos.
- La piel aún muestra costuras entre regiones.
- Rehabilitar guarda los datos solo en el dispositivo. No hay cuentas ni servidor: "Médica" y "Paciente" son vistas, no permisos. El plan se envía como texto con un código.
- La cadera no se mueve en el modelo.

## Escenas y recorrido

- `src/escena/terminaciones.ts`: ramificación del nervio sobre cada músculo (calculada, esquemática).
- `src/escena/cine.ts`: escenas microscópicas: placa motora, impulso y túbulo T, unidades motoras (principio del tamaño).
- "Ver qué pasa al moverlo" (`PASOS` en `src/App.tsx`): raíz, nervio, entrada, terminaciones, placa, impulso, contracción y fuerza.

Todo esto está pendiente de revisión clínica.

## Rendimiento

- `modelo/ligero.mjs` crea `kinova-ligero.glb` (366 mil triángulos). Después de `generar.mjs`, ejecutar siempre `preparar.mjs` y luego `ligero.mjs`.
- La app abre con el modelo ligero, descarga el fino (1,2 millones) solo al acercarse mucho.
- El atlas no dibuja en reposo; baja la resolución si no llega a 45 cuadros por segundo.

## Tronco, posturas, estudio y revisión

- `src/data/tronco.ts`: 15 fichas de cuello, espalda y abdomen.
- `src/escena/poses.ts`: posturas del cuerpo. Un ejercicio se anima con `ANIM` en `src/data/ejercicios.ts`.
- `src/components/Tocar.tsx`: estudio tocando el cuerpo.
- `src/data/revision.ts` y `src/components/Revision.tsx`: lista de revisión clínica. Si una ficha cambia, vuelve a quedar pendiente. Se guarda solo en el dispositivo.

Si el teléfono libera la memoria gráfica, `Escena.tsx` vuelve a montar el visor solo. El rendimiento real se lee en la app, al final de "Fuentes y créditos".
