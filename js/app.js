// js/app.js

(function () {
  const SESSION_USER_KEY = "vetacta_session_user";

  let sessionInterval = null;

  const loginScreen = document.getElementById("loginScreen");
  const mainCard = document.getElementById("mainCard");
  const loginUser = document.getElementById("loginUser");
  const loginPass = document.getElementById("loginPass");
  const btnLogin = document.getElementById("btnLogin");
  const loginError = document.getElementById("loginError");
  const btnLogout = document.getElementById("btnLogout");

  function getStoredUsers() {
    // Ahora los usuarios se cargan desde js/users.js
    return ALLOWED_USERS;
  }

  function getSessionUser() {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function setSessionUser(username) {
    const session = { username, loginTime: Date.now() };
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(session));
  }

  function removeSessionUser() {
    localStorage.removeItem(SESSION_USER_KEY);
  }

  function isSessionValid(session) {
    if (!session || !session.loginTime) return false;
    const now = Date.now();
    const diff = now - session.loginTime;
    const hours12 = 1 * 60 * 60 * 1000; // 12 horas en ms
    return diff <= hours12;
  }

  function updateSessionTimer() {
    const session = getSessionUser();
    if (!session || !isSessionValid(session)) {
      document.getElementById("sessionTimer").textContent = "Sesión expirada";
      if (sessionInterval) {
        clearInterval(sessionInterval);
        sessionInterval = null;
      }
      // Forzar logout si expiró
      removeSessionUser();
      showLogin();
      return;
    }

    const now = Date.now();
    const diff = now - session.loginTime;
    const totalMs = 12 * 60 * 60 * 1000;
    const remainingMs = totalMs - diff;

    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

    document.getElementById("sessionTimer").textContent = `Sesión expira en: ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  function showLoginErrorText(msg) {
    loginError.textContent = msg;
    loginError.style.display = "block";
  }

  function clearLoginError() {
    loginError.textContent = "";
    loginError.style.display = "none";
  }

  function showApp() {
    loginScreen.style.display = "none";
    mainCard.style.display = "block";
    btnLogout.style.display = "inline-block";

    // Iniciar timer de sesión
    if (!sessionInterval) {
      sessionInterval = setInterval(updateSessionTimer, 1000);
    }
    updateSessionTimer(); // Mostrar inmediatamente
  }

  function showLogin() {
    mainCard.style.display = "none";
    loginScreen.style.display = "flex";
    btnLogout.style.display = "none";
    loginUser.value = "";
    loginPass.value = "";
    clearLoginError();

    // Detener timer de sesión
    if (sessionInterval) {
      clearInterval(sessionInterval);
      sessionInterval = null;
    }
    document.getElementById("sessionTimer").textContent = "";
  }

  function authenticate(username, password) {
    const users = getStoredUsers();
    const target = users.find((u) => u.username === username);
    if (!target) return false;
    return target.password === password;
  }

  function handleLogin() {
    clearLoginError();
    const username = loginUser.value.trim();
    const password = loginPass.value;

    if (!username || !password) {
      showLoginErrorText("Debe completar usuario y contraseña.");
      return;
    }

    if (!authenticate(username, password)) {
      showLoginErrorText("Usuario o contraseña inválidos.");
      return;
    }

    setSessionUser(username);
    showApp();
  }

  function initSession() {
    const session = getSessionUser();
    if (session && isSessionValid(session)) {
      showApp();
    } else {
      if (session) {
        removeSessionUser(); // Borrar sesión expirada
      }
      showLogin();
    }
  }

  btnLogin.addEventListener("click", handleLogin);
  loginUser.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  });
  loginPass.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  });
  btnLogout.addEventListener("click", () => {
    removeSessionUser();
    showLogin();
  });

  initSession();

  function fillSelect(selectEl, placeholder, options) {
    selectEl.innerHTML = "";

    const opt0 = document.createElement("option");
    opt0.value = "";
    opt0.textContent = placeholder;
    opt0.disabled = true;
    opt0.selected = true;
    selectEl.appendChild(opt0);

    for (const txt of options) {
      const opt = document.createElement("option");
      opt.value = txt;
      opt.textContent = txt;
      selectEl.appendChild(opt);
    }
  }

  const selTipoId = document.getElementById("selTipoId");
  const selAnimal = document.getElementById("selAnimal");
  const selEspecie = document.getElementById("selEspecie");
  const selEdad = document.getElementById("selEdad");

  const fileInput = document.getElementById("fileInput");
  const btnGenerar = document.getElementById("btnGenerar");
  const btnLimpiar = document.getElementById("btnLimpiar");
  const btnDescargar = document.getElementById("btnDescargar");

  const msg = document.getElementById("msg");
  const tbl = document.getElementById("tblPreview");

  let hasFile = false;
  let previewRows = [];
  let lastValidation = { ok: false, cellErrors: {}, rowErrors: [] };

  fillSelect(selTipoId, "Seleccionar…", DATA.tipoIdentificacion);
  fillSelect(selAnimal, "Seleccionar…", DATA.tipoAnimalMuestreado);
  fillSelect(selEspecie, "Seleccionar…", DATA.especies);

  fillSelect(selEdad, "Primero elegí especie…", []);
  selEdad.disabled = true;

  function updateButtons() {
    const okForm =
      !!selTipoId.value &&
      !!selAnimal.value &&
      !!selEspecie.value &&
      !!selEdad.value &&
      hasFile;

    btnGenerar.disabled = !okForm;
    btnDescargar.disabled = !(previewRows.length > 0 && lastValidation.ok);
  }

  function formatFechaVacunacion(val) {
    if (!val) return "";

    const s = String(val).trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const [y, m, d] = s.split("-");
      return `${d}/${m}/${y}`;
    }

    if (/^\d{8}$/.test(s)) {
      const d = s.slice(0, 2);
      const m = s.slice(2, 4);
      const y = s.slice(4, 8);
      return `${d}/${m}/${y}`;
    }

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s;
    return s;
  }

  function validateAndPaint() {
    const especie = selEspecie.value;

    lastValidation = ValidationModule.validatePreview(previewRows, especie);

    if (lastValidation.ok) {
      PreviewModule.setMessage(msg, "Vista previa OK ✅ Podés descargar el Excel SIGATM.");
    } else {
      PreviewModule.setMessage(
        msg,
        `Se detectaron errores en ${lastValidation.rowErrors.length} fila(s). Corregí lo marcado en rojo.`
      );
    }

    PreviewModule.updateCellErrors(tbl, lastValidation.cellErrors);
    updateButtons();
  }

  selEspecie.addEventListener("change", () => {
    const especie = selEspecie.value;
    const edades = CodesModule.getEdadesTexto(especie);

    fillSelect(selEdad, "Seleccionar…", edades);
    selEdad.disabled = false;

    // Si ya había generado preview, obligamos regenerar
    if (previewRows.length > 0) {
      tbl.innerHTML = "";
      previewRows = [];
      lastValidation = { ok: false, cellErrors: {}, rowErrors: [] };
      PreviewModule.setMessage(msg, "Cambiaste la especie. Tocá GENERAR nuevamente.");
    }

    updateButtons();
  });

  [selTipoId, selAnimal, selEdad].forEach((el) => {
    el.addEventListener("change", updateButtons);
  });

  fileInput.addEventListener("change", () => {
    hasFile = !!fileInput.files && fileInput.files.length > 0;

    if (hasFile) {
      PreviewModule.setMessage(msg, `Archivo seleccionado: ${fileInput.files[0].name}`);
    } else {
      PreviewModule.setMessage(msg, "Subí un Excel para ver la vista previa.");
    }

    updateButtons();
  });

  function onRowInput(rowIndex, fieldName, newValue) {
    if (fieldName === "tubo" || fieldName === "identificador") {
      previewRows[rowIndex][fieldName] = CodesModule.normalizeKey(newValue);
    } else if (fieldName === "fechaVac") {
      previewRows[rowIndex][fieldName] = formatFechaVacunacion(newValue);
    } else {
      previewRows[rowIndex][fieldName] = newValue;
    }

    validateAndPaint();
  }

  btnGenerar.addEventListener("click", async () => {
    try {
      const file = fileInput.files[0];
      const rowsVet = await ExcelModule.readExcel(file);

      const opts = {
        tipoIdentificacion: selTipoId.value,
        tipoAnimalMuestreado: selAnimal.value,
        especie: selEspecie.value,
        edad: selEdad.value
      };

      previewRows = TransformModule.buildPreviewRowsText(rowsVet, opts);

      const especie = selEspecie.value;

      const uiOptions = {
        tipoIdentificacion: DATA.tipoIdentificacion,
        tipoAnimal: DATA.tipoAnimalMuestreado,
        categorias: CodesModule.getCategoriasTexto(especie),
        edades: CodesModule.getEdadesTexto(especie)
      };

      PreviewModule.renderEditableTable(tbl, previewRows, uiOptions, onRowInput);
      validateAndPaint();
    } catch (err) {
      alert("Error: " + err.message);
      console.error(err);
    }
  });

  btnDescargar.addEventListener("click", () => {
    if (!previewRows.length) return;

    if (!lastValidation.ok) {
      alert("No se puede descargar: hay errores marcados en rojo.");
      return;
    }

    const especie = selEspecie.value;
    const sugerido = `SIGATM_${especie}_${new Date().toISOString().slice(0, 10)}`;
    const nombre = prompt("Nombre del archivo (sin .xlsx):", sugerido);
    if (nombre === null) return;

    ExportModule.downloadSIGATMExcel(previewRows, especie, nombre);
  });

  // ✅ LIMPIAR: reset total
  btnLimpiar.addEventListener("click", () => {
    // reset selects
    fillSelect(selTipoId, "Seleccionar…", DATA.tipoIdentificacion);
    fillSelect(selAnimal, "Seleccionar…", DATA.tipoAnimalMuestreado);
    fillSelect(selEspecie, "Seleccionar…", DATA.especies);

    fillSelect(selEdad, "Primero elegí especie…", []);
    selEdad.disabled = true;

    // reset archivo
    fileInput.value = "";
    hasFile = false;

    // reset preview
    previewRows = [];
    lastValidation = { ok: false, cellErrors: {}, rowErrors: [] };
    tbl.innerHTML = "";

    PreviewModule.setMessage(msg, "Subí un Excel para ver la vista previa.");

    // botones
    updateButtons();
  });

  updateButtons();
})();