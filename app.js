import { loadState, saveState, resetState } from './state.js';
import { calcularProyecto } from './math-engine.js';
import { validarCovenin } from './covenin-engine.js';
import { calcularAPU } from './apu-engine.js';
import { renderLivePanel } from './renderer.js';
import { renderAdminTable } from './admin-engine.js';

let state = loadState(), normas = {}, precios = {}, tabuladores = {};

async function init() {
  const [nRes, pRes, tRes] = await Promise.all([
    fetch('./data/covenin-normas.json'),
    fetch('./data/materiales-precios.json'),
    fetch('./data/tabuladores-ve.json')
  ]);
  normas = await nRes.json(); precios = await pRes.json(); tabuladores = await tRes.json();
  bindInputs(); bindNavigation(); bindActions(); syncInputsFromState(); updateAll();
}

const setByPath = (o, p, v) => { const k = p.split('.'); let c = o; for (let i = 0; i < k.length - 1; i++) c = c[k[i]]; c[k[k.length - 1]] = v; };
const getByPath = (o, p) => p.split('.').reduce((a, k) => a && a[k], o);

function syncInputsFromState() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    const val = getByPath(state, el.dataset.bind);
    if (el.type === 'checkbox') el.checked = Boolean(val);
    else if (val !== undefined) el.value = val;
  });
  toggleConditionals();
}

function toggleConditionals() {
  document.getElementById('blkArboles')?.classList.toggle('hidden', !state.terreno.talaArboles);
  document.getElementById('blkDemolicion')?.classList.toggle('hidden', !state.terreno.demolicion);
  document.getElementById('blkPendiente')?.classList.toggle('hidden', state.terreno.topografia === 'plano');
  document.getElementById('blkRelleno')?.classList.toggle('hidden', !state.terreno.requiereRelleno);
  document.getElementById('blkAcero')?.classList.toggle('hidden', state.estructura.sistemaEstructural !== 'acero');
  document.getElementById('blkConcreto')?.classList.toggle('hidden', state.estructura.sistemaEstructural !== 'concreto');
}

function bindInputs() {
  document.querySelectorAll('[data-bind]').forEach(el => {
    el.addEventListener('input', () => {
      let val = el.type === 'checkbox' ? el.checked : el.value;
      if (el.type === 'number') val = Number(val) || 0;
      setByPath(state, el.dataset.bind, val);
      saveState(state); toggleConditionals(); updateAll();
    });
  });
}

function showPhase(idx) {
  if ((idx === 5 || idx === 6) && !state.proyectoAprobado) {
    alert('Primero aprueba el proyecto y contrato en la Fase 5 (APU y Contrato).');
    return;
  }
  state.faseActual = idx; saveState(state);
  document.querySelectorAll('.phase-section').forEach((s, i) => s.classList.toggle('hidden', i !== idx));
  document.querySelectorAll('.phase-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
}

function bindNavigation() {
  document.querySelectorAll('.phase-btn').forEach(b => b.addEventListener('click', () => showPhase(Number(b.dataset.phase))));
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => showPhase(Number(b.dataset.goto))));
}

function bindActions() {
  document.getElementById('btnAprobar')?.addEventListener('click', () => {
    state.proyectoAprobado = true; saveState(state);
    document.getElementById('btnPhaseAdmin')?.classList.remove('locked');
    document.getElementById('btnPhaseCierre')?.classList.remove('locked');
    alert('Proyecto y Contrato Aprobados. Se han desbloqueado Ejecución y Finalización.');
    showPhase(5);
  });
  document.getElementById('btnPrintActa')?.addEventListener('click', () => window.print());
  document.getElementById('btnReset')?.addEventListener('click', () => {
    if (confirm('¿Reiniciar todos los datos del proyecto?')) {
      state = resetState(); syncInputsFromState(); updateAll(); showPhase(0);
    }
  });
  document.getElementById('btnAddPersonal')?.addEventListener('click', () => {
    state.personal.push({
      rol: document.getElementById('newRol').value,
      cantidad: Number(document.getElementById('newCant').value) || 1,
      horasDia: 8,
      dias: Number(document.getElementById('newDias').value) || 10
    });
    saveState(state); renderAdminTable(state, tabuladores);
  });
  document.getElementById('adminTableBody')?.addEventListener('click', (e) => {
    const idx = e.target.dataset.removeIdx;
    if (idx !== undefined) { state.personal.splice(Number(idx), 1); saveState(state); renderAdminTable(state, tabuladores); }
  });
}

function updateAll() {
  const calc = calcularProyecto(state, normas);
  const alertas = validarCovenin(state, normas);
  const apu = calcularAPU(state, calc, precios, tabuladores);
  renderLivePanel(state, calc, alertas, apu);
  renderAdminTable(state, tabuladores);
  if (state.proyectoAprobado) {
    document.getElementById('btnPhaseAdmin')?.classList.remove('locked');
    document.getElementById('btnPhaseCierre')?.classList.remove('locked');
  }
}

init();
