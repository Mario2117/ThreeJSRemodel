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

En esta copia de trabajo también se incluye **Planta-local.html**. Es una compilación independiente de la planta con React e iconos de Lucide. Abre el archivo con doble clic sin instalar paquetes. Permite editar, medir, consultar avisos y exportar un proyecto. Las vistas de Three.js requieren la aplicación completa. Esta copia portátil no se actualiza con los cambios en el código. Exporta el JSON antes de cerrar y luego impórtalo en Vite. Los navegadores pueden separar o limitar el almacenamiento de los archivos locales.

## Primer recorrido

1. En **3D**, arrastra el fondo para orbitar. Usa la rueda para acercarte y el botón derecho para desplazar la vista. El botón de enfoque restablece la cámara.
2. En **Planta**, A queda arriba, B a la derecha y C abajo. Arrastra el fondo para desplazar el plano y usa los botones de zoom. En **Recorrido**, arrastra para mirar y usa WASD, flechas o los botones táctiles para caminar. La cámara está a 159 cm y respeta el contorno, aunque puede atravesar muebles.
3. Selecciona la **Credenza Hi-Fi** en el modelo o en Objetos. Escribe sus dimensiones y pulsa Enter o sal del campo. Las coordenadas X y Z indican el centro. Cambiar el tamaño conserva el centro. Gira con los botones de 90° o escribe el ángulo. Los controles inferiores de mover y rotar permiten arrastrar directamente sobre una pieza. El imán ajusta el arrastre a 5 cm o 5°. Los campos numéricos permiten valores exactos.
4. Los avisos rojos detectan cruces del contorno, techo, trabe o de otras huellas. Puedes conservar una posición conflictiva para explorarla. El panel inferior abre los avisos de circulación y el umbral de paso. Prueba mover la credenza a X 311, Z 580 y girarla a 90° para comprobar el choque con el librero y B. Usa Deshacer o Cmd/Ctrl + Z. Para rehacer, añade Mayús.
5. Activa la regla y marca dos puntos. La distancia es horizontal en XZ, incluso al pulsar sobre muebles altos. Vuelve a marcar para empezar otra medición. El botón de cotas muestra las longitudes del perímetro.
6. **Visibilidad** permite recortar automáticamente los muros cercanos en 3D, ocultar muros A–F y techo, abrir la puerta e invertir la bisagra. Desactiva el corte automático para ver todos los muros que estén marcados. Las luminarias físicas del techo aparecen al mostrarlo. El sol y la luna cambian el ambiente. En **Iluminación**, despliega cada fuente para regular su intensidad y temperatura.
7. **Catálogo** añade una pieza al escenario activo. Se intenta primero la posición inicial y después un hueco libre en una cuadrícula de 5 cm. Si no se encuentra espacio se deja una posición de prueba con sus avisos. Verifica las medidas y el paso. En Propiedades puedes duplicar, eliminar, cambiar materiales y estado, registrar costo, enlace y foto local de hasta 300 KB. Los objetos ocultos quedan fuera de las pruebas de colisión y conservan su costo.
8. **Exportar** guarda el proyecto JSON completo o una captura PNG de la vista, sin los paneles de edición. Importar valida los datos y pide confirmación antes de reemplazar los tres escenarios. Las capturas del lienzo 3D no incluyen etiquetas HTML superpuestas.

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
| Muros | A 330, B 655 continua, C 182, D 325 y F 330 cm reportados. Muros hacia el exterior. |
| E | 127 cm reportados, 148 cm provisionales para cerrar la L. Los 21 cm de diferencia siguen pendientes. |
| Habitación | 16.805 m² nominales. Techo 255 cm, trabe 17 × 29 cm, altura libre 226 cm. Centro Z 330 estimado. |
| Ropero y cama | Ropero 330 × 65 × 255 cm, laterales de 94 y nicho de 142. Cama 142 × 183 × 70 en X 94–236 y Z 65–248. 82 cm teóricos hasta la transición. |
| Puerta y huecos | Puerta F de 93 × 200 con posición y bisagra estimadas. Ventana C de 120 × 120 desde 84, márgenes laterales de 31 y superior de 51 derivados frente a 35 y 46 aproximados. Bloques B de 158 × 17 con ubicación estimada. |
| Montaje | Riel D aprobado. Las alturas del nicho, el montaje y las instalaciones son aproximaciones. Revisa escritorio, espejo, librero y luminarias en sitio. |

La cama y el ropero se desbloquean de forma explícita en sus propiedades. **Medidas y avisos → Ajustar estimaciones** modifica puerta, bloques, eje de trabe y alturas del nicho por escenario. El perímetro queda fijo. La ubicación actual del espejo invade el giro provisional y la lámpara reduce a 24 cm el acceso frontal a una parte de la credenza. Son comprobaciones del modelo, pendientes de medición.

## Código y comprobaciones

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
