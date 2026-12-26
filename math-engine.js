export function calcularProyecto(state, normas) {
  const t = state.terreno, e = state.estructura, a = state.acabados;
  const areaTerreno = t.largo * t.ancho;
  let volCorteM3 = 0, volRellenoM3 = 0, alturaTaludM = 0;

  if (t.topografia !== 'plano' && t.pendienteGrados > 0) {
    const rad = (t.pendienteGrados * Math.PI) / 180;
    alturaTaludM = t.largo * Math.tan(rad);
    volCorteM3 = (areaTerreno * alturaTaludM * 0.5) * 1.25;
  }
  if (t.requiereRelleno && t.espesorRellenoCm > 0) {
    volRellenoM3 = areaTerreno * (t.espesorRellenoCm / 100) * 1.20;
  }

  const areaBase = e.largoConst * e.anchoConst;
  const areaTotalConstruccion = areaBase * e.plantas;
  const volExcavacionZapatas = e.fundacion === 'zapatas'
    ? e.zapataLargo * e.zapataAncho * e.zapataProf * e.cantidadZapatas : areaBase * 0.35;

  const volConcretoPiso = areaBase * (e.losaEspesorCm / 100);
  const dosPiso = normas.dosificaciones_concreto_por_m3[e.concretoPisoFc] || normas.dosificaciones_concreto_por_m3['180'];
  const mallaTrucksonPanos = Math.ceil((areaBase * 1.12) / 12);

  const volZapatasConcreto = e.fundacion === 'zapatas' ? e.zapataLargo * e.zapataAncho * 0.4 * e.cantidadZapatas : 0;
  const ladoColM = e.columnaLadoCm / 100;
  const volColumnas = e.sistemaEstructural === 'concreto'
    ? (ladoColM * ladoColM * e.alturaPared * e.cantidadZapatas * e.plantas) : 0;
  const volConcretoEstructural = volZapatasConcreto + volColumnas;
  const dosEst = normas.dosificaciones_concreto_por_m3[e.concretoEstFc] || normas.dosificaciones_concreto_por_m3['210'];

  const cementoConcretoSacos = (volConcretoPiso * dosPiso.cemento_sacos_42_5kg) + (volConcretoEstructural * dosEst.cemento_sacos_42_5kg);
  const arenaConcretoM3 = (volConcretoPiso * dosPiso.arena_m3) + (volConcretoEstructural * dosEst.arena_m3);
  const piedraConcretoM3 = (volConcretoPiso * dosPiso.piedra_m3) + (volConcretoEstructural * dosEst.piedra_m3);

  const perimetro = 2 * (e.largoConst + e.anchoConst);
  const areaParedesBruta = perimetro * e.alturaPared * e.plantas;
  const areaPuertas = a.puertasCant * a.puertaAncho * a.puertaAlto;
  const areaVentanas = a.ventanasCant * a.ventanaAncho * a.ventanaAlto;
  const areaParedesNeta = Math.max(0, areaParedesBruta - areaPuertas - areaVentanas);
  const totalBloques = Math.ceil(areaParedesNeta * (normas.bloques_por_m2[a.bloqueEspesor] || 12.5) * 1.05);

  const morteroPega = normas.morteros_por_m2[`pega_bloque_${a.bloqueEspesor}`] || normas.morteros_por_m2['pega_bloque_12'];
  const morteroFriso = normas.morteros_por_m2[a.tipoFriso] || normas.morteros_por_m2['friso_liso'];
  const areaFriso = areaParedesNeta * 2;
  const cementoMorteroSacos = (areaParedesNeta * morteroPega.cemento_sacos) + (areaFriso * morteroFriso.cemento_sacos);
  const arenaMorteroM3 = (areaParedesNeta * morteroPega.arena_m3) + (areaFriso * morteroFriso.arena_m3);

  let areaTechoReal = areaBase;
  if (e.techoTipo !== 'platabanda' && e.techoPendienteGrados > 0) {
    areaTechoReal = areaBase / Math.cos((e.techoPendienteGrados * Math.PI) / 180);
  }

  const cabillasEst = e.sistemaEstructural === 'concreto' ? Math.ceil(volConcretoEstructural * 18 + areaBase * 1.2) : 0;
  const perfilesAceroM = e.sistemaEstructural === 'acero' ? Math.ceil((e.cantidadZapatas * e.alturaPared * e.plantas) + perimetro) : 0;
  const alambreKg = Math.ceil(Math.max(4, cabillasEst * 0.6 + mallaTrucksonPanos * 0.5));
  const clavosKg = Math.ceil(Math.max(3, areaBase * 0.2));

  return {
    areaTerreno, alturaTaludM, volCorteM3, volRellenoM3, areaBase, areaTotalConstruccion,
    volExcavacionZapatas, volConcretoPiso, volConcretoEstructural, mallaTrucksonPanos,
    areaParedesBruta, areaPuertas, areaVentanas, areaParedesNeta, areaFriso, totalBloques, areaTechoReal,
    totalCementoSacos: Math.ceil(cementoConcretoSacos + cementoMorteroSacos),
    totalArenaM3: Number((arenaConcretoM3 + arenaMorteroM3).toFixed(2)),
    totalPiedraM3: Number(piedraConcretoM3.toFixed(2)),
    cabillasEst, perfilesAceroM, alambreKg, clavosKg
  };
}
