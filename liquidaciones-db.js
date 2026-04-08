window.saveLiquidacion = async function (data) {
  const { user } = await window.supabaseGetUser();
  if (!user) return { data: null, error: { message: 'No hay sesión activa' } };

  const row = {
    user_id: user.id,
    fecha_liquidacion: data.fechaLiquidacion,
    nombre: data.nombre,
    rut: data.rut,
    cargo: data.cargo,
    fecha_ingreso: data.fechaIngreso,
    sueldo_base: data.sueldoBase,
    comisiones: data.comisiones,
    semana_corrida: data.semanaCorrida,
    gratificacion: data.gratificacion,
    total_imponible: data.totalImponible,
    afp_nombre: data.afpNombre,
    afp_comision_porc: data.afpComisionPorc,
    salud_nombre: data.saludNombre,
    salud_porc: data.saludPorc,
    desc_afp_10: data.descAfp10,
    desc_afp_comision: data.descAfpComision,
    desc_salud: data.descSalud,
    desc_cesantia: data.descCesantia,
    total_descuentos: data.totalDescuentos,
    movilizacion: data.movilizacion,
    colacion: data.colacion,
    sueldo_bruto: data.sueldoBruto,
    sueldo_liquido: data.sueldoLiquido,
  };

  const { data: inserted, error } = await window.supabaseClient
    .from('liquidaciones')
    .insert([row])
    .select();

  return { data: inserted, error };
};

window.loadLiquidaciones = async function () {
  const { data, error } = await window.supabaseClient
    .from('liquidaciones')
    .select('*')
    .order('created_at', { ascending: false });

  return { data: data || [], error };
};

window.updateLiquidacion = async function (id, data) {
  const row = {
    fecha_liquidacion: data.fechaLiquidacion,
    nombre: data.nombre,
    rut: data.rut,
    cargo: data.cargo,
    fecha_ingreso: data.fechaIngreso,
    sueldo_base: data.sueldoBase,
    comisiones: data.comisiones,
    semana_corrida: data.semanaCorrida,
    gratificacion: data.gratificacion,
    total_imponible: data.totalImponible,
    afp_nombre: data.afpNombre,
    afp_comision_porc: data.afpComisionPorc,
    salud_nombre: data.saludNombre,
    salud_porc: data.saludPorc,
    desc_afp_10: data.descAfp10,
    desc_afp_comision: data.descAfpComision,
    desc_salud: data.descSalud,
    desc_cesantia: data.descCesantia,
    total_descuentos: data.totalDescuentos,
    movilizacion: data.movilizacion,
    colacion: data.colacion,
    sueldo_bruto: data.sueldoBruto,
    sueldo_liquido: data.sueldoLiquido,
  };

  const { data: updated, error } = await window.supabaseClient
    .from('liquidaciones')
    .update(row)
    .eq('id', id)
    .select();

  return { data: updated, error };
};

window.deleteLiquidacion = async function (id) {
  const { error } = await window.supabaseClient
    .from('liquidaciones')
    .delete()
    .eq('id', id);

  return { error };
};
