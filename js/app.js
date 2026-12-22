import { configureViewer } from "./visor.js";

const find = (id) => document.getElementById(id);
const search = find("busqueda");
const table = find("tabla-protocolos");
const list = find("documentos");
const total = find("total");
const status = find("estado");
const retry = find("reintentar");
const template = find("fila-protocolo");
const openViewer = configureViewer(find);
const dateFormat = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeZone: "UTC" });
const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const countLabel = (count) => `${count} ${count === 1 ? "protocolo disponible" : "protocolos disponibles"}`;
const isText = (value) => typeof value === "string" && value.trim() !== "";

let catalog = [];

function parseCatalog(payload) {
  if (!Array.isArray(payload)) throw new Error("Se esperaba una lista de protocolos.");
  const ids = new Set();

  return payload.map((entry) => {
    if (!entry || !["id", "titulo", "servicio"].every((key) => isText(entry[key])) ||
        ["descripcion", "version"].some((key) => entry[key] != null && !isText(entry[key])) ||
        !Array.isArray(entry.palabrasClave) || !entry.palabrasClave.every(isText) || ids.has(entry.id)) {
      throw new Error("El catálogo contiene un registro incompleto o duplicado.");
    }
    const iso = entry.fechaActualizacion;
    const date = new Date(iso);
    if (iso != null && (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso) ||
        Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== iso)) {
      throw new Error("El catálogo contiene una fecha inválida.");
    }
    if (typeof entry.archivo !== "string" ||
        !/^documentos\/(?:[a-z0-9_-]+\/)+[\p{L}\p{M}0-9 ()_-]+\.pdf$/iu.test(entry.archivo)) {
      throw new Error("El catálogo contiene una ruta PDF inválida.");
    }

    ids.add(entry.id);
    const index = normalize([entry.titulo, entry.servicio, entry.descripcion, ...entry.palabrasClave].join(" "));
    return { ...entry, date, index };
  }).sort((a, b) => a.titulo.localeCompare(b.titulo, "es-AR"));
}

function createRow(entry) {
  const row = template.content.cloneNode(true);
  const consult = row.querySelector("button");
  consult.textContent = entry.titulo;
  row.querySelector(".service-column").textContent = entry.servicio;
  const mobileService = row.querySelector(".mobile-service");
  mobileService.hidden = entry.servicio === entry.titulo;
  mobileService.textContent = entry.servicio;
  const description = row.querySelector(".description");
  description.hidden = !entry.descripcion;
  description.textContent = entry.descripcion ?? "";
  const time = row.querySelector("time");
  time.parentElement.hidden = !entry.fechaActualizacion;
  if (entry.fechaActualizacion) {
    time.dateTime = entry.fechaActualizacion;
    time.textContent = dateFormat.format(entry.date);
  }
  const version = row.querySelector(".version");
  version.hidden = !entry.version;
  if (entry.version) version.textContent = `Versión ${entry.version}`;
  row.querySelector(".metadata").hidden = !entry.fechaActualizacion && !entry.version;

  consult.setAttribute("aria-label", `Consultar protocolo: ${entry.titulo}`);
  consult.addEventListener("click", () => openViewer(entry, consult));
  const download = row.querySelector("a");
  download.href = entry.archivo;
  download.setAttribute("aria-label", `Descargar PDF: ${entry.titulo}`);
  return row;
}

function render() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const matches = catalog.filter((entry) =>
    terms.every((term) => entry.index.includes(term))
  );

  const rows = document.createDocumentFragment();
  matches.forEach((entry) => rows.append(createRow(entry)));
  list.replaceChildren(rows);
  table.hidden = matches.length === 0;

  if (catalog.length === 0) {
    status.textContent = "Todavía no hay protocolos publicados.";
  } else if (matches.length === 0) {
    status.textContent = "No hay coincidencias. Probá con otro título, servicio o palabra clave.";
  } else {
    status.textContent = `${matches.length} de ${catalog.length} ${catalog.length === 1 ? "protocolo" : "protocolos"}`;
  }
}

async function loadCatalog() {
  const wasRetry = !retry.hidden;
  retry.hidden = true;
  status.textContent = "Cargando catálogo…";

  try {
    const response = await fetch("./data/protocolos.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    catalog = parseCatalog(await response.json());
    total.textContent = countLabel(catalog.length);
    total.hidden = false;
    search.disabled = false;
    render();
    if (wasRetry) search.focus();
  } catch (error) {
    console.error("Error al cargar el catálogo.", error);
    status.textContent = "No se pudo cargar el catálogo. Volvé a intentarlo.";
    retry.hidden = false;
    if (wasRetry) retry.focus();
  }
}

search.addEventListener("input", render);
retry.addEventListener("click", loadCatalog);
loadCatalog();
