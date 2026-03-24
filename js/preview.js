// js/preview.js
// Render tabla editable + permite actualizar errores SIN re-render completo

const PreviewModule = (function () {

  function clearTable(tbl) {
    tbl.innerHTML = "";
  }

  function setMessage(msgEl, text) {
    msgEl.textContent = text;
  }

  function makeTh(text) {
    const th = document.createElement("th");
    th.textContent = text;
    th.style.whiteSpace = "nowrap";
    return th;
  }

  function makeTd() {
    const td = document.createElement("td");
    td.style.verticalAlign = "middle";
    return td;
  }

  function applyErrorToControl(control, msg) {
    control.classList.remove("cell-error");
    control.removeAttribute("title");
    if (msg) {
      control.classList.add("cell-error");
      control.title = msg;
    }
  }

  function makeInput(value, onInput, opts = {}) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = value ?? "";
    if (opts.placeholder) input.placeholder = opts.placeholder;

    // ✅ Importantísimo: NO recrear la tabla en cada tecla
    input.addEventListener("input", (e) => onInput(e.target.value));

    input.style.width = "100%";
    input.style.minWidth = "140px";
    input.style.padding = "6px";
    input.style.borderRadius = "6px";
    input.style.border = "1px solid #ccc";
    return input;
  }

  function makeSelect(value, options, onChange) {
    const select = document.createElement("select");

    select.style.width = "100%";
    select.style.minWidth = "180px";
    select.style.padding = "6px";
    select.style.borderRadius = "6px";
    select.style.border = "1px solid #ccc";

    select.innerHTML = "";

    for (const optText of options) {
      const opt = document.createElement("option");
      opt.value = optText;
      opt.textContent = optText;
      select.appendChild(opt);
    }

    if (value && !options.includes(value)) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = value;
      select.appendChild(opt);
    }

    select.value = value ?? "";
    select.addEventListener("change", (e) => onChange(e.target.value));
    return select;
  }

  /**
   * Render inicial (una vez). Después, para errores, usar updateCellErrors().
   */
  function renderEditableTable(tbl, rowsPreview, uiOptions, onRowInput) {
    clearTable(tbl);

    if (!rowsPreview || rowsPreview.length === 0) return;

    const columns = [
      { key: "tubo", label: "Numero tubo / muestra", editor: "input" },
      { key: "animalTxt", label: "Animal muestreado", editor: "select-animal" },
      { key: "tipoIdTxt", label: "Tipo Identificación", editor: "select-tipoId" },
      { key: "identificador", label: "Identificador", editor: "input" },
      { key: "categoriaTxt", label: "Categoría", editor: "select-categoria" },
      { key: "edadTxt", label: "Edad", editor: "select-edad" },
      { key: "fechaVac", label: "Fecha Vacunación", editor: "input-fecha" },
      { key: "observ", label: "Observaciones", editor: "input" }
    ];

    const thead = document.createElement("thead");
    const trh = document.createElement("tr");
    for (const c of columns) trh.appendChild(makeTh(c.label));
    thead.appendChild(trh);
    tbl.appendChild(thead);

    const tbody = document.createElement("tbody");

    rowsPreview.forEach((row, rowIndex) => {
      const tr = document.createElement("tr");

      columns.forEach((c) => {
        const td = makeTd();
        let control = null;

        if (c.editor === "input") {
          control = makeInput(row[c.key] ?? "", (val) => onRowInput(rowIndex, c.key, val));
        }

        if (c.editor === "input-fecha") {
          control = makeInput(row[c.key] ?? "", (val) => onRowInput(rowIndex, c.key, val), { placeholder: "DD/MM/AAAA" });
        }

        if (c.editor === "select-animal") {
          control = makeSelect(row[c.key] ?? "", uiOptions.tipoAnimal, (val) => onRowInput(rowIndex, c.key, val));
        }

        if (c.editor === "select-tipoId") {
          control = makeSelect(row[c.key] ?? "", uiOptions.tipoIdentificacion, (val) => onRowInput(rowIndex, c.key, val));
        }

        if (c.editor === "select-categoria") {
          control = makeSelect(row[c.key] ?? "", uiOptions.categorias, (val) => onRowInput(rowIndex, c.key, val));
        }

        if (c.editor === "select-edad") {
          control = makeSelect(row[c.key] ?? "", uiOptions.edades, (val) => onRowInput(rowIndex, c.key, val));
        }

        // dataset para poder pintar errores luego sin re-render
        control.dataset.row = String(rowIndex);
        control.dataset.field = c.key;

        td.appendChild(control);
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    tbl.appendChild(tbody);
  }

  /**
   * Pinta errores sin reconstruir tabla
   * cellErrors: { "rowIndex:field": "mensaje" }
   */
  function updateCellErrors(tbl, cellErrors) {
    const errors = cellErrors || {};
    const controls = tbl.querySelectorAll("input[data-row][data-field], select[data-row][data-field]");

    controls.forEach((el) => {
      const key = `${el.dataset.row}:${el.dataset.field}`;
      applyErrorToControl(el, errors[key]);
    });
  }

  return {
    setMessage,
    renderEditableTable,
    updateCellErrors
  };
})();