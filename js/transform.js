// js/transform.js
// Transformación a filas de VISTA PREVIA (TEXTO)

const TransformModule = (function () {

  function buildPreviewRowsText(rowsVet, opts) {
    const out = [];

    for (const r of rowsVet) {
      if (!r.TUBO && !r.IDENTIFICACION && !r.CATEGORIA) continue;

      out.push({
        tubo: r.TUBO,                          // editable (normalizado)
        animalTxt: opts.tipoAnimalMuestreado,  // fijo
        tipoIdTxt: opts.tipoIdentificacion,    // editable (texto)
        identificador: r.IDENTIFICACION,       // editable (normalizado)
        categoriaTxt: r.CATEGORIA,             // editable (texto normalizado)
        edadTxt: opts.edad,                    // editable (texto humano)
        fechaVac: "",                          // editable
        observ: ""                             // editable
      });
    }

    return out;
  }

  return {
    buildPreviewRowsText
  };
})();