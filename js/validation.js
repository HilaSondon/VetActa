// js/validation.js
// Validaciones para la vista previa (errores por celda)

const ValidationModule = (function () {

  function validateDateLoose(v) {
    if (!v) return true; // vacío permitido

    const s = String(v).trim();

    // Aceptamos DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return true;

    // Aceptamos YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return true;

    return false;
  }

  /**
   * Valida las filas editables
   * @param {Array} previewRows
   * @param {String} especie
   * @returns {{ ok: boolean, cellErrors: Object, rowErrors: Array }}
   */
  function validatePreview(previewRows, especie) {
    const cellErrors = {}; // key: "rowIndex:field" => "mensaje"
    const rowErrors = [];

    const seenTubo = new Map(); // tubo => firstRow
    const seenId = new Map();   // identificador => firstRow

    function setCellError(i, field, msg) {
      cellErrors[`${i}:${field}`] = msg;
    }

    previewRows.forEach((r, i) => {
      const errs = [];

      // Requeridos
      if (!r.tubo) {
        setCellError(i, "tubo", "Tubo vacío");
        errs.push("Tubo vacío");
      }

      if (!r.identificador) {
        setCellError(i, "identificador", "Identificador vacío");
        errs.push("Identificador vacío");
      }

      // Duplicados
      if (r.tubo) {
        if (seenTubo.has(r.tubo)) {
          setCellError(i, "tubo", "Tubo repetido");
          // también marcar el primero, por si lo querés bien claro
          const first = seenTubo.get(r.tubo);
          setCellError(first, "tubo", "Tubo repetido");
          errs.push("Tubo repetido");
        } else {
          seenTubo.set(r.tubo, i);
        }
      }

      if (r.identificador) {
        if (seenId.has(r.identificador)) {
          setCellError(i, "identificador", "Identificador repetido");
          const first = seenId.get(r.identificador);
          setCellError(first, "identificador", "Identificador repetido");
          errs.push("Identificador repetido");
        } else {
          seenId.set(r.identificador, i);
        }
      }

      // Códigos válidos (aunque muestre texto)
      const codAnimal = CodesModule.getCodigoAnimal(r.animalTxt);
      if (!codAnimal) {
        setCellError(i, "animalTxt", "Animal muestreado inválido");
        errs.push("Animal muestreado inválido");
      }

      const codTipoId = CodesModule.getCodigoTipoId(r.tipoIdTxt);
      if (!codTipoId) {
        setCellError(i, "tipoIdTxt", "Tipo identificación inválido");
        errs.push("Tipo identificación inválido");
      }

      const codCat = CodesModule.getCodigoCategoria(especie, r.categoriaTxt);
      if (!codCat) {
        setCellError(i, "categoriaTxt", "Categoría inválida para especie");
        errs.push("Categoría inválida para especie");
      }

      const codEdad = CodesModule.getCodigoEdad(especie, r.edadTxt);
      if (!codEdad) {
        setCellError(i, "edadTxt", "Edad inválida para especie");
        errs.push("Edad inválida para especie");
      }

      // Fecha vacunación (opcional, pero si está debe tener formato)
      if (!validateDateLoose(r.fechaVac)) {
        setCellError(i, "fechaVac", "Fecha inválida (usar DD/MM/AAAA o AAAA-MM-DD)");
        errs.push("Fecha inválida");
      }

      if (errs.length) rowErrors.push({ rowIndex: i, messages: errs });
    });

    return {
      ok: Object.keys(cellErrors).length === 0,
      cellErrors,
      rowErrors
    };
  }

  return {
    validatePreview
  };
})();