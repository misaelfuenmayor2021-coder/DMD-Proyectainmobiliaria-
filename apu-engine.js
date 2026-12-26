export function calcularAPU(state, calc, preciosData, tabuladores) {
  const p = preciosData.precios;
  const reg = tabuladores.regiones[state.meta.region] || { factor_costo: 1.0, zona_sismica: 'N/A', referencia: 'Nacional' };
  const f = reg.factor_costo, partidas = [];

  if (state.terreno.talaArboles) partidas.push({ cod: 'PRE-01', desc: 'Tala y destronque de árboles', und: 'und', cant: state.terreno.cantidadArboles, pu: p.tala_arbol_und * f });
  if (state.terreno.demolicion && state.terreno.demolicionM2 > 0) partidas.push({ cod: 'PRE-02', desc: 'Demolición y bote de escombros', und: 'm²', cant: state.terreno.demolicionM2, pu: p.demolicion_m2 * f });
  if (calc.volCorteM3 > 0) partidas.push({ cod: 'MOV-01', desc: 'Corte y bote de tierra (talud)', und: 'm³', cant: Number(calc.volCorteM3.toFixed(2)), pu: p.excavacion_m3 * f });
  if (calc.volRellenoM3 > 0) partidas.push({ cod: 'MOV-02', desc: 'Relleno y compactación', und: 'm³', cant: Number(calc.volRellenoM3.toFixed(2)), pu: p.relleno_compactado_m3 * f });

  partidas.push({ cod: 'EST-01', desc: 'Excavación para fundaciones', und: 'm³', cant: Number(calc.volExcavacionZapatas.toFixed(2)), pu: p.excavacion_m3 * f });
  partidas.push({ cod: 'MAT-01', desc: 'Cemento Gris (sacos 42.5 kg)', und: 'saco', cant: calc.totalCementoSacos, pu: p.cemento_saco_42_5kg * f });
  partidas.push({ cod: 'MAT-02', desc: 'Arena lavada / cernida', und: 'm³', cant: calc.totalArenaM3, pu: p.arena_lavada_m3 * f });
  partidas.push({ cod: 'MAT-03', desc: 'Piedra picada', und: 'm³', cant: calc.totalPiedraM3, pu: p.piedra_picada_m3 * f });
  partidas.push({ cod: 'MAT-04', desc: 'Malla Truckson', und: 'paño', cant: calc.mallaTrucksonPanos, pu: p.malla_truckson_paño * f });

  if (state.estructura.sistemaEstructural === 'concreto') {
    const pc = state.estructura.cabillaPulg === '0.625' ? p.cabilla_5_8_6m : p.cabilla_1_2_6m;
    partidas.push({ cod: 'EST-02', desc: 'Acero de refuerzo (cabillas 6m)', und: 'cabilla', cant: calc.cabillasEst, pu: pc * f });
  } else {
    const pp = state.estructura.tipoPerfilAcero === 'viga_ipn' ? p.viga_ipn_m : p.tubo_estructural_m;
    partidas.push({ cod: 'EST-02', desc: 'Perfiles / tubos estructurales', und: 'm', cant: calc.perfilesAceroM, pu: pp * f });
  }
  partidas.push({ cod: 'CON-01', desc: 'Alambre de amarre y clavos', und: 'kg', cant: calc.alambreKg + calc.clavosKg, pu: ((p.alambre_amarre_kg + p.clavos_kg) / 2) * f });

  const pb = state.acabados.bloqueEspesor === '15' ? p.bloque_15_und : (state.acabados.bloqueEspesor === '10' ? p.bloque_10_und : p.bloque_12_und);
  partidas.push({ cod: 'ALB-01', desc: `Bloques de arcilla/concreto ${state.acabados.bloqueEspesor} cm`, und: 'und', cant: calc.totalBloques, pu: pb * f });

  const pt = state.estructura.techoTipo === 'machihembrado' ? p.techo_machihembrado_m2 : (state.estructura.techoTipo === 'acerolit' ? p.techo_acerolit_m2 : p.techo_platabanda_m2);
  partidas.push({ cod: 'TEC-01', desc: `Techo (${state.estructura.techoTipo})`, und: 'm²', cant: Number(calc.areaTechoReal.toFixed(2)), pu: pt * f });
  partidas.push({ cod: 'CAR-01', desc: 'Puertas (suministro/instalación)', und: 'und', cant: state.acabados.puertasCant, pu: p.puerta_und * f });
  partidas.push({ cod: 'CAR-02', desc: 'Ventanas (con/sin vidrio)', und: 'm²', cant: Number(calc.areaVentanas.toFixed(2)), pu: p.ventana_m2 * f });
  partidas.push({ cod: 'INS-01', desc: 'Puntos eléctricos (110V / 220V)', und: 'pto', cant: state.instalaciones.puntosLuz + state.instalaciones.puntosTomas + state.instalaciones.equipos220v, pu: p.punto_electrico_und * f });
  partidas.push({ cod: 'INS-02', desc: 'Puntos sanitarios', und: 'pto', cant: state.instalaciones.piezasSanitarias, pu: p.punto_sanitario_und * f });

  if (state.meta.etapaEntrega === 'completa' && state.acabados.tipoPiso !== 'rustico') {
    const ppiso = state.acabados.tipoPiso === 'granito' ? p.granito_m2 : (state.acabados.tipoPiso === 'porcelanato' ? p.porcelanato_m2 : p.ceramica_m2);
    partidas.push({ cod: 'ACA-01', desc: `Acabado de piso (${state.acabados.tipoPiso})`, und: 'm²', cant: Number(calc.areaTotalConstruccion.toFixed(2)), pu: (ppiso + p.pego_saco * 0.25) * f });
  }

  let subtotalDirecto = 0;
  partidas.forEach(pt => { pt.total = Number((pt.cant * pt.pu).toFixed(2)); subtotalDirecto += pt.total; });
  const adminUtilidad = subtotalDirecto * (tabuladores.administracion_utilidad_pct / 100);
  const totalUSD = subtotalDirecto + adminUtilidad;
  return { partidas, subtotalDirecto, adminUtilidad, totalUSD, totalBS: totalUSD * state.meta.tasaBcv, regionInfo: reg };
}
