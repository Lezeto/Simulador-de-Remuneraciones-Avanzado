// ============================================
// Configuracion de Supabase
// ============================================
// Reemplazar con los valores de tu proyecto en https://supabase.com
// Settings > API > Project URL y anon/public key
const SUPABASE_URL = 'https://tgvxapnfnctdlgdaxwxa.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kstv8DziGjAM1yd1squuvA_03uXqGnu';

// Inicializar cliente
window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================
// Helpers de autenticacion
// ============================================

window.supabaseSignUp = async function (email, password) {
  const { data, error } = await window.supabaseClient.auth.signUp({ email, password });
  return { data, error };
};

window.supabaseSignIn = async function (email, password) {
  const { data, error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
  return { data, error };
};

window.supabaseSignOut = async function () {
  const { error } = await window.supabaseClient.auth.signOut();
  return { error };
};

window.supabaseGetUser = async function () {
  const { data: { user }, error } = await window.supabaseClient.auth.getUser();
  return { user, error };
};

// ============================================
// Listener de cambio de estado de auth
// ============================================

window.supabaseClient.auth.onAuthStateChange((event, session) => {
  document.dispatchEvent(new CustomEvent('auth-state-change', {
    detail: { event, session }
  }));
});

// ============================================
// Helper compartido para formatear moneda CLP
// ============================================

window.fmt = function (n) {
  return n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
};
