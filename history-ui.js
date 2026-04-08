window.loadHistory = async function () {
  const historyList = document.getElementById('historyList');
  if (!historyList) return;

  historyList.innerHTML = '<p class="history-loading">Cargando historial...</p>';

  const { data, error } = await window.loadLiquidaciones();

  if (error) {
    historyList.innerHTML = '<p class="history-error">Error al cargar el historial.</p>';
    return;
  }

  if (data.length === 0) {
    historyList.innerHTML = '<p class="history-empty">No tienes liquidaciones guardadas.</p>';
    return;
  }

  historyList.innerHTML = data.map((row) => {
    const d = mapRowToData(row);
    return `
      <div class="history-item" data-id="${row.id}">
        <div class="history-summary">
          <span>${row.fecha_liquidacion}</span>
          <span>${row.nombre}</span>
          <span>${row.cargo}</span>
          <span class="history-liquido">${window.fmt(row.sueldo_liquido)}</span>
          <a class="btn-pdf" data-id="${row.id}" href="#">Descargar PDF</a>
          <a class="btn-edit" data-id="${row.id}" href="#">Editar</a>
          <button class="btn-delete" data-id="${row.id}" title="Eliminar">&times;</button>
        </div>
        <div class="history-detail" style="display:none;">
          ${window.renderLiquidacion(d)}
        </div>
      </div>
    `;
  }).join('');

  // Click para expandir/colapsar
  historyList.querySelectorAll('.history-summary').forEach((summary) => {
    summary.addEventListener('click', (e) => {
      if (e.target.classList.contains('btn-delete') || e.target.classList.contains('btn-pdf') || e.target.classList.contains('btn-edit')) return;
      const item = summary.closest('.history-item');
      const detail = item.querySelector('.history-detail');
      const isOpen = detail.style.display !== 'none';

      // Cerrar todos
      historyList.querySelectorAll('.history-detail').forEach((d) => {
        d.style.display = 'none';
      });

      // Abrir el clickeado si estaba cerrado
      if (!isOpen) {
        detail.style.display = 'block';
      }
    });
  });

  // Click para descargar PDF
  historyList.querySelectorAll('.btn-pdf').forEach((link) => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const item = link.closest('.history-item');
      const detail = item.querySelector('.history-detail');

      // Mostrar temporalmente para capturar
      const wasHidden = detail.style.display === 'none';
      if (wasHidden) detail.style.display = 'block';

      link.textContent = 'Generando...';
      link.style.pointerEvents = 'none';

      try {
        const canvas = await html2canvas(detail, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');
        const jsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const imgWidth = pageWidth - 20;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);

        const nombre = item.querySelector('.history-summary span:nth-child(2)').textContent;
        const fecha = item.querySelector('.history-summary span:first-child').textContent;
        pdf.save(`liquidacion_${nombre.replace(/\s+/g, '_')}_${fecha}.pdf`);
      } catch (err) {
        alert('Error al generar PDF: ' + err.message);
      }

      link.textContent = 'Descargar PDF';
      link.style.pointerEvents = '';
      if (wasHidden) detail.style.display = 'none';
    });
  });

  // Click para editar
  historyList.querySelectorAll('.btn-edit').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const item = link.closest('.history-item');
      const id = item.dataset.id;
      const d = mapRowToData(data.find((row) => row.id === id));

      // Cargar datos en el formulario
      document.getElementById('fechaLiquidacion').value = d.fechaLiquidacion || '';
      document.getElementById('nombre').value = d.nombre || '';
      document.getElementById('rut').value = d.rut || '';
      document.getElementById('cargo').value = d.cargo || '';
      document.getElementById('fechaIngreso').value = d.fechaIngreso || '';
      document.getElementById('sueldoBase').value = d.sueldoBase || 0;
      document.getElementById('comisiones').value = d.comisiones || 0;
      document.getElementById('semanaCorrida').value = d.semanaCorrida || 0;
      document.getElementById('movilizacion').value = d.movilizacion || 0;
      document.getElementById('colacion').value = d.colacion || 0;

      // Seleccionar AFP correcta
      const afpSelect = document.getElementById('afpNombre');
      for (let i = 0; i < afpSelect.options.length; i++) {
        if (afpSelect.options[i].getAttribute('data-afp') === d.afpNombre) {
          afpSelect.selectedIndex = i;
          break;
        }
      }

      // Seleccionar salud correcta
      const saludSelect = document.getElementById('salud');
      for (let i = 0; i < saludSelect.options.length; i++) {
        if (saludSelect.options[i].getAttribute('data-salud') === d.saludNombre) {
          saludSelect.selectedIndex = i;
          break;
        }
      }

      // Activar modo edicion
      window.editingId = id;
      const submitBtn = document.querySelector('#formRemuneracion button[type="submit"]');
      submitBtn.textContent = 'Actualizar';
      submitBtn.classList.add('btn-editing');

      // Scroll al formulario
      document.getElementById('formRemuneracion').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Click para eliminar
  historyList.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (!confirm('¿Eliminar esta liquidación?')) return;
      btn.disabled = true;
      const { error } = await window.deleteLiquidacion(id);
      if (error) {
        alert('Error al eliminar: ' + error.message);
        btn.disabled = false;
      } else {
        window.loadHistory();
      }
    });
  });
};

// Convierte una fila de la BD al formato que usa renderLiquidacion
function mapRowToData(row) {
  return {
    fechaLiquidacion: row.fecha_liquidacion,
    nombre: row.nombre,
    rut: row.rut,
    cargo: row.cargo,
    fechaIngreso: row.fecha_ingreso,
    sueldoBase: row.sueldo_base,
    comisiones: row.comisiones,
    semanaCorrida: row.semana_corrida,
    gratificacion: row.gratificacion,
    totalImponible: row.total_imponible,
    afpNombre: row.afp_nombre,
    afpComisionPorc: parseFloat(row.afp_comision_porc),
    saludNombre: row.salud_nombre,
    saludPorc: parseFloat(row.salud_porc),
    descAfp10: row.desc_afp_10,
    descAfpComision: row.desc_afp_comision,
    descSalud: row.desc_salud,
    descCesantia: row.desc_cesantia,
    totalDescuentos: row.total_descuentos,
    movilizacion: row.movilizacion,
    colacion: row.colacion,
    totalNoImponibles: (row.movilizacion || 0) + (row.colacion || 0),
    sueldoBruto: row.sueldo_bruto,
    sueldoLiquido: row.sueldo_liquido,
  };
}
