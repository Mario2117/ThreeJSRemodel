# My Room Studio

Editor local para la habitación en L del dossier V4. La pantalla inicial abre la remodelación aprobada. Para probar una distribución sin modificarla, elige **Experimental** en el selector superior.

## Inicio en macOS

Abre **Iniciar.command** desde Finder o ejecuta lo siguiente en la raíz del repositorio.

```zsh
./Iniciar.command
```

El iniciador añade Homebrew al PATH de ese proceso, instala las dependencias que falten y abre Vite en el navegador. Se necesita internet para la primera instalación. Cierra el servidor con Control + C.

También puedes iniciar manualmente con Node.js 22.18 o posterior y npm.

```zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd /Users/mario/Desarrollo/RemodelRoom
node -v
npm -v
npm install
npm run dev
```

Abre [el editor local](http://127.0.0.1:5173) o usa la URL que imprima Vite si el puerto está ocupado. [La planta directa](http://127.0.0.1:5173/#planta) se abre sin inicializar WebGL. Usa un navegador con WebGL 2 para las vistas 3D.

En esta copia de trabajo también se incluye **Planta-local.html**. Abre el editor en planta con las cotas activas. En F y en B se distinguen los 65 cm de clóset y los 330 cm libres. Abre el archivo con doble clic sin instalar paquetes. Permite editar, medir, consultar avisos y exportar un proyecto. Las vistas 3D requieren WebGL 2. Esta copia portátil no se actualiza con los cambios en el código. Exporta el JSON antes de cerrar y luego impórtalo en Vite. Los navegadores pueden separar o limitar el almacenamiento de los archivos locales.

## Primer recorrido

1. En **3D**, arrastra el fondo para orbitar. Usa la rueda para acercarte y el botón derecho para desplazar la vista. El botón de enfoque restablece la cámara.
2. En **Planta**, A queda arriba, B a la derecha y C abajo. Arrastra el fondo para desplazar el plano y usa los botones de zoom. En **Recorrido**, arrastra para mirar y usa WASD, flechas o los botones táctiles para caminar. La cámara está a 159 cm y respeta el contorno, aunque puede atravesar muebles.
3. Selecciona la **Credenza Hi-Fi** en el modelo o en Objetos. Escribe sus dimensiones y pulsa Enter o sal del campo. Las coordenadas X y Z indican el centro. Cambiar el tamaño conserva el centro. Gira con los botones de 90° o escribe el ángulo. Los controles inferiores de mover y rotar permiten arrastrar directamente sobre una pieza. El imán ajusta el arrastre a 5 cm o 5°. Los campos numéricos permiten valores exactos.
4. Los avisos rojos detectan cruces del contorno, techo, trabe o de otras huellas. Puedes conservar una posición conflictiva para explorarla. El panel inferior abre los avisos de circulación y el umbral de paso. Prueba mover la credenza a X 311, Z 659 y girarla a 90° para comprobar el choque con el librero y B. Usa Deshacer o Cmd/Ctrl + Z. Para rehacer, añade Mayús.
5. Activa la regla y marca dos puntos. La distancia es horizontal en XZ, incluso al pulsar sobre muebles altos. Vuelve a marcar para empezar otra medición. El botón de cotas muestra las longitudes del perímetro.
6. **Visibilidad** permite recortar automáticamente los muros cercanos en 3D, ocultar muros A–F y techo, abrir la puerta e invertir la bisagra. Desactiva el corte automático para ver todos los muros que estén marcados. Las luminarias físicas del techo aparecen al mostrarlo. El sol y la luna cambian el ambiente. En **Iluminación**, despliega cada fuente para regular su intensidad y temperatura.
7. **Catálogo** añade una pieza al escenario activo. Se intenta primero la posición inicial y después un hueco libre en una cuadrícula de 5 cm. Si no se encuentra espacio se deja una posición de prueba con sus avisos. Verifica las medidas y el paso. En Propiedades puedes duplicar, eliminar, cambiar materiales y estado, registrar costo, enlace y foto local de hasta 300 KB. Los objetos ocultos quedan fuera de las pruebas de colisión y conservan su costo.
8. **Exportar** guarda el proyecto JSON completo o una captura PNG de la vista, sin los paneles de edición. Importar valida los datos y pide confirmación antes de reemplazar los tres escenarios. Las capturas del lienzo 3D no incluyen etiquetas HTML superpuestas.

## Estación de fútbol V2

[Entrada directa en Vite](http://127.0.0.1:5173/#stand). También puedes abrir **Stand-local.html** con doble clic en un navegador con WebGL 2. Esta copia privada incluye el editor completo y abre el primer stand visible del escenario activo. Los archivos locales pueden usar un almacenamiento independiente. Para transferir cambios entre copias usa la exportación JSON. El archivo contiene la distribución del cuarto y está excluido de Git. Para regenerarlo ejecuta `node scripts/stand-local.mjs`.

1. En **Remodelación aprobada** o **Experimental**, selecciona **Estación de fútbol** desde Objetos, la planta o el modelo. Las cuatro variantes cambian solo el largo y conservan el centro y los ajustes. En **Dimensiones** escribe otras medidas en centímetros. El cambio de fondo también conserva el centro, por lo que puede acercar la trasera a B.
2. Prueba **Mueble vacío**, **Completa** y **Nocturna**. Los dos últimos muestran la colección con la cantidad elegida, o 25 si estaba a cero. Nocturna activa la noche y la tira a 2700 K. **LED** comparte el grupo Riel de fútbol con Iluminación del escenario. El conmutador **Mostrar colección** conserva las preferencias individuales.
3. **Estructura y riel** ajusta el espesor de ambas repisas, el lado del tubo cuadrado, diámetro, alturas y distancia del eje desde la trasera. **Materiales** controla las vetas y los acabados. El color de madera se elige más abajo. **Colección** admite de 0 a 50 piezas, con paso automático o manual entre centros. Una separación menor a 5.5 cm o más de 30 piezas activa el aviso de densidad.
4. **Marcos y cartas** edita cada objeto. El desplazamiento lateral se suma al centro de su posición. El fondo se mide desde atrás hasta el centro de la base y la inclinación desde la vertical. Usa una imagen local por pieza, hasta 300 KB. Las ilustraciones, firmas de muestra y dorsales secundarios son provisionales. Las texturas se incluyen en el JSON privado y consumen espacio de almacenamiento local.
5. **Aislar stand** permite elegir vista frontal, lateral, superior, isométrica o libre con órbita y zoom. Usa **Propiedades** para ocultar el panel. **Cotas** muestra las diez medidas y **Colección** cambia la exhibición. Usa **Cuarto** o Escape para regresar.
6. **Vista técnica** abre el alzado frontal vacío y acotado. Con el mueble vacío y las cotas activadas, las tres proyecciones ortográficas son SVG sin WebGL. **PNG** exporta una lámina de 2400 × 2064 px. Las demás vistas aisladas usan el lienzo 3D con la tabla de medidas cuando está activada. Referencias predeterminadas en [Frontal](docs/stand/Frontal.png), [Lateral](docs/stand/Lateral.png) y [Superior](docs/stand/Superior.png).

### Ubicación y comprobaciones

El stand mide 175 × 45 × 120. Las dos tablas miden 175 × 45 × 2.5. El eje queda a 110 del suelo y a 27.5 de la trasera. Desde la superficie inferior a 15 quedan 95 hasta el eje. Se descuentan dos perfiles de 2.5 y dos casquillos de 1.5 para los 167 útiles. La distribución inicial de los marcos es 7.55 + 43.18 + 7.56 + 58.42 + 7.56 + 43.18 + 7.55. Los altos son 63.50, 78.74 y 63.50. Los soportes traseros ocupan unos 12 cm. Los protectores de 11 × 7.6 cm y bases de 6 × 6 son estimaciones.

| Comprobación por defecto | Resultado en centímetros |
| --- | --- |
| Tramo de B informado | 190.5. Centrado provisional en X 305, Z 333.75, giro −90°. Trasera a 2.5 de B. La posición se estima hacia A desde el escritorio en Z 429. Extremos del mueble en Z 246.25 y 421.25. |
| Cama y escritorio | Entre Z 248 y 429 hay 181 en proyección, 9.5 menos que los 190.5 reportados. El mueble queda junto a la cama en parte del tramo, sin atravesarla. Quedan 7.75 al escritorio. Medir los extremos del tramo en B respecto de A o C. |
| Acceso | Gancho estimado de 43, tela de 54 y caída máxima de 84. Fondo ocupado de 54.5 y saliente de 9.5. Paso mínimo lateral de 37 con prendas y 46.5 vacío, por debajo del objetivo de 60. Con largos de 160 y 170 la cama queda fuera de la proyección frontal y la distancia más corta sigue cerca de 37 cm en la esquina. |
| Trabe y vidrio | Altura máxima de 198.70 con inclinación de 5° y 198.74 vertical. Esta última queda 27.26 por debajo de la trabe y 4.26 por debajo del vidrio. Pendiente confirmar en sitio la posición de ambos. |
| Enchufes | T3 queda detrás, Z 367 y altura 35. El aviso usa una zona de revisión a 10 cm de la pared y no garantiza acceso. Medir clavija, cable y ubicación antes de decidir. |

Las láminas sirven para cotizar. Los ojales traseros, retenedores, refuerzos y casquillos son propuestas visuales. Falta validar con el fabricante el sistema antivuelco, los anclajes, las uniones, las cargas y la necesidad de un soporte intermedio para el riel. La estructura no incluye perforaciones en el ladrillo ni un cálculo de resistencia. El modelo usa envolventes conservadoras para detectar conflictos y no simula deformación de tela ni garantiza la separación de todas las mallas en ajustes extremos.

Las preferencias V2 viven en cada objeto del esquema v1 y en el grupo de luz existente. Al leer un escenario anterior solo se cambia la geometría del stand original de 80 × 45 × 125 si se conserva su ubicación y giro originales. Las piezas personalizadas conservan dimensiones, posición y datos de inventario. Los escenarios sin stand se mantienen. La cámara de aislamiento y las cotas son controles temporales de vista.

## Datos y privacidad

- React, TypeScript, Vite, Three.js, React Three Fiber y Drei. No hay servidor de datos, cuentas, analítica ni descarga de modelos o texturas. Las mallas, las láminas decorativas y los patrones se construyen localmente.
- Mantén los archivos originales `room-studio-handoff/data/room.v4.json` y `room-studio-handoff/data/shopping.v1.json` en la raíz relativa indicada. Se importan al compilar. El paquete privado se excluye de Git. Un clon nuevo necesitará esos dos archivos. Las fotos, mockups y el PDF no se importan. Vite restringe la carpeta de referencias y escucha en la interfaz local.
- No publiques la compilación, la planta portátil, los JSON de proyecto ni las capturas sin revisar su contenido. Incluyen información del espacio. El proyecto exportado incluye las fotos de producto que agregues manualmente.
- El navegador guarda los tres escenarios en `my-room-studio:v1` por origen. Mantén el mismo navegador, dirección y puerto. Si hay datos ilegibles o de una versión incompatible se protege el original y se abre una sesión temporal. Exporta antes de salir si aparece un aviso de guardado. El historial conserva hasta 40 cambios del escenario activo y se reinicia al cambiar de escenario o recargar.
- Los precios son orientativos. El rango de $10,650–$25,800 MXN corresponde a los diez conceptos del JSON. El PDF incluye más partidas. El contador de costos suma únicamente los importes introducidos, sin asumir compras.

## Escala y precisión

La geometría se calcula en centímetros. Three.js aplica un factor de 0.01 al grupo raíz. El origen está en A–F, X avanza hacia B, Z hacia C y Y hacia arriba. El giro sigue la regla de la mano derecha de Three.js. Las piezas orientadas hacia B usan ancho local paralelo a Z. El escritorio de 190 × 60 ocupa 60 × 190 en planta.

| Elemento | Valor y procedencia |
| --- | --- |
| Muros | A 330, C 182, D 339. F total 395 = 65 del clóset + 330 libres hasta E. B continua, con los mismos 65 + 330 y 339 de oficina. El total calculado de 734 sustituye provisionalmente los 655 del dossier. Confirmar B en sitio. |
| E | 140 cm. A − C − E = 8. Un tramo provisional une (148,395) con (140,395) solo en el piso y en su contorno de colisión. El trazo discontinuo en planta indica la esquina pendiente de medición. |
| Habitación | 19.2048 m² provisionales. Techo 255 cm, trabe 17 × 29 cm, altura libre 226 cm. Centro Z 395 estimado. |
| Ropero y cama | Ropero 330 × 65 × 255 cm, laterales de 94 y nicho de 142. Cama 142 × 183 × 70 en X 94–236 y Z 65–248. 147 cm libres hasta la línea de E. |
| Puerta y huecos | Puerta F de 93 × 200 con posición y bisagra estimadas. Ventana C de 120 × 120 desde 84, márgenes laterales de 31 y superior de 51 derivados frente a 35 y 46 aproximados. Bloques B de 158 × 17 con ubicación estimada. |
| Montaje | Riel D aprobado. Las alturas del nicho, el montaje y las instalaciones son aproximaciones. Revisa escritorio, espejo, librero y luminarias en sitio. |

La revisión geométrica 2 conserva el origen en A–F y las posiciones de la cama y el clóset. La puerta, el apagador y el espejo mantienen su separación de E. Los contactos T1–T3, el escritorio, la silla y el mobiliario del fondo conservan su distancia a C. La trabe sigue la transición y la galería se centra sobre D. Al abrir un proyecto anterior, el editor solo actualiza posiciones de partida coincidentes, una sola vez. Las posiciones editadas se conservan y pueden requerir revisión.

La cama y el ropero se desbloquean de forma explícita en sus propiedades. **Medidas y avisos → Ajustar estimaciones** modifica puerta, bloques, eje de trabe y alturas del nicho por escenario. El perímetro queda fijo. La ubicación actual del espejo invade el giro provisional y la lámpara reduce a 24 cm el acceso frontal a una parte de la credenza. Son comprobaciones del modelo, pendientes de medición.

## Código y comprobaciones

El acceso directo se genera con `scripts/stand-local.mjs` y se excluye mediante `.gitignore`. La referencia privada V4 se conserva intacta. La fuente de correcciones es `src/domain/measurements.json`. Los archivos de esta iteración se agrupan por función.

- `src/domain/rack.ts`, `model.ts` y `geometry.ts` definen parámetros, migración, cierre, huellas y comprobaciones.
- `src/scene/FootballRack.tsx`, `Jerseys.tsx`, `rackArt.ts`, `temperature.ts`, `RackStudio.tsx`, `Studio.tsx` y `parts.ts` generan y presentan el stand, las texturas y la iluminación.
- `src/editor/RackPanel.tsx`, `RackSheet.tsx`, `Num.tsx`, `Panels.tsx` y `Plan.tsx` integran edición, láminas y planta. `src/main.tsx` y `src/style.css` conectan el aislamiento y los controles.
- `tests/rack.test.mjs`, `tests/room.test.mjs` y `tests/editor.spec.ts` cubren medidas, persistencia y flujos de edición. `docs/stand/` contiene las tres proyecciones predeterminadas.

### Arquitectura general

- `src/domain/model.ts` normaliza los JSON, define el catálogo y valida proyectos.
- `src/domain/geometry.ts` calcula huellas orientadas, intersecciones, distancias, sector de apertura y acceso frontal.
- `src/scene/parts.ts` genera los componentes paramétricos del mobiliario y envolvente. `src/scene/Studio.tsx` los presenta en WebGL con cámaras, materiales y luces.
- `src/editor/` contiene la planta SVG ortográfica, paneles, historial y guardado. `src/main.tsx` conecta las herramientas y los escenarios.
- `tests/room.test.mjs` se ejecuta con Node sin instalar paquetes. `tests/editor.spec.ts` comprueba los flujos en escritorio y móvil.

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
```

El último comando arranca Vite en el puerto 5173 si está libre. No hay tarea de lint configurada.

## Límites y próximos pasos

Las huellas son rectángulos orientados. El análisis usa ejes separadores y comprueba también el entrante cóncavo. Los tapetes y montajes no son obstáculos de suelo. El paso frontal se estima proyectando el ancho completo y excluye la silla al evaluar el escritorio. No simula una persona, la extracción de todos los cajones, los accesorios que sobresalen ni las cargas de anclaje. La luz es visual, sin cálculo de lux. Las medidas extremas pueden desproporcionar detalles de las mallas.

Falta confirmar las medidas de campo, modelar al detalle acabados y colecciones, añadir elevaciones A–F, mejorar el recorrido con colisiones de cámara, incorporar GLB/glTF y ampliar la gestión de imágenes mediante IndexedDB. La primera entrega usa almacenamiento local del navegador, sin sincronización entre dispositivos.
