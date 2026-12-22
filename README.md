# Moon Database Client

Cliente de bases de datos **nativo para Windows**, hecho en Rust. Trabaja con **MySQL, MariaDB y PostgreSQL**, locales o remotos (con TLS), sin instalar nada: un solo `.exe`.

Nace para reemplazar la extensión de VSCode «Database Client» y poder trabajar desde cualquier editor sin abrir VSCode: conexiones guardadas, árbol de objetos, hojas SQL con autocompletado de tus tablas y columnas, y tablas editables que se guardan con **Ctrl + S**.

> Este repositorio solo publica las versiones compiladas. El código fuente es privado.

## Descargar

Entra a [**Releases**](../../releases/latest), descarga `MoonDatabaseClient.exe` y ejecútalo; no necesita instalación. Windows 10 u 11 de 64 bits.

Tus datos (conexiones, historial, consultas guardadas y ajustes) quedan en `%APPDATA%\MoonDatabaseClient\`. Las contraseñas van al Administrador de credenciales de Windows, nunca a un archivo.

## Capturas

![Diagrama ER de una base de 41 tablas con las relaciones en tubería](capturas/diagrama-grande.png)

Diagrama ER de una base de 41 tablas y 75 llaves foráneas, con las relaciones en tubería (datos de prueba).

| | |
| --- | --- |
| ![Diagrama entidad-relación de una tabla con sus vecinas](capturas/diagrama-er.png) | ![Detalle de una fila con todos sus campos](capturas/detalle-de-fila.png) |
| ER de una tabla y sus relaciones | Detalle de fila y consulta en varias líneas |
| ![DDL coloreado en el diseñador de tablas](capturas/ddl-coloreado.png) | ![Vista previa de datos de prueba con el tema Día](capturas/datos-de-prueba.png) |
| Diseñador con el DDL coloreado | Datos de prueba con el tema Día |

## Qué hace

- **Conexiones** agrupadas, con prueba antes de guardar y URL pegada (`mysql://…`, `postgres://…`). Una conexión o base marcada como **producción** pide confirmación antes de modificar datos o estructura.
- **Árbol** cuyo botón SELECT abre la tabla ya consultada, que se maneja también con el teclado (flechas, Enter, Inicio y Fin), con bases, esquemas, tablas, vistas, procedimientos, funciones y triggers, hasta columnas, índices y triggers de cada tabla. Cada carpeta tiene un **«+»** que abre el diseñador de tablas o una plantilla lista para crear una vista, un procedimiento, una función o un trigger; la conexión ofrece **Nueva base de datos**.
- **Seguridad**: los usuarios de cada conexión (`usuario@host` en MySQL y MariaDB, roles en PostgreSQL), con sus permisos a un clic y una plantilla para crear uno nuevo.
- **Abrir terminal**: una consola con `mysql` o `psql` ya conectado a la base, sin poner la contraseña en la línea de órdenes.
- **Sin ratón**: Tab recorre los botones en orden con un borde de foco, **F6** salta entre el árbol, las pestañas, el contenido, los resultados y la barra de estado, y **Ctrl + 1…9** va a la pestaña en esa posición.
- **Hojas SQL** con colores, **autocompletado** de tablas y columnas (también de otras bases y tras un alias), **Ctrl + }** o **Ctrl + /** para comentar líneas, ejecución de la selección, la sentencia del cursor o toda la hoja, y consultas guardadas.
- **Editor al estilo VSCode**: números de línea, cursor animado, **formateo** con **Shift + Alt + F**, **errores de sintaxis subrayados** mientras escribes, copiar y mover líneas, RePág y AvPág, pares que se cierran solos, botones **«Ejecutar | Seleccionar»** sobre cada sentencia y atajos como **Ctrl + C** de la línea entera, **Ctrl + D** y **Ctrl + ] / [**. Puede copiar la letra, el cursor y la sangría de tu VSCode, y usar **tus fuentes instaladas** (por ejemplo, Cascadia Code, con sus ligaduras) en el código y en la interfaz.
- **Resultados como tablas**: cada resultado de un `SELECT` se ve como una tabla, con páginas, orden y filtros por columna resueltos en el servidor; si lee de una sola tabla con llave primaria, lo editas ahí mismo y **Ctrl + S** guarda. El panel de resultados se cierra con su ✕ o se arrastra por su asa a otro grupo, a un borde o a una ventana propia.
- **Grupos de pestañas**: arrastra una pestaña al borde de otra para dividir el área lado a lado o una encima de otra, como en VSCode; cada grupo con su tira y un divisor que se arrastra. La división vuelve al reabrir el programa.
- **Pestañas y ventanas**: reordénalas arrastrándolas o suéltalas fuera para abrirlas en una ventana propia (por ejemplo, en otro monitor); al cerrarla vuelven a la principal.
- **Archivos .sql**: ábrelos con **Ctrl + O** o arrástralos a la ventana; se guardan con sus saltos de línea originales.
- **Sesión**: al cerrar y volver a abrir vuelven tus pestañas (también las hojas sin guardar), el árbol desplegado y la ventana como estaba.
- **Tablas editables**: consulta editable en varias líneas, paginación numerada, detalle de cada fila, «ver fila relacionada» en las llaves foráneas, formulario para insertar, **casillas para marcar filas** y borrarlas juntas, orden por columna, una **lupa para elegir las columnas** que se ven y un **filtro por valores** con casillas en cada columna, que filtra la página o agrega la condición a la consulta. **Ctrl + S** guarda todo en una transacción: si algo falla, no se guarda nada.
- **Secciones de una tabla**: Propiedades, Datos, ER, Datos de prueba, JSON e Historial.
- **Diseñador de tablas**: DDL, columnas, llaves foráneas, índices, triggers y checks, con el `ALTER` o el `CREATE TABLE` a la vista antes de aplicarlo.
- **Diagrama ER** de una base o de una tabla, legible aunque la base sea grande: tablas ordenadas para que las líneas se crucen poco, tablas sueltas aparte y relaciones **en tubería** (un tronco por tabla referenciada) o en curvas. Con «Copiar como Mermaid».
- **Datos de prueba** que respetan tipos, enum, CHECK, únicos y llaves foráneas.
- **Dump** e **Import SQL**, **importar CSV o JSON** y **exportar** a CSV, Excel (XLSX), JSON, SQL o Markdown.
- **Generar documento** de la estructura de una base (HTML o Markdown).
- **Gestor del servidor**: estado, variables y procesos, con cancelar consulta o terminar conexión.
- **20 temas** de interfaz (17 oscuros y 3 claros) y **11 temas** para el código, por separado; un solo zoom para toda la ventana con **Ctrl + + / − / 0**, ajustes que se aplican al momento y pantalla completa con **F11**.

## Atajos

| Atajo | Acción |
| --- | --- |
| Ctrl + Enter | Ejecutar la selección o la sentencia del cursor (en una tabla, aplicar la consulta) |
| Ctrl + Shift + Enter | Ejecutar toda la hoja |
| Ctrl + Espacio | Sugerencias |
| Ctrl + } o Ctrl + / | Comentar o descomentar líneas |
| Shift + Alt + F | Formatear el SQL |
| Shift + Alt + ↑ / ↓ · Alt + ↑ / ↓ | Copiar la línea · moverla |
| Ctrl + C / Ctrl + X sin selección | Copiar o cortar la línea entera |
| Ctrl + D | Elegir la palabra y su siguiente aparición |
| RePág / AvPág en las sugerencias | Saltar una página de la lista |
| Ctrl + + / − / 0 o Ctrl + rueda | Zoom de toda la ventana, código incluido |
| Ctrl + O | Abrir un archivo .sql |
| Ctrl + , | Ajustes |
| Alt + B | Mostrar u ocultar el panel |
| Ctrl + 1 … 9 | Ir a la pestaña en esa posición |
| F6 / Shift + F6 | Pasar a la región siguiente o anterior |
| Tab / Shift + Tab | Recorrer los botones y campos |
| F1 | Todos los atajos |
| Ctrl + S | Guardar los cambios de la tabla, del resultado o de la hoja |
| F2 o doble clic | Editar una celda |
| F5 | Volver a leer la página |

## Créditos

Idea y desarrollo: **Jean Paul Luna Flores**.
Con Claude Code · Claude Fable 5.2 y Claude Opus 5.5 (Anthropic).
