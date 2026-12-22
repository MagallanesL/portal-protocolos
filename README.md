# Portal de Protocolos Institucionales

Catálogo público de la Maternidad Provincial de Villa Mercedes. El proyecto usa HTML, CSS, JavaScript y archivos estáticos. Presenta los documentos de `documentos/protocolos/` por título en orden alfabético. La marca del encabezado es provisional.

## Ejecutar localmente

Desde la raíz del repositorio, con Python 3 disponible:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abrí http://127.0.0.1:8000. El catálogo se obtiene por HTTP, por lo que hay que usar el servidor local al probarlo.

## Publicar o actualizar un protocolo

1. Colocá el PDF aprobado para difusión pública en `documentos/protocolos/`. Si el original es Word, exportalo a PDF y revisá el resultado. Si reemplazás un PDF publicado, usá un nombre nuevo con la versión para evitar copias en caché.
2. Editá `data/protocolos.json` en UTF-8. Cada registro tiene `id` único, `titulo`, `servicio`, `palabrasClave` como lista de textos y `archivo` como ruta relativa al PDF. Cuando estén confirmadas, podés incluir la descripción (`descripcion`), la fecha de actualización (`fechaActualizacion` en formato `AAAA-MM-DD`) y la versión (`version` como texto).
3. Revisá el catálogo local. Buscá por título o servicio, abrí el visor y verificá la descarga. Cada registro del JSON genera una fila en la tabla.
4. Hacé commit y push a GitHub. Vercel desplegará los cambios cuando el repositorio esté conectado.

Los archivos del sitio y sus metadatos se sirven públicamente. Revisá el contenido y los metadatos antes de subirlos y publicá únicamente material autorizado, sin datos de pacientes. Para incorporar un logo oficial, reemplazá `assets/logos/marca.svg` o actualizá la ruta de la imagen del encabezado.

## Configurar GitHub y Vercel

Creá un repositorio vacío en GitHub, agregalo como remoto `origin` y subí la rama `main`. Si estás trabajando desde una copia sin Git, inicializala con `git init -b main` antes del primer commit.

Importá el repositorio en Vercel con el preset **Other** y la raíz del repositorio como directorio del proyecto. `vercel.json` configura la salida en la raíz y omite los comandos de instalación y compilación. Definí `main` como rama de producción y comprobá desde una sesión sin iniciar que el portal sea público. [Configuración de proyectos en Vercel](https://vercel.com/docs/project-configuration/vercel-json)

Para revertir una actualización, revertí el commit en Git y subí la reversión a `main`. Verificá que el despliegue resultante sirva la versión esperada.

## Visor y verificación

El visor integrado usa el lector PDF del navegador. En dispositivos de entrada táctil o navegadores que reportan no tener lector PDF, ofrece abrir el archivo en otra pestaña y descargarlo. El control de pantalla completa se ofrece donde existe soporte de la API.

Prueba manual: buscá `NEONATOLOGIA`, probá una búsqueda sin resultados y borrá el texto para volver al catálogo completo. Abrí un documento y comprobá la vista previa, las acciones y el regreso del foco al título del protocolo. Repetí con un dispositivo táctil y con el catálogo sin conexión o inaccesible.
