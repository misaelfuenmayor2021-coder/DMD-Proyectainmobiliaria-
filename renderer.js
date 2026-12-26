let lastMapCoords = '';

export function renderLivePanel(state, calc, alertas, apu) {
  document.getElementById('kpiArea').textContent = `${calc.areaTotalConstruccion.toFixed(1)} m²`;
  document.getElementById('kpiCemento').textContent = `${calc.totalCementoSacos} sacos`;
  document.getElementById('kpiBloques').textContent = `${calc.totalBloques} und`;
  document.getElementById('kpiTotalUSD').textContent = `$${apu.totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById('kpiTotalBS').textContent = `Bs. ${apu.totalBS.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.getElementById('zonaSismicaLabel').textContent = `${state.meta.region} • ${apu.regionInfo.zona_sismica}`;

  document.getElementById('alertList').innerHTML = alertas.map(a =>
    `<div class="alert-item alert-${a.nivel}">${a.msg}</div>`
  ).join('');

  const coordsKey = `${state.meta.lat},${state.meta.lng}`;
  document.getElementById('mapsLink').href = `https://www.google.com/maps?q=${coordsKey}`;
  document.getElementById('earthLink').href = `https://earth.google.com/web/@${coordsKey},500a,800d,35y,0h,0t,0r`;
  const mapFrame = document.getElementById('mapFrame');
  if (mapFrame && lastMapCoords !== coordsKey) {
    lastMapCoords = coordsKey;
    mapFrame.src = `https://maps.google.com/maps?q=${coordsKey}&z=16&output=embed`;
  }

  renderCadSvg(state);
  renderTopoSvg(state, calc);

  const tbody = document.getElementById('apuTableBody');
  if (tbody) {
    tbody.innerHTML = apu.partidas.map(pt => `
      <tr>
        <td>${pt.cod}</td><td>${pt.desc}</td>
        <td class="num">${pt.cant} ${pt.und}</td>
        <td class="num">$${pt.pu.toFixed(2)}</td>
        <td class="num">$${pt.total.toFixed(2)}</td>
      </tr>`).join('');
  }
  if (document.getElementById('apuSubtotal')) document.getElementById('apuSubtotal').textContent = `$${apu.subtotalDirecto.toFixed(2)}`;
  if (document.getElementById('apuAdmin')) document.getElementById('apuAdmin').textContent = `$${apu.adminUtilidad.toFixed(2)}`;
  if (document.getElementById('apuTotal')) document.getElementById('apuTotal').textContent = `$${apu.totalUSD.toFixed(2)} / Bs. ${apu.totalBS.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`;

  if (document.getElementById('cierrePresupuesto')) document.getElementById('cierrePresupuesto').textContent = `$${apu.totalUSD.toFixed(2)}`;
  const real = Number(state.cierre.gastoRealUSD) || 0;
  const desv = real - apu.totalUSD;
  const cierreDesv = document.getElementById('cierreDesviacion');
  if (cierreDesv) {
    cierreDesv.textContent = real > 0 ? `${desv >= 0 ? '+' : ''}$${desv.toFixed(2)}` : 'Sin registrar';
    cierreDesv.style.color = desv > 0 ? '#ef4444' : '#22c55e';
  }
  const done = [state.cierre.chkEstructura, state.cierre.chkElectricidad, state.cierre.chkSanitarias, state.cierre.chkAcabados, state.cierre.chkLimpieza].filter(Boolean).length;
  if (document.getElementById('cierreEstado')) document.getElementById('cierreEstado').textContent = `${done}/5 verificaciones`;
}

function renderCadSvg(state) {
  const svg = document.getElementById('cadSvg');
  if (!svg) return;
  const tL = Math.max(1, state.terreno.largo), tA = Math.max(1, state.terreno.ancho);
  const scale = Math.min(300 / tL, 140 / tA);
  const rw = tL * scale, rh = tA * scale, ox = (360 - rw) / 2, oy = (180 - rh) / 2;
  const cw = Math.min(rw, state.estructura.largoConst * scale), ch = Math.min(rh, state.estructura.anchoConst * scale);
  const cx = ox + (rw - cw) / 2, cy = oy + (rh - ch) / 2;
  svg.innerHTML = `
    <rect x="0" y="0" width="360" height="180" fill="#071224" />
    <rect x="${ox}" y="${oy}" width="${rw}" height="${rh}" fill="none" stroke="#38bdf8" stroke-dasharray="5,4" stroke-width="1.5" />
    <text x="${ox + rw / 2}" y="${oy - 5}" fill="#38bdf8" font-size="10" text-anchor="middle">Terreno: ${tL}m × ${tA}m (${(tL * tA).toFixed(0)} m²)</text>
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="rgba(245, 158, 11, 0.18)" stroke="#f59e0b" stroke-width="2" />
    <text x="${cx + cw / 2}" y="${cy + ch / 2}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">Obra ${state.estructura.largoConst}×${state.estructura.anchoConst}m</text>
    <text x="${cx + cw / 2}" y="${cy + ch / 2 + 13}" fill="#94a3b8" font-size="9" text-anchor="middle">${state.estructura.plantas} planta(s) • ${state.estructura.sistemaEstructural}</text>`;
}

function renderTopoSvg(state, calc) {
  const svg = document.getElementById('topoSvg');
  if (!svg) return;
  const t = state.terreno, x1 = 30, x2 = 330, baseY = 120;
  const rise = t.topografia === 'plano' ? 0 : Math.min(75, (t.pendienteGrados / 45) * 75 + (calc.alturaTaludM > 0 ? 12 : 0));
  const yTop = baseY - rise;
  const badge = document.getElementById('topoMeta');
  if (badge) badge.textContent = t.topografia === 'plano' ? 'Terreno plano (0°)' : `Pendiente ${t.pendienteGrados}° • H=${calc.alturaTaludM.toFixed(2)}m • Corte ${calc.volCorteM3.toFixed(1)} m³`;
  svg.innerHTML = `
    <rect x="0" y="0" width="360" height="145" fill="#071224" />
    <line x1="${x1}" y1="${baseY}" x2="${x2}" y2="${baseY}" stroke="#334155" stroke-dasharray="4,3" stroke-width="1" />
    <polygon points="${x1},${baseY} ${x2},${baseY} ${x2},${yTop}" fill="${rise > 0 ? 'rgba(245, 158, 11, 0.22)' : 'rgba(56, 189, 248, 0.15)'}" stroke="#f59e0b" stroke-width="2" />
    <line x1="${x1}" y1="${baseY}" x2="${x2}" y2="${baseY}" stroke="#38bdf8" stroke-width="2" />
    ${rise > 0
      ? `<line x1="${x2}" y1="${baseY}" x2="${x2}" y2="${yTop}" stroke="#ef4444" stroke-width="2" />
         <text x="${x2 - 8}" y="${(baseY + yTop) / 2}" fill="#fecaca" font-size="9" text-anchor="end">Talud ${calc.alturaTaludM.toFixed(2)}m</text>
         <text x="${(x1 + x2) / 2}" y="${baseY - rise / 3 + 4}" fill="#fde68a" font-size="10" text-anchor="middle">Corte: ${calc.volCorteM3.toFixed(1)} m³</text>`
      : `<text x="${(x1 + x2) / 2}" y="${baseY - 12}" fill="#38bdf8" font-size="10" text-anchor="middle">Sin corte${calc.volRellenoM3 > 0 ? ' • Relleno: ' + calc.volRellenoM3.toFixed(1) + ' m³' : ''}</text>`}
    <text x="${x1}" y="${baseY + 14}" fill="#94a3b8" font-size="9">0m</text>
    <text x="${x2}" y="${baseY + 14}" fill="#94a3b8" font-size="9" text-anchor="end">${t.largo}m</text>`;
}
