export function renderAdminTable(state, tabuladores) {
  const tbody = document.getElementById('adminTableBody');
  if (!tbody) return;
  let sumHH = 0, sumCost = 0;
  const fcasFactor = 1 + (tabuladores.fcas_porcentaje / 100);
  tbody.innerHTML = state.personal.map((p, idx) => {
    const tarifa = tabuladores.tarifas_mano_obra_hora_usd[p.rol] || 3.5;
    const hh = p.cantidad * p.horasDia * p.dias;
    const costo = hh * tarifa * fcasFactor;
    sumHH += hh; sumCost += costo;
    return `<tr><td>${p.rol}</td><td class="num">${p.cantidad}</td><td class="num">${p.dias}</td><td class="num">${hh} HH</td><td class="num">$${costo.toFixed(2)}</td><td class="num"><button class="btn-secondary" data-remove-idx="${idx}" style="padding:3px 7px;">✕</button></td></tr>`;
  }).join('');
  if (document.getElementById('adminTotalHH')) document.getElementById('adminTotalHH').textContent = `${sumHH} Horas-Hombre`;
  if (document.getElementById('adminTotalCost')) document.getElementById('adminTotalCost').textContent = `$${sumCost.toFixed(2)} (incl. ${tabuladores.fcas_porcentaje}% FCAS)`;
}
