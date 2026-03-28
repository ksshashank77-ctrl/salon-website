/**
 * Alpha Beauty Unisex Salon - Admin Dashboard Logic
 */
const TOKEN_KEY = 'alpha_admin_token';
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {
  checkAuthAndRender();
  initNotifications();
  
  // Binding Event Listeners
  const loginForm = document.getElementById('adminLoginForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const refreshBtn = document.getElementById('refreshBtn');
  const toggleSettingsBtn = document.getElementById('toggleSettingsBtn');
  const settingsForm = document.getElementById('settingsForm');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
  if (refreshBtn) refreshBtn.addEventListener('click', fetchAppointments);
  
  if (toggleSettingsBtn) {
    toggleSettingsBtn.addEventListener('click', () => {
      const section = document.getElementById('settingsSection');
      const isHidden = section.style.display === 'none';
      section.style.display = isHidden ? 'block' : 'none';
      toggleSettingsBtn.textContent = isHidden ? 'Back to Intel' : 'Security Settings';
      document.getElementById('dashboardTitle').textContent = isHidden ? 'Security Settings' : 'Reservation Intel';
      document.getElementById('appointmentsSection').style.display = isHidden ? 'none' : 'block';
      if (isHidden) fetchMe();
    });
  }

  if (settingsForm) settingsForm.addEventListener('submit', handleSettingsUpdate);
});

async function fetchMe() {
  const token = localStorage.getItem(TOKEN_KEY);
  try {
    const res = await fetch(`${API_BASE}/users/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const result = await res.json();
    if (res.ok) {
      document.getElementById('updateName').value = result.data.name || '';
      document.getElementById('updateEmail').value = result.data.email || '';
      document.getElementById('updatePhone').value = result.data.phone || '';
    }
  } catch (err) { console.error(err); }
}

async function handleSettingsUpdate(e) {
  e.preventDefault();
  const token = localStorage.getItem(TOKEN_KEY);
  const saveBtn = document.getElementById('saveSettingsBtn');
  const feedback = document.getElementById('settingsFeedback');

  const name = document.getElementById('updateName').value;
  const email = document.getElementById('updateEmail').value;
  const password = document.getElementById('updatePassword').value;
  const phone = document.getElementById('updatePhone').value;

  saveBtn.disabled = true;
  saveBtn.textContent = 'Updating...';

  try {
    const res = await fetch(`${API_BASE}/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name, email, password: password || undefined, phone })
    });

    const result = await res.json();
    if (res.ok) {
      feedback.textContent = 'Profile updated successfully.';
      feedback.className = 'form-feedback success';
      document.getElementById('updatePassword').value = '';
    } else {
      feedback.textContent = result.message || 'Update failed.';
      feedback.className = 'form-feedback error';
    }
  } catch (err) {
    feedback.textContent = 'Network error during update.';
    feedback.className = 'form-feedback error';
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Changes';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;
  const loginBtn = document.getElementById('loginBtn');
  const feedback = document.getElementById('loginFeedback');

  loginBtn.disabled = true;
  loginBtn.textContent = 'Authenticating...';
  feedback.textContent = '';
  feedback.className = 'form-feedback';

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (res.ok && data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      checkAuthAndRender();
    } else {
      feedback.textContent = data.message || 'Invalid credentials';
      feedback.classList.add('error');
    }
  } catch (err) {
    feedback.textContent = 'Network error during login.';
    feedback.classList.add('error');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Authenticate';
  }
}

function handleLogout() {
  localStorage.removeItem(TOKEN_KEY);
  checkAuthAndRender();
}

function checkAuthAndRender() {
  const token = localStorage.getItem(TOKEN_KEY);
  const loginView = document.getElementById('loginView');
  const dashboardView = document.getElementById('dashboardView');

  if (token) {
    loginView.style.display = 'none';
    dashboardView.style.display = 'block';
    fetchAppointments();
  } else {
    loginView.style.display = 'flex';
    dashboardView.style.display = 'none';
  }
}

