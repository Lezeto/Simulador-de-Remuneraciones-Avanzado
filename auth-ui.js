document.addEventListener('DOMContentLoaded', () => {
  const authFormContainer = document.getElementById('authFormContainer');
  const userInfo = document.getElementById('userInfo');
  const userEmail = document.getElementById('userEmail');
  const authError = document.getElementById('authError');
  const btnLogin = document.getElementById('btnLogin');
  const btnRegister = document.getElementById('btnRegister');
  const btnLogout = document.getElementById('btnLogout');
  const historySection = document.getElementById('historySection');
  const formRemuneracion = document.getElementById('formRemuneracion');
  const authMessage = document.getElementById('authMessage');

  function showError(msg) {
    authError.textContent = msg;
    setTimeout(() => { authError.textContent = ''; }, 5000);
  }

  function setAuthUI(session) {
    if (session) {
      authFormContainer.style.display = 'none';
      userInfo.style.display = 'flex';
      userEmail.textContent = session.user.email;
      historySection.style.display = 'block';
      if (authMessage) authMessage.style.display = 'none';
      window.loadHistory();
    } else {
      authFormContainer.style.display = 'flex';
      userInfo.style.display = 'none';
      userEmail.textContent = '';
      historySection.style.display = 'none';
      if (authMessage) authMessage.style.display = 'block';
      const historyList = document.getElementById('historyList');
      if (historyList) historyList.innerHTML = '';
    }
  }

  // Login
  btnLogin.addEventListener('click', async () => {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    if (!email || !password) {
      showError('Ingresa correo y contraseña.');
      return;
    }
    btnLogin.disabled = true;
    const { error } = await window.supabaseSignIn(email, password);
    btnLogin.disabled = false;
    if (error) {
      showError('Error al iniciar sesión: ' + error.message);
    }
  });

  // Registro
  btnRegister.addEventListener('click', async () => {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    if (!email || !password) {
      showError('Ingresa correo y contraseña.');
      return;
    }
    if (password.length < 6) {
      showError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    btnRegister.disabled = true;
    const { data, error } = await window.supabaseSignUp(email, password);
    btnRegister.disabled = false;
    if (error) {
      showError('Error al registrarse: ' + error.message);
    } else if (data.user && !data.session) {
      showError('Revisa tu correo para confirmar tu cuenta.');
    }
  });

  // Logout
  btnLogout.addEventListener('click', async () => {
    const { error } = await window.supabaseSignOut();
    if (error) {
      showError('Error al cerrar sesión.');
    }
  });

  // Escuchar cambios de auth
  document.addEventListener('auth-state-change', (e) => {
    const { event, session } = e.detail;
    setAuthUI(session);
  });

  // Restaurar sesion al cargar
  window.supabaseClient.auth.getSession().then(({ data: { session } }) => {
    setAuthUI(session);
  });
});
