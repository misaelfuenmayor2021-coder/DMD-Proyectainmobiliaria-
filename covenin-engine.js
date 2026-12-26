export function validarCovenin(state, normas) {
  const r = normas.reglas_minimas, alertas = [];
  const e = state.estructura, a = state.acabados, i = state.instalaciones;

  if (a.puertaAlto < r.puerta_altura_min_m) alertas.push({ nivel: 'warn', msg: `Puerta con altura de ${a.puertaAlto} m inferior al mínimo COVENIN (${r.puerta_altura_min_m} m).` });
  if (a.puertaAncho < r.puerta_ancho_min_m) alertas.push({ nivel: 'warn', msg: `Ancho de puerta (${a.puertaAncho} m) por debajo del mínimo (${r.puerta_ancho_min_m} m).` });
  if (e.losaEspesorCm < r.losa_piso_espesor_min_cm) alertas.push({ nivel: 'danger', msg: `Espesor de losa (${e.losaEspesorCm} cm) menor al mínimo (${r.losa_piso_espesor_min_cm} cm).` });
  if (e.plantas >= 2) {
    if (e.columnaLadoCm < r.columna_lado_min_multinivel_cm) alertas.push({ nivel: 'danger', msg: `Alerta Antisísmica COVENIN 1756: Para ${e.plantas} plantas, columna de ${e.columnaLadoCm} cm es insuficiente (mín. ${r.columna_lado_min_multinivel_cm} cm).` });
    if (Number(e.cabillaPulg) < r.cabilla_min_multinivel_pulg && e.sistemaEstructural === 'concreto') alertas.push({ nivel: 'danger', msg: `Alerta Antisísmica: Para ${e.plantas} plantas se recomienda cabilla mín. 5/8".` });
  } else if (e.columnaLadoCm < r.columna_lado_min_1_planta_cm && e.sistemaEstructural === 'concreto') {
    alertas.push({ nivel: 'warn', msg: `Columna de ${e.columnaLadoCm} cm menor al mínimo sugerido (${r.columna_lado_min_1_planta_cm} cm).` });
  }
  if (i.equipos220v > 0 && Number(i.cable220vAwg) > r.cable_min_220v_awg) alertas.push({ nivel: 'danger', msg: `COVENIN 200: Equipos 220V requieren cable #10 AWG o más grueso (actual: #${i.cable220vAwg}).` });
  if (i.puntosTomas > 0 && Number(i.cableTomasAwg) > r.cable_min_tomas_awg) alertas.push({ nivel: 'warn', msg: `Tomacorrientes 110V requieren mín. cable #12 AWG.` });
  if (i.tipoEdificacionSanitaria === 'multiresidencial' && Number(i.diametroAguasNegras) < r.tuberia_aguas_negras_multiresidencial_pulg) {
    alertas.push({ nivel: 'danger', msg: `Aguas negras: Uso multiresidencial requiere tubería de ${r.tuberia_aguas_negras_multiresidencial_pulg}" o superior.` });
  } else if (Number(i.diametroAguasNegras) < r.tuberia_aguas_negras_unifamiliar_pulg) {
    alertas.push({ nivel: 'warn', msg: `Tubería principal de aguas negras menor a ${r.tuberia_aguas_negras_unifamiliar_pulg}".` });
  }
  if (alertas.length === 0) alertas.push({ nivel: 'ok', msg: 'Cumple con todos los parámetros mínimos COVENIN evaluados.' });
  return alertas;
}