async function fetchAppointments() {
  const token = localStorage.getItem(TOKEN_KEY);
  const tbody = document.getElementById('appointmentsList');
  if (!token || !tbody) return;

  tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem;">Loading intelligence...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/appointments`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.status === 401 || res.status === 403) {
      handleLogout(); // Token expired or invalid
      return;
    }

    const data = await res.json();
    if (res.ok && data.data) {
      renderAppointmentsTable(data.data);
    } else {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding:3rem; color:red;">${data.message || 'Failed to load'}</td></tr>`;
    }
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem; color:red;">Network Error loading data.</td></tr>';
  }
}

function renderAppointmentsTable(appointments) {
  const tbody = document.getElementById('appointmentsList');
  
  if (appointments.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem;">No upcoming reservations found.</td></tr>';
    return;
  }

  const rows = appointments.map(appt => {
    // Handling populated DB objects gracefully
    const clientName = appt.user ? appt.user.name : (appt.clientName || 'N/A');
    const clientPhone = appt.user ? appt.user.phone : (appt.clientPhone || 'N/A');
    const serviceName = appt.service ? appt.service.name : 'Custom / Unspecified';
    const serviceDetails = appt.service ? `${serviceName} <br><small style="opacity:0.7">${appt.service.duration} mins • ₹${appt.service.price}</small>` : serviceName;

    const dateStr = new Date(`${appt.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    
    // Status Select Options
    const options = ['pending', 'confirmed', 'completed', 'cancelled']
      .map(s => `<option value="${s}" ${appt.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`)
      .join('');

    return `
      <tr>
        <td data-label="Date / Time"><strong>${dateStr}</strong><br><small style="opacity: 0.8">${appt.time}</small></td>
        <td data-label="Client">${clientName}</td>
        <td data-label="Contact">${clientPhone}</td>
        <td data-label="Service">${serviceDetails}</td>
        <td data-label="Status"><span class="status-badge status-${appt.status}">${appt.status}</span></td>
        <td data-label="Actions">
          <select class="action-dropdown" onchange="updateStatus('${appt._id}', this.value)">
            ${options}
          </select>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = rows.join('');
}

/**
 * 8. Push Notification Subscription
 */
const VAPID_PUBLIC_KEY = 'BEIlnSufA0ElCkCOxmhwdnadKWeHfsfNSDIqfJGH5UloDSAHfHOpi33VP4Kq8wl6IMxE1RH4wiCDq2rsJhxo2vA';

async function initNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.warn('Push messaging is not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('sw.js');
    console.log('SW Registered');

    // Check existing subscription
    const existingSub = await registration.pushManager.getSubscription();
    if (existingSub) {
      console.log('Already subscribed');
      return;
    }

    // Add a button to the header if not subscribed
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
      const btn = document.createElement('button');
      btn.className = 'btn btn-secondary';
      btn.id = 'subscribePushBtn';
      btn.textContent = 'Enable Mobile Alerts';
      btn.style.marginLeft = '1rem';
      btn.addEventListener('click', () => subscribeUser(registration));
      headerActions.appendChild(btn);
    }
  } catch (err) {
    console.error('SW Registration failed', err);
  }
}

async function subscribeUser(registration) {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      alert('Notification permission denied');
      return;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    const token = localStorage.getItem(TOKEN_KEY);
    const res = await fetch(`${API_BASE}/notifications/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(subscription)
    });

    if (res.ok) {
      alert('Notifications enabled! You will now receive alerts for new bookings.');
      const btn = document.getElementById('subscribePushBtn');
      if (btn) btn.remove();
    }
  } catch (err) {
    console.error('Subscription failed', err);
    alert('Failed to enable notifications.');
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Exposed globally for inline binding
window.updateStatus = async function(appointmentId, newStatus) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;

  try {
    const res = await fetch(`${API_BASE}/appointments/${appointmentId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    if (res.ok) {
      // Opt: show brief toast notification
      fetchAppointments(); // Refresh the list to reflect accurate DB data and UI colors
    } else {
      alert("Failed to update status. Are you an admin?");
      fetchAppointments(); // re-sync if failed
    }
  } catch (err) {
    alert("Network error updating status.");
  }
};
