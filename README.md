# Portal de Protocolos Institucionales

Catálogo público de la Maternidad Provincial de Villa Mercedes. El proyecto usa HTML, CSS, JavaScript y archivos estáticos. Presenta los documentos de `documentos/protocolos/` por título en orden alfabético. La marca del encabezado es provisional.

## Ejecutar localmente

Desde la raíz del repositorio, con Node.js 22 o posterior y Python 3 disponibles:

```sh
npm ci --ignore-scripts
node scripts/generar-sitio.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Abrí http://127.0.0.1:8000. Para reflejar cambios locales, volvé a generar el sitio.

## Publicar o actualizar un protocolo

En GitHub, abrí `documentos/protocolos/` en la rama `main`, elegí **Add file → Upload files**, arrastrá los PDF o Word (`.docx`) y confirmá con **Commit changes**. Si trabajás desde una copia local, agregá los archivos a esa misma carpeta y subí el commit a `main`.

Vercel detecta el cambio, convierte los DOCX a PDF y genera la tabla alfabética en cada despliegue. El título sale del nombre del archivo. Los nuevos protocolos se pueden buscar, consultar y descargar. Si la conversión falla, falla el despliegue y continúa disponible la publicación anterior.

Si hay un DOCX y un PDF con el mismo nombre base, el portal usa el PDF y muestra una sola fila. Para actualizar a partir del Word en ese caso, quitá el PDF anterior en el mismo commit o reemplazalo por la nueva versión. Para retirar el protocolo, eliminá ambos archivos. La carpeta publicada en Vercel contiene los PDF; los originales que subas al repositorio también son accesibles desde GitHub según la visibilidad del repositorio.

**Datos opcionales.** Las fichas existentes conservan sus títulos, servicios, palabras clave y descripciones. Para personalizar una nueva, agregá una entrada en `data/protocolos.json` siguiendo el formato existente. El campo `archivo` debe coincidir con la ruta del PDF. Cuando no hay ficha, el portal muestra el nombre del archivo y el servicio «Sin especificar».

Los archivos del sitio y sus metadatos se sirven públicamente. Revisá el contenido y los metadatos antes de subirlos y publicá únicamente material autorizado, sin datos de pacientes. Para incorporar un logo oficial, reemplazá `assets/logos/marca.svg` o actualizá la ruta de la imagen del encabezado.

## Configurar GitHub y Vercel

Creá un repositorio vacío en GitHub, agregalo como remoto `origin` y subí la rama `main`. Si estás trabajando desde una copia sin Git, inicializala con `git init -b main` antes del primer commit.

Importá el repositorio en Vercel con el preset **Other** y la raíz del repositorio como directorio del proyecto. `vercel.json` ejecuta el generador y publica la carpeta `dist/`. Definí `main` como rama de producción y comprobá desde una sesión sin iniciar que el portal sea público. [Configuración de proyectos en Vercel](https://vercel.com/docs/project-configuration/vercel-json)

Para revertir una actualización, revertí el commit en Git y subí la reversión a `main`. Verificá que el despliegue resultante sirva la versión esperada.

## Visor y verificación

El visor integrado usa el lector PDF del navegador. En dispositivos de entrada táctil o navegadores que reportan no tener lector PDF, ofrece abrir el archivo en otra pestaña y descargarlo. El control de pantalla completa se ofrece donde existe soporte de la API.

Prueba manual: buscá `NEONATOLOGIA`, probá una búsqueda sin resultados y borrá el texto para volver al catálogo completo. Abrí un documento y comprobá la vista previa, las acciones y el regreso del foco al título del protocolo. Repetí con un dispositivo táctil y con el catálogo sin conexión o inaccesible.
