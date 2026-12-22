export function configureViewer(find) {
  const dialog = find("visor");
  const surface = find("superficie");
  const title = find("visor-titulo");
  const back = find("volver");
  const fullscreen = find("pantalla");
  const download = find("descarga-visor");
  const openTab = find("pestana");
  const region = find("pdf");
  const status = find("estado-visor");
  const alternative = "Podés abrir el PDF en otra pestaña o descargarlo.";
  let trigger;
  let check;

  back.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    check?.abort();
    if (document.fullscreenElement === surface) document.exitFullscreen().catch(() => {});
    region.replaceChildren();
    region.hidden = true;
    trigger?.focus();
  });

  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === surface) await document.exitFullscreen();
      else await surface.requestFullscreen();
    } catch {
      status.textContent = `No se pudo cambiar a pantalla completa. ${alternative}`;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.textContent = document.fullscreenElement === surface
      ? "Salir de pantalla completa"
      : "Pantalla completa";
  });

  async function embedPdf(entry, signal) {
    try {
      const response = await fetch(entry.archivo, { method: "HEAD", signal });
      const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
      if (!response.ok || mime !== "application/pdf") throw new Error("PDF no disponible");
      if (signal.aborted) return;
      const frame = document.createElement("iframe");
      frame.title = `PDF de ${entry.titulo}`;
      frame.src = entry.archivo;
      frame.addEventListener("load", () => {
        status.textContent = `Si el documento no aparece, ${alternative.charAt(0).toLowerCase() + alternative.slice(1)}`;
      }, { once: true });
      region.append(frame);
      region.hidden = false;
    } catch {
      if (!signal.aborted) status.textContent = `No se pudo cargar la vista previa. ${alternative}`;
    }
  }

  return (entry, button) => {
    trigger = button;
    title.textContent = entry.titulo;
    download.href = entry.archivo;
    openTab.href = entry.archivo;
    fullscreen.hidden = !document.fullscreenEnabled || !surface.requestFullscreen;
    const useNative = navigator.pdfViewerEnabled !== false &&
      !matchMedia("(pointer: coarse)").matches;
    status.textContent = useNative
      ? `Cargando vista previa… ${alternative}`
      : `Abrí el PDF en otra pestaña o descargalo para consultarlo en este dispositivo.`;
    dialog.showModal();

    if (useNative) {
      check = new AbortController();
      embedPdf(entry, check.signal);
    }
  };
}
