import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createWorkerConverter } from "@matbee/libreoffice-converter/server";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "dist");
const folder = "documentos/protocolos";
const metadata = JSON.parse(await readFile(path.join(root, "data/protocolos.json"), "utf8"));
const byFile = new Map(metadata.map(entry => [entry.archivo, entry]));
const catalog = [];
const documents = new Map();

for (const file of await readdir(path.join(root, folder), { withFileTypes: true })) {
  if (!file.isFile() || /^[.~]/.test(file.name)) continue;
  const { name, ext } = path.parse(file.name);
  const format = ext.slice(1).toLowerCase();
  if (format !== "pdf" && format !== "docx") continue;
  const key = name.normalize("NFC").toLowerCase();
  const pair = documents.get(key) ?? {};
  if (pair[format]) throw new Error(`Hay dos archivos equivalentes: ${pair[format]} y ${file.name}`);
  pair[format] = file.name;
  documents.set(key, pair);
}

await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, folder), { recursive: true });
let converter;
try {
  for (const { pdf, docx } of documents.values()) {
    const stem = path.parse(pdf ?? docx).name;
    const archivo = folder + "/" + (pdf ?? stem + ".pdf");
    const target = path.join(output, archivo);
    if (pdf) {
      await cp(path.join(root, archivo), target);
    } else {
      console.log(`Convirtiendo ${docx}`);
      converter ??= await createWorkerConverter({
        wasmPath: fileURLToPath(new URL("../wasm/", import.meta.resolve("@matbee/libreoffice-converter/server")))
      });
      const input = await readFile(path.join(root, folder, docx));
      const result = await converter.convert(input, { outputFormat: "pdf" }, docx);
      await writeFile(target, result.data);
    }
    const titulo = stem.replace(/^protocolo[\s_-]+/i, "").replace(/_/g, " ").trim() || stem;
    catalog.push(byFile.get(archivo) ?? {
      id: archivo, titulo, servicio: "Sin especificar", palabrasClave: [], archivo
    });
  }
} finally {
  await converter?.destroy();
}
catalog.sort((a, b) => a.titulo.localeCompare(b.titulo, "es-AR"));
for (const asset of ["index.html", "css", "js", "assets"]) {
  await cp(path.join(root, asset), path.join(output, asset), { recursive: true });
}
await mkdir(path.join(output, "data"), { recursive: true });
await writeFile(path.join(output, "data/protocolos.json"), JSON.stringify(catalog, null, 2) + "\n");
console.log(`Catálogo generado con ${catalog.length} protocolos.`);
