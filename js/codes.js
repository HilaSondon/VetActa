// js/codes.js
const CodesModule = (function () {
  const tipoIdentificacion = {
    "Caravana": 1,
    "Nombre": 2,
    "Nro de Certificado": 3,
    "Nro de Libreta": 4,
    "Nro Pasaporte": 5,
    "Nro Chip": 6,
    "Nro de Registro RRI": 7,
    "Marcas y Señales": 8,
    "Lote/Lance": 9,
    "Tanque": 10,
    "Colmena": 11,
    "No aplica": 12,
    "Sexo": 13
  };

  const tipoAnimalMuestreado = {
    "No aplica": 1,
    "Animal sano": 2,
    "Animal enfermo": 3,
    "Animal caído": 4,
    "Animal muerto": 5,
    "Signos compatibles con EET Infeccioso": 6,
    "Signos compatibles con EET Intoxicación": 7,
    "Signos compatibles con EET Metabólico": 8,
    "Signos compatibles con EET Otro": 9,
    "Signos compatibles con EET Caídos": 10,
    "Signos compatibles con EET Hallados muertos": 11
  };

  // ✅ Normaliza: MAYÚSCULAS + sin tildes + sin puntos + sin espacios
  // ✅ y borra paréntesis: "VACA (BUBALINO)" -> "VACA"
  function normalizeKey(v) {
    if (v === null || v === undefined) return "";
    return String(v)
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")      // quita acentos
      .replace(/\([^)]*\)/g, "")            // quita (....)
      .replace(/\./g, "")                   // quita puntos (M.E.I.)
      .replace(/\s+/g, "")                  // quita espacios
      .trim();
  }

  function normalizeLoose(v) {
    if (v === null || v === undefined) return "";
    return String(v)
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\([^)]*\)/g, "")
      .replace(/\./g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  const categoriaPorEspecie = {
    "BOVINO": {
      "BUEYES": 101,
      "NOVILLITO": 8,
      "NOVILLO": 50,
      "SIN ESPECIFICAR": 11410,
      "TERNERA": 351,
      "TERNERO": 350,

      "TORITO/MEJ": 470,
      "TORITO": 470,
      "MEJ": 470,

      "TORO": 100,
      "VACA": 7,
      "VAQUILLONA": 200
    },

    "BUBALINO": {
      "BUEYES": 408,
      "NOVILLITO": 404,
      "NOVILLO": 403,
      "SIN ESPECIFICAR": 11417,
      "TERNERA": 406,
      "TERNERO": 405,

      "TORITO/MEJ": 471,
      "TORITO": 471,
      "MEJ": 471,

      "TORO": 407,
      "VACA": 401,
      "VAQUILLONA": 402
    },

    "CAPRINO": {
      "CABRA": 20,
      "CABRILLAS/CHIVITOS": 418,
      "CABRITO": 21,
      "CAPON": 417,
      "CAPÓN": 417,
      "CHIVO": 19,
      "SIN ESPECIFICAR": 11402
    },

    "EQUINO": {
      "ASNO": 28,
      "BURRO": 27,
      "CABALLO": 23,
      "MULA": 26,
      "PADRILLO": 22,

      // ✅ aceptar 3 opciones como válidas (mismo código)
      "POTRILLO/A": 25,
      "POTRILLO": 25,
      "POTRILLA": 25,

      "SIN ESPECIFICAR": 11406,
      "YEGUA": 24
    },

    "OVINO": {
      "BORREGO/A": 11,
      "CAPON": 12,
      "CAPÓN": 12,
      "CARNERO": 9,
      "CORDERO/A": 13,
      "OVEJA": 10,
      "SIN ESPECIFICAR": 11401
    },

    "PORCINO": {
      "CACHORRA": 476,
      "CACHORRO": 18,
      "CAPON/ HEMBRA SIN SERVICIO": 17,
      "CAPÓN/ HEMBRA SIN SERVICIO": 17,
      "CERDA": 15,
      "LECHON": 16,

      "M.E.I.": 437,
      "MEI": 437,

      "PADRILLO": 14,
      "SIN ESPECIFICAR": 11399
    }
  };

  const edadTextoPorEspecie = {
    "BOVINO": {
      "< A 1 AÑO": 2,
      "< A 6 MESES": 1,
      "< DE 2 AÑOS": 3,
      "ADULTO": 5,
      "CRIA": 6,
      "DE 1 A 2 AÑOS": 4,
      "JUVENIL": 7,
      "MAYORES": 8,
      "MENORES": 9,
      "N/A": 10,
      ">=2 Y <4 AÑOS": 41,
      ">=4 Y <7 AÑOS": 42,
      "6 A 18 MESES": 21,
      ">=7 Y <9 AÑOS": 61,
      ">=9 AÑOS": 62
    },
    "BUBALINO": {
      "< A 1 AÑO": 2,
      "< A 6 MESES": 1,
      "< DE 2 AÑOS": 3,
      "ADULTO": 5,
      "CRIA": 6,
      "DE 1 A 2 AÑOS": 4,
      "JUVENIL": 7,
      "MAYORES": 8,
      "MENORES": 9,
      "N/A": 10,
      ">=2 Y <4 AÑOS": 41,
      ">=4 Y <7 AÑOS": 42,
      "6 A 18 MESES": 21,
      ">=7 Y <9 AÑOS": 61,
      ">=9 AÑOS": 62
    },
    "CAPRINO": { "N/A": 10 },
    "EQUINO": { "N/A": 10 },
    "OVINO": {
      "BOCA LLENA (> DE 4 AÑOS)": 181,
      "N/A": 10,
      "2 DIENTES (1 AÑO)": 161,
      "4 DIENTES (2 AÑOS)": 162
    },
    "PORCINO": { "N/A": 10 }
  };

  function getCategoriasTexto(especie) {
    const map = categoriaPorEspecie[especie] || {};
    return Object.keys(map);
  }

  function getEdadesTexto(especie) {
    const map = edadTextoPorEspecie[especie] || {};
    return Object.keys(map);
  }

  function getCodigoCategoria(especie, categoriaTxt) {
    const key = normalizeKey(categoriaTxt);
    const map = categoriaPorEspecie[especie] || {};
    for (const k of Object.keys(map)) {
      if (normalizeKey(k) === key) return map[k];
    }
    return null;
  }

  function getCodigoEdad(especie, edadTxt) {
    const map = edadTextoPorEspecie[especie] || {};
    const target = normalizeLoose(edadTxt);
    for (const k of Object.keys(map)) {
      if (normalizeLoose(k) === target) return map[k];
    }
    return null;
  }

  function getCodigoTipoId(txt) {
    return tipoIdentificacion[txt] ?? null;
  }

  function getCodigoAnimal(txt) {
    return tipoAnimalMuestreado[txt] ?? null;
  }

  return {
    normalizeKey,
    getCategoriasTexto,
    getEdadesTexto,
    getCodigoCategoria,
    getCodigoEdad,
    getCodigoTipoId,
    getCodigoAnimal
  };
})();