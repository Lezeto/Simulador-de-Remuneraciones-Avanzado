// ============================================
// Funcion de calculo: lee el formulario y retorna un objeto con todos los datos
// ============================================

window.calcularLiquidacion = function () {
  const val = (id) => document.getElementById(id).value;
  const num = (id) => {
    const n = parseFloat(val(id));
    return isNaN(n) ? 0 : n;
  };

  // Datos personales
  const fechaLiquidacion = val('fechaLiquidacion');
  const nombre = val('nombre');
  const rut = val('rut');
  const cargo = val('cargo');
  const fechaIngreso = val('fechaIngreso');

  // Haberes imponibles
  const sueldoBase = num('sueldoBase');
  const comisiones = num('comisiones');
  const semanaCorrida = num('semanaCorrida');
  const gratificacion = Math.round((sueldoBase + comisiones + semanaCorrida) * 0.25);
  const totalImponible = sueldoBase + comisiones + semanaCorrida + gratificacion;

  // Prevision y salud
  const afpSelect = document.getElementById('afpNombre');
  const afpComisionPorc = parseFloat(afpSelect.value) || 0;
  const afpNombre = afpSelect.options[afpSelect.selectedIndex]?.getAttribute('data-afp') || '';

  const saludSelect = document.getElementById('salud');
  const saludPorc = parseFloat(saludSelect.value) || 0;
  const saludNombre = saludSelect.options[saludSelect.selectedIndex]?.getAttribute('data-salud') || '';

  // Descuentos
  const descAfp10 = Math.round(totalImponible * 0.10);
  const descAfpComision = Math.round(totalImponible * (afpComisionPorc / 100));
  const descSalud = Math.round(totalImponible * (saludPorc / 100));
  const descCesantia = Math.round(totalImponible * 0.03);
  const totalDescuentos = descAfp10 + descAfpComision + descSalud + descCesantia;

  // Haberes no imponibles
  const movilizacion = num('movilizacion');
  const colacion = num('colacion');
  const totalNoImponibles = movilizacion + colacion;

  // Totales
  const sueldoBruto = totalImponible + totalNoImponibles;
  const sueldoLiquido = sueldoBruto - totalDescuentos;

  return {
    fechaLiquidacion, nombre, rut, cargo, fechaIngreso,
    sueldoBase, comisiones, semanaCorrida, gratificacion, totalImponible,
    afpNombre, afpComisionPorc, saludNombre, saludPorc,
    descAfp10, descAfpComision, descSalud, descCesantia, totalDescuentos,
    movilizacion, colacion, totalNoImponibles,
    sueldoBruto, sueldoLiquido,
  };
};

// ============================================
// Funcion de renderizado: genera el HTML de la liquidacion
// ============================================

window.renderLiquidacion = function (d) {
  const f = window.fmt;
  return `
    <div class="liquidacion">
      <section class="datos-personales">
        <div class="encabezado">
          <h3>Liquidación de Sueldo</h3>
          <div class="fecha">Fecha: ${d.fechaLiquidacion || '-'}</div>
        </div>
        <div class="grid-datos">
          <div><strong>Nombre:</strong> ${d.nombre || '-'}</div>
          <div><strong>RUT:</strong> ${d.rut || '-'}</div>
          <div><strong>Cargo:</strong> ${d.cargo || '-'}</div>
          <div><strong>Fecha de ingreso:</strong> ${d.fechaIngreso || '-'}</div>
        </div>
      </section>

      <section class="haberes-imponibles">
        <h4>Haberes imponibles</h4>
        <div class="row"><span>Sueldo base</span><span>${f(d.sueldoBase)}</span></div>
        <div class="row"><span>Comisiones</span><span>${f(d.comisiones)}</span></div>
        <div class="row"><span>Semana corrida</span><span>${f(d.semanaCorrida)}</span></div>
        <div class="row"><span>Gratificación legal (25%)</span><span>${f(d.gratificacion)}</span></div>
        <div class="row total"><span>Total imponible</span><span>${f(d.totalImponible)}</span></div>
      </section>

      <section class="descuentos">
        <h4>Descuentos</h4>
        <div class="row"><span>AFP 10%</span><span>- ${f(d.descAfp10)}</span></div>
        <div class="row"><span>Comisión ${d.afpNombre} (${d.afpComisionPorc.toFixed(2)}%)</span><span>- ${f(d.descAfpComision)}</span></div>
        <div class="row"><span>Salud ${d.saludNombre} (${d.saludPorc}%)</span><span>- ${f(d.descSalud)}</span></div>
        <div class="row"><span>Seguro de cesantía (3%)</span><span>- ${f(d.descCesantia)}</span></div>
        <div class="row total"><span>Total descuentos</span><span>- ${f(d.totalDescuentos)}</span></div>
      </section>

      <section class="haberes-no-imponibles">
        <h4>Haberes no imponibles</h4>
        <div class="row"><span>Movilización</span><span>${f(d.movilizacion)}</span></div>
        <div class="row"><span>Colación</span><span>${f(d.colacion)}</span></div>
        <div class="row total"><span>Total no imponibles</span><span>${f(d.totalNoImponibles)}</span></div>
      </section>

      <section class="totales">
        <h4>Totales</h4>
        <div class="row"><span>Sueldo bruto</span><span>${f(d.sueldoBruto)}</span></div>
        <div class="row enfasis"><span>Líquido a pago</span><span>${f(d.sueldoLiquido)}</span></div>
      </section>
    </div>
  `;
};

// ============================================
// Toast de notificacion
// ============================================

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'save-toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ============================================
// Handler del formulario
// ============================================

// Estado de edicion (null = creando nueva, string = ID de liquidacion editandose)
window.editingId = null;

document.getElementById('formRemuneracion').addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = window.calcularLiquidacion();

  // Renderizar la liquidacion
  document.getElementById('resultado').innerHTML = window.renderLiquidacion(data);

  // Guardar o actualizar en Supabase si hay sesion activa
  const { user } = await window.supabaseGetUser();
  if (user) {
    if (window.editingId) {
      const { error } = await window.updateLiquidacion(window.editingId, data);
      if (error) {
        showToast('Error al actualizar: ' + error.message);
      } else {
        showToast('Liquidación actualizada');
        cancelEditing();
        window.loadHistory();
      }
    } else {
      const { error } = await window.saveLiquidacion(data);
      if (error) {
        showToast('Error al guardar: ' + error.message);
      } else {
        showToast('Liquidación guardada');
        window.loadHistory();
      }
    }
  }
});

function cancelEditing() {
  window.editingId = null;
  const submitBtn = document.querySelector('#formRemuneracion button[type="submit"]');
  submitBtn.textContent = 'Calcular';
  submitBtn.classList.remove('btn-editing');
}
