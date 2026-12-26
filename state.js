const STORAGE_KEY = 'dmd_obra_inmo_ve_v2';

export const defaultState = {
  faseActual: 0,
  proyectoAprobado: false,
  meta: {
    nombre: 'Vivienda Unifamiliar DMD',
    cliente: '',
    modalidad: 'nueva',
    etapaEntrega: 'completa',
    region: 'Bolívar',
    direccion: 'Ciudad Bolívar, Edo. Bolívar',
    lat: 8.1292,
    lng: -63.5409,
    tasaBcv: 55.00
  },
  terreno: {
    largo: 10, ancho: 10, limpieza: true, talaArboles: false, cantidadArboles: 2,
    demolicion: false, demolicionM2: 0, topografia: 'inclinado', pendienteGrados: 8,
    requiereRelleno: false, espesorRellenoCm: 20, tipoSuelo: 'arcilloso', nivelFreaticoAlto: false
  },
  estructura: {
    plantas: 1, largoConst: 6, anchoConst: 6, alturaPared: 2.8,
    sistemaEstructural: 'concreto', fundacion: 'zapatas',
    zapataLargo: 1.0, zapataAncho: 1.0, zapataProf: 1.2, cantidadZapatas: 6,
    losaEspesorCm: 10, concretoPisoFc: '180', concretoEstFc: '210',
    columnaLadoCm: 25, cabillaPulg: '0.5', tipoPerfilAcero: 'tubo_estructural',
    techoTipo: 'platabanda', techoPendienteGrados: 15
  },
  acabados: {
    bloqueEspesor: '12', puertasCant: 4, puertaAncho: 0.85, puertaAlto: 2.10,
    ventanasCant: 4, ventanaAncho: 1.20, ventanaAlto: 1.00, ventanaVidrio: true,
    tipoFriso: 'friso_liso', tipoPiso: 'ceramica'
  },
  instalaciones: {
    puntosLuz: 8, cableLuzAwg: 14, puntosTomas: 10, cableTomasAwg: 12,
    equipos220v: 2, cable220vAwg: 10, piezasSanitarias: 4,
    diametroAguasNegras: 4, tipoEdificacionSanitaria: 'unifamiliar'
  },
  personal: [
    { rol: 'Maestro de Obra', cantidad: 1, horasDia: 8, dias: 15 },
    { rol: 'Albañil / Frizador', cantidad: 2, horasDia: 8, dias: 15 },
    { rol: 'Obrero / Ayudante', cantidad: 2, horasDia: 8, dias: 15 }
  ],
  cierre: {
    gastoRealUSD: 0, chkEstructura: false, chkElectricidad: false,
    chkSanitarias: false, chkAcabados: false, chkLimpieza: false, observaciones: ''
  }
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState), ...parsed,
      meta: { ...defaultState.meta, ...(parsed.meta || {}) },
      terreno: { ...defaultState.terreno, ...(parsed.terreno || {}) },
      estructura: { ...defaultState.estructura, ...(parsed.estructura || {}) },
      acabados: { ...defaultState.acabados, ...(parsed.acabados || {}) },
      instalaciones: { ...defaultState.instalaciones, ...(parsed.instalaciones || {}) },
      cierre: { ...defaultState.cierre, ...(parsed.cierre || {}) },
      personal: Array.isArray(parsed.personal) ? parsed.personal : structuredClone(defaultState.personal)
    };
  } catch { return structuredClone(defaultState); }
}
export function saveState(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
export function resetState() { localStorage.removeItem(STORAGE_KEY); return structuredClone(defaultState); }
