# Moon Database Client

Cliente de bases de datos **nativo para Windows**, hecho en Rust, con **app para Android**. Trabaja con **MySQL, MariaDB y PostgreSQL**, locales o remotos (con TLS), sin instalar nada: un solo `.exe`.

Nace para reemplazar la extensión de VSCode «Database Client» y poder trabajar desde cualquier editor sin abrir VSCode: conexiones guardadas, árbol de objetos, hojas SQL con autocompletado de tus tablas y columnas, y tablas editables que se guardan con **Ctrl + S**.

> Este repositorio solo publica las versiones compiladas y su página. El código fuente es privado.

**[Página de presentación](https://max-power-7.github.io/moon-database-client-releases/)**, con las funciones, la instalación y las descargas de los dos programas.

## Descargar

- **Windows** (10 u 11 de 64 bits): entra a [**Releases**](../../releases/latest), descarga `MoonDatabaseClient.exe` y ejecútalo; no necesita instalación.
- **Android** (7.0 o posterior): descarga [`MoonDatabaseClient-1.3.1.apk`](../../releases/download/android-v1.3.1/MoonDatabaseClient-1.3.1.apk) en el teléfono, ábrelo y permite la instalación. Las versiones siguientes se avisan dentro de la app.

En Windows, tus datos (conexiones, historial, consultas guardadas y ajustes) quedan en `%APPDATA%\MoonDatabaseClient\`. Las contraseñas van al Administrador de credenciales de Windows, nunca a un archivo. En Android todo queda en la carpeta privada de la app, y las contraseñas, cifradas con el almacén de llaves del teléfono.

En los dos puedes activar un **bloqueo con PIN** (en Android, también con huella): pide el PIN al abrir, vuelve a pedirlo después de un rato y deja las contraseñas cifradas con él. El PIN no se puede recuperar: si lo olvidas, se restablece borrando lo que Moon guarda en ese equipo, sin tocar tus bases de datos. El historial, las consultas y los datos de conexión que no son la contraseña no se cifran.

## Capturas

![Script con sentencias aprobadas, una con error y una sin ejecutar, y una carpeta de scripts en el árbol](capturas/marcas.png)

Una carpeta de scripts abierta en el árbol y el resultado de cada sentencia en su línea.

![Diagrama ER de una base de 41 tablas con las relaciones en tubería](capturas/diagrama-grande.png)

Diagrama ER de una base de 41 tablas y 75 llaves foráneas, con las relaciones en tubería (datos de prueba).

| | |
| --- | --- |
| ![Diagrama entidad-relación de una tabla con sus vecinas](capturas/diagrama-er.png) | ![Detalle de una fila con todos sus campos](capturas/detalle-de-fila.png) |
| ER de una tabla y sus relaciones | Detalle de fila y consulta en varias líneas |
| ![DDL coloreado en el diseñador de tablas](capturas/ddl-coloreado.png) | ![Vista previa de datos de prueba con el tema Día](capturas/datos-de-prueba.png) |
| Diseñador con el DDL coloreado | Datos de prueba con el tema Día |

## En Android

| | | | |
| --- | --- | --- | --- |
| ![Explorador de una base con sus tablas](capturas/android-explorador.png) | ![Tabla editable con sus filas](capturas/android-tabla.png) | ![Hoja SQL con su resultado](capturas/android-hoja.png) | ![Diagrama ER de una tabla](capturas/android-diagrama.png) |

El mismo núcleo del programa de Windows, adaptado al teléfono: conexiones con TLS y marca de producción, explorador, hojas SQL con sugerencias, barra de símbolos sobre el teclado y ✓ o ✕ en cada sentencia ejecutada, líneas de color entre paréntesis, buscar y reemplazar, ejecución paso a paso, carpetas de scripts con búsqueda en todos los archivos y vista previa de los `.md`, pestañas fijas, tablas y resultados editables, diseñador de tablas, diagrama ER, datos de prueba, dump, importar, exportar, documento de la base y gestor del servidor. Se conecta directo a tu servidor, sin cuenta ni intermediarios, y puede importar las conexiones de Windows (sin contraseñas). No incluye lo que depende de una PC: ventanas propias, varios cursores, plegar bloques, terminal y atajos de teclado.

## Qué hace en Windows

- **Conexiones** en carpetas que creas y ordenas arrastrando, con prueba antes de guardar y URL pegada (`mysql://…`, `postgres://…`). Una conexión o base marcada como **producción** pide confirmación antes de modificar datos o estructura.
- **Bloqueo con PIN** al abrir, con **Ctrl + Shift + L** y tras un rato sin uso, sin cortar consultas ni perder hojas; cifra las contraseñas guardadas y hace esperar tras varios intentos fallidos.
- **Árbol** cuyo botón SELECT abre la tabla ya consultada, que se maneja también con el teclado (flechas, Enter, Inicio y Fin), con bases, esquemas, tablas, vistas, procedimientos, funciones y triggers, hasta columnas, índices y triggers de cada tabla. Cada carpeta tiene un **«+»** que abre el diseñador de tablas o una plantilla lista para crear una vista, un procedimiento, una función o un trigger; la conexión ofrece **Nueva base de datos**.
- **Seguridad**: los usuarios de cada conexión (`usuario@host` en MySQL y MariaDB, roles en PostgreSQL), con sus permisos a un clic y una plantilla para crear uno nuevo.
- **Abrir terminal**: una consola con `mysql` o `psql` ya conectado a la base, sin poner la contraseña en la línea de órdenes.
- **Sin ratón**: Tab recorre los botones en orden con un borde de foco, **F6** salta entre el árbol, las pestañas, el contenido, los resultados y la barra de estado, **Ctrl + 1…8** va a un panel como en VSCode y **Alt + 1…9**, a la pestaña en esa posición.
- **Hojas SQL** con colores, **autocompletado** de tablas y columnas (también de otras bases y tras un alias), **Ctrl + }** o **Ctrl + /** para comentar líneas, ejecución de la selección, la sentencia del cursor o toda la hoja, y consultas guardadas.
- **Editor al estilo VSCode**: números de línea, cursor animado, **formateo** con **Shift + Alt + F**, **errores de sintaxis subrayados** mientras escribes, copiar y mover líneas, RePág y AvPág, pares que se cierran solos, botones **«Ejecutar | Seleccionar»** sobre cada sentencia y atajos como **Ctrl + C** de la línea entera, **Ctrl + D** y **Ctrl + ] / [**. Puede copiar la letra, el cursor y la sangría de tu VSCode, y usar **tus fuentes instaladas** (por ejemplo, Cascadia Code, con sus ligaduras) en el código y en la interfaz.
- **Formateo a tu gusto**: lo corto en una línea y lo largo partido por cláusulas, con opciones como las de Prettier (ancho de línea, sangría, mayúsculas, comas, condiciones…) y una muestra que cambia al tocarlas.
- **Configuración en un archivo**: exporta todos los ajustes y las conexiones (sin contraseñas) a un `settings.json` e impórtalos en otra PC.
- **Nada se pierde al cerrar**: un script sin guardar ofrece guardarlo antes de cerrarse, y el clic derecho de su pestaña tiene «Guardar» y «Guardar como…».
- **Resultados como tablas**: cada resultado de un `SELECT` se ve como la pestaña de una tabla, con sus secciones, su consulta (que cambias sin tocar el script), páginas, orden y filtros por columna resueltos en el servidor; si lee de una sola tabla con llave primaria, lo editas ahí mismo y **Ctrl + S** guarda. El panel de resultados se cierra con su ✕ o se arrastra por su asa a otro grupo, a un borde o a una ventana propia.
- **Resultados en paneles divididos**: **Ctrl + Shift + D** (o el clic derecho en la lista de resultados) muestra todos los de un script, o los que marques con Ctrl + clic, repartidos por la pantalla. Si son muchos, varios comparten un panel para que todo se lea; **Ctrl + Shift + M** los acomoda de otra forma.
- **Paneles**: arrastra una pestaña al borde de otra para dividir el área lado a lado o una encima de otra, como en VSCode; cada panel con su tira y un divisor que se arrastra. La división vuelve al reabrir el programa.
- **Grupos de pestañas** con nombre y color, como en un navegador: **Alt + G** agrupa, un clic en el nombre pliega y arrastrarlo mueve el grupo entero.
- **Selección de varias pestañas** con **Ctrl + clic** y **Ctrl + Shift + clic**, para cerrarlas, moverlas o agruparlas juntas.
- **Ajustes por secciones** y **atajos que se cambian**: todas las teclas en una lista con buscador, con aviso si una combinación ya se usa.
- **Pestañas y ventanas**: reordénalas arrastrándolas o suéltalas fuera para abrirlas en una ventana propia (por ejemplo, en otro monitor); al cerrarla vuelven a la principal. Con muchas abiertas, la tira se desplaza sola hasta la activa.
- **Buscar y reemplazar** en el editor con **Ctrl + F** y **Ctrl + H**: mayúsculas, palabra completa, expresiones regulares y solo en lo elegido.
- **Buscar en todo** con **Ctrl + Shift + F**: las hojas abiertas y los archivos de tus carpetas.
- **Varios cursores** (Alt + clic, Ctrl + Alt + ↑ / ↓, Ctrl + D), plegar bloques, editor dividido, comentario de bloque y selección que se amplía.
- **Recorrer un script**: **F9** ejecuta y pasa a la siguiente, **Alt + Enter** va de la sentencia a su resultado, **Alt + F8** a la que falló y **F12** abre la tabla bajo el cursor.
- **Paleta** con todas las acciones (**Ctrl + Shift + P**), lista de sentencias, volver al lugar anterior y pestañas fijadas.
- **Vista previa de archivos `.md`**: tablas, tareas, imágenes y el SQL en colores.
- **Moverse sin ratón entre lo abierto**: **Ctrl + P** busca entre las pestañas y los archivos de tus carpetas, **Ctrl + Shift + T** reabre la última cerrada y, en los resultados, **Ctrl + Tab**, **Alt + 1…9** y **Ctrl + RePág / AvPág** pasan de uno a otro.
- **✓ y ✕ en cada sentencia**: al ejecutar, cada una queda en verde con su tiempo o en rojo con su error. Se detiene en la primera que falla.
- **SQL fácil de leer**: comentarios destacados (`!`, `?`, `TODO`, `*`, `//`), paréntesis de colores por nivel, líneas que unen cada par y sangría de colores. Cada uno se puede apagar.
- **Elegir, copiar y buscar en los resultados**: parte del texto de una celda, una celda, varias o todas (**Ctrl + A**), también en el detalle de una fila, y los **nombres de las columnas** con un clic; **Ctrl + F** busca sin distinguir mayúsculas ni tildes, también en los nombres de las filas desplegadas.
- **Carpetas de scripts**: abre una carpeta de la PC en el árbol y recorre sus `.sql`; los demás archivos de texto se ven en solo lectura.
- **Archivos .sql**: ábrelos con **Ctrl + O** o arrástralos a la ventana; se guardan con sus saltos de línea originales.
- **Sesión**: al cerrar y volver a abrir vuelven tus pestañas (también las hojas sin guardar), el árbol desplegado y la ventana como estaba.
- **Tablas editables**: consulta editable en varias líneas, paginación numerada, detalle de cada fila, «ver fila relacionada» en las llaves foráneas, formulario para insertar, **casillas para marcar filas** y borrarlas juntas, orden con la flecha de cada columna, una **lupa para elegir las columnas** que se ven y un **filtro por valores** con casillas en cada columna, que filtra la página o agrega la condición a la consulta. **Ctrl + S** guarda todo en una transacción: si algo falla, no se guarda nada.
- **Secciones de una tabla**: Propiedades, Datos, ER, Datos de prueba, JSON e Historial.
- **Diseñador de tablas**: DDL, columnas, llaves foráneas, índices, triggers y checks, con el `ALTER` o el `CREATE TABLE` a la vista antes de aplicarlo.
- **Diagrama ER** de una base o de una tabla, legible aunque la base sea grande: tablas ordenadas para que las líneas se crucen poco, tablas sueltas aparte y relaciones **en tubería** (un tronco por tabla referenciada) o en curvas. Con «Copiar como Mermaid».
- **Datos de prueba** que respetan tipos, enum, CHECK, únicos y llaves foráneas.
- **Dump** e **Import SQL**, **importar CSV o JSON** y **exportar** a CSV, Excel (XLSX), JSON, SQL o Markdown.
- **Generar documento** de la estructura de una base (HTML o Markdown).
- **Gestor del servidor**: estado, variables y procesos, con cancelar consulta o terminar conexión.
- **20 temas** de interfaz (17 oscuros y 3 claros) y **11 temas** para el código, por separado; un solo zoom para toda la ventana con **Ctrl + + / − / 0**, ajustes que se aplican al momento y pantalla completa con **F11**.

## Atajos

Son los de fábrica: se cambian en Ajustes → Atajos de teclado.

| Atajo | Acción |
| --- | --- |
| Ctrl + Enter | Ejecutar la selección o la sentencia del cursor (en una tabla, aplicar la consulta) |
| Ctrl + Shift + Enter | Ejecutar toda la hoja |
| Ctrl + Espacio | Sugerencias |
| Ctrl + } o Ctrl + / | Comentar o descomentar líneas |
| Shift + Alt + F | Formatear el SQL |
| Shift + Alt + ↑ / ↓ · Alt + ↑ / ↓ | Copiar la línea · moverla |
| Ctrl + C / Ctrl + X sin selección | Copiar o cortar la línea entera |
| Ctrl + D · Ctrl + F2 | Sumar la siguiente aparición · todas |
| Alt + clic · Ctrl + Alt + ↑ / ↓ | Sumar otro cursor |
| Ctrl + Shift + P · Ctrl + P | Paleta de acciones · ir a una pestaña o un archivo |
| Ctrl + Shift + F | Buscar en todo |
| Ctrl + G · Ctrl + Shift + G | Ir a una línea · lista de sentencias |
| Alt + ← / → | Volver al lugar anterior o avanzar |
| F9 · Shift + F9 | Ejecutar y avanzar · hasta el final |
| Alt + Enter · Alt + F8 | Sentencia y resultado · la que falló |
| F12 o Ctrl + clic | Abrir la tabla bajo el cursor |
| Ctrl + J | Mostrar u ocultar los resultados |
| Ctrl + Shift + V | Vista previa de un `.md` |
| RePág / AvPág en las sugerencias | Saltar una página de la lista |
| Ctrl + + / − / 0 o Ctrl + rueda | Zoom de toda la ventana, código incluido |
| Ctrl + O | Abrir un archivo .sql |
| Ctrl + Shift + O | Abrir una carpeta con scripts |
| Ctrl + C · Ctrl + Shift + C en los resultados | Copiar lo elegido · con los títulos |
| Ctrl + A · Ctrl + F en los resultados | Elegir todo · buscar |
| Ctrl + , | Ajustes |
| Ctrl + B o Alt + B | Mostrar u ocultar el panel |
| Ctrl + 1 … 8 · Alt + 1 … 9 | Ir al panel · a la pestaña en esa posición |
| Ctrl + clic · Ctrl + Shift + clic en las pestañas | Sumar una a la selección · seleccionar hasta ahí |
| Alt + G | Agrupar las pestañas seleccionadas |
| Ctrl + Shift + D · Ctrl + Shift + M | Resultados en paneles divididos · acomodarlos de otra forma |
| F6 / Shift + F6 | Pasar a la región siguiente o anterior |
| Tab / Shift + Tab | Recorrer los botones y campos |
| Ctrl + Shift + L | Bloquear Moon (con un PIN creado) |
| F1 | Todos los atajos |
| Ctrl + S | Guardar los cambios de la tabla, del resultado o de la hoja |
| F2 o doble clic | Editar una celda |
| F5 | Volver a leer la página |

## Créditos

Idea y desarrollo: **Jean Paul Luna Flores**.
Con Claude Code · Claude Fable 5.2, Claude Opus 5.5 y Claude Opus 5.6 (Anthropic).
