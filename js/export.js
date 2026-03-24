// js/export.js
// Exporta a Excel SIGATM usando códigos reales

const ExportModule = (function () {

  const HEADERS = [
    "Método recolección",
    "Cantidad Recolección",
    "Numero tubo / muestra",
    "Código de Animal muestreado",
    "Código de Tipo Identificación",
    "Identificador",
    "Código de Categoría",
    "Código de Edad",
    "Fecha Vacunación",
    "Observaciones"
  ];

  function buildSIGATMExport(previewRows, especie) {
    // Construimos filas con códigos
    const out = previewRows.map(r => ({
      "Método recolección": 1,
      "Cantidad Recolección": 1,
      "Numero tubo / muestra": r.tubo,
      "Código de Animal muestreado": CodesModule.getCodigoAnimal(r.animalTxt) ?? "",
      "Código de Tipo Identificación": CodesModule.getCodigoTipoId(r.tipoIdTxt) ?? "",
      "Identificador": r.identificador,
      "Código de Categoría": CodesModule.getCodigoCategoria(especie, r.categoriaTxt) ?? "",
      "Código de Edad": CodesModule.getCodigoEdad(especie, r.edadTxt) ?? "",
      "Fecha Vacunación": r.fechaVac ?? "",
      "Observaciones": r.observ ?? ""
    }));

    return { headers: HEADERS, rows: out };
  }

  function downloadSIGATMExcel(previewRows, especie, filenameBase) {
    const { headers, rows } = buildSIGATMExport(previewRows, especie);

    // worksheet
    const ws = XLSX.utils.json_to_sheet(rows, { header: headers });

    // (opcional) asegurar orden columnas exacto
    XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A1" });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SIGATM");

    const safeName = (filenameBase || "SIGATM").replace(/[\\/:*?"<>|]/g, "-");
    XLSX.writeFile(wb, `${safeName}.xlsx`);
  }

  return {
    downloadSIGATMExcel
  };
})();