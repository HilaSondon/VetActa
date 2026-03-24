// js/excel.js

// Este módulo se encarga SOLO de:
// - Leer el Excel
// - Convertirlo a JSON
// - Normalizar datos

const ExcelModule = (function () {

  // Normaliza texto:
  // - pasa a mayúscula
  // - elimina TODOS los espacios
  function normalize(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .toUpperCase()
      .replace(/\s+/g, ""); // elimina todos los espacios
  }

  async function readExcel(file) {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: "array" });

    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (!rows.length) {
      throw new Error("El Excel no tiene filas.");
    }

    // Validamos que tenga las columnas correctas
    const headers = Object.keys(rows[0]).map(h => h.toUpperCase());

    const required = ["TUBO", "IDENTIFICACION", "CATEGORIA"];

    for (const col of required) {
      if (!headers.includes(col)) {
        throw new Error(`Falta columna obligatoria: ${col}`);
      }
    }

    // Normalizamos cada fila
    const normalizedRows = rows.map(row => ({
      TUBO: normalize(row["TUBO"]),
      IDENTIFICACION: normalize(row["IDENTIFICACION"]),
      CATEGORIA: normalize(row["CATEGORIA"])
    }));

    return normalizedRows;
  }

  return {
    readExcel
  };

})();