/* ==========================================================================
   Doctor Search & Filtering System
   ========================================================================== */

const DEFAULT_DOCTOR_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='60' fill='%230ea5e9' fill-opacity='0.15'/><circle cx='60' cy='46' r='20' fill='%230ea5e9'/><path d='M25 105c0-19.33 15.67-35 35-35s35 15.67 35 35' fill='%230ea5e9'/><path d='M56 46h8M60 42v8' stroke='white' stroke-width='2.5' stroke-linecap='round'/></svg>";

const DoctorSearch = {
  currentDoctors: [],

  async fetchDoctors(overrideParams = {}) {
    const nameInput = document.getElementById('filter-name');
    const deptInput = document.getElementById('filter-dept');
    const feeInput  = document.getElementById('filter-fee');

    const params = {
      name: nameInput ? nameInput.value.trim() : '',
      department: deptInput ? deptInput.value.trim() : '',
      max_fee: feeInput ? feeInput.value.trim() : '',
      ...overrideParams
    };

    // Filter out empty params
    const activeParams = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== '' && v !== null && v !== undefined) {
        activeParams[k] = v;
      }
    }

    const container = document.getElementById('search-doctors-results');
    if (container) {
      container.innerHTML = '<div style="text-align:center; padding: 2rem; color: var(--text-muted);"><div style="font-size: 1.5rem; margin-bottom: 0.5rem;">🔍</div>Searching specialist doctors...</div>';
    }

    try {
      const queryString = new URLSearchParams(activeParams).toString();
      const res = await fetch(`/api/doctors${queryString ? '?' + queryString : ''}`);
      const data = await res.json();
      this.currentDoctors = data.doctors || [];
      this.renderDoctorsList(this.currentDoctors);
    } catch (err) {
      console.error('Error fetching doctors:', err);
      if (container) {
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: var(--accent-rose);">Failed to load doctors: ${err.message}</div>`;
      }
    }
  },

  resetFilters() {
    const nameInput = document.getElementById('filter-name');
    const deptInput = document.getElementById('filter-dept');
    const feeInput  = document.getElementById('filter-fee');

    if (nameInput) nameInput.value = '';
    if (deptInput) deptInput.value = '';
    if (feeInput) feeInput.value = '';

    this.fetchDoctors({});
  },

  renderDoctorsList(doctors) {
    const container = document.getElementById('search-doctors-results');
    if (!container) return;

    if (doctors.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: var(--text-secondary); background: var(--bg-secondary); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem;">👨‍⚕️</div>
          <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem;">No doctors found matching your criteria.</h3>
          <p style="margin: 0; font-size: 0.9rem;">Try searching with a different name, department, or click "Reset Filters".</p>
          <button class="btn btn-secondary btn-sm" style="margin-top: 1rem;" onclick="DoctorSearch.resetFilters()">Clear Filters</button>
        </div>
      `;
      return;
    }

    container.innerHTML = doctors.map(doc => `
      <div class="doctor-card">
        <img src="${doc.profile_image || DEFAULT_DOCTOR_AVATAR}" alt="${doc.name}" class="doctor-card-img" style="background: var(--bg-primary);">
        <div class="doctor-card-info">
          <h3>${doc.name}</h3>
          <div class="doc-specialty">${doc.specialization} • ${doc.qualification || 'MBBS'}</div>
          <div class="doc-meta">
            <span>🏥 ${doc.hospital || 'Specialized Clinic'}</span>
            <span>⏱ ${doc.experience_years || 5} Years Exp.</span>
            <span>⭐ ${doc.rating || 4.8} / 5.0</span>
          </div>
          <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
            📅 Available: ${Array.isArray(doc.available_days) ? doc.available_days.join(', ') : 'Mon, Wed, Fri'} (${doc.available_time || '10:00 AM - 04:00 PM'})
          </div>
          <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
            <span style="font-weight: 700; color: var(--accent-emerald); font-size: 1.1rem;">৳${doc.fee || 1000}</span>
            <button class="btn btn-primary btn-sm" onclick="DoctorSearch.openBookingModal(${doc.id}, '${doc.name.replace(/'/g, "\\'")}', ${doc.fee || 1000})">Book Consultation</button>
            <button class="btn btn-secondary btn-sm" onclick="DoctorSearch.viewDoctorDetail(${doc.id})">View Profile</button>
          </div>
        </div>
      </div>
    `).join('');
  },

  async viewDoctorDetail(docId) {
    try {
      const res = await fetch(`/api/doctors/${docId}`);
      const data = await res.json();
      const doc = data.doctor;
      if (!doc) return;

      const container = document.getElementById('doctor-detail-container');
      container.innerHTML = `
        <div class="card-panel">
          <div style="display: flex; gap: 2rem; align-items: flex-start; flex-wrap: wrap;">
            <img src="${doc.profile_image || DEFAULT_DOCTOR_AVATAR}" style="width: 140px; height: 140px; border-radius: var(--radius-lg); object-fit: cover; border: 3px solid var(--accent-blue); background: var(--bg-primary);">
            <div style="flex: 1;">
              <h2 style="font-size: 2rem; font-weight: 700;">${doc.name}</h2>
              <p style="color: var(--accent-blue); font-weight: 600; font-size: 1.1rem;">${doc.specialization} — ${doc.qualification || 'MBBS'}</p>
              <p style="color: var(--text-secondary); margin: 0.5rem 0;">🏥 ${doc.hospital || 'Specialized Clinic'} | ⏱ ${doc.experience_years || 5} Years Experience</p>
              <div style="display: flex; gap: 1rem; margin: 1rem 0;">
                <span class="badge badge-active">Rating: ${doc.rating || 4.8} ★</span>
                <span class="badge badge-patient">Consultation Fee: ৳${doc.fee || 1000}</span>
              </div>
              <p style="color: var(--text-primary); margin-bottom: 1.5rem;">${doc.about || 'Experienced medical professional committed to providing exceptional care.'}</p>
              <button class="btn btn-primary" onclick="DoctorSearch.openBookingModal(${doc.id}, '${doc.name.replace(/'/g, "\\'")}', ${doc.fee || 1000})">Book Instant Appointment</button>
            </div>
        </div>

        <div class="card-panel">
          <h3 class="panel-title" style="margin-bottom: 1rem;">Patient Reviews & Feedback (${doc.reviews ? doc.reviews.length : 0})</h3>
          ${doc.reviews && doc.reviews.length > 0 ? doc.reviews.map(r => `
            <div style="background: var(--bg-primary); border: 1px solid var(--border-color); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 0.75rem;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
                <strong>${r.patient_name}</strong>
                <span style="color: var(--accent-amber);">★ ${r.rating} / 5</span>
              </div>
              <p style="font-size: 0.9rem; color: var(--text-secondary);">${r.comment}</p>
            </div>
          `).join('') : '<p style="color: var(--text-muted);">No reviews yet. Be the first patient to leave a review!</p>'}
        </div>
      `;

      App.navigateTo('doctor-detail');
    } catch (err) {
      console.error(err);
    }
  },

  openBookingModal(docId, docName, fee) {
    const user = Auth.getUser();
    if (!user) {
      App.showToast('Please sign in to book an appointment.', 'info');
      App.openAuthModal('login');
      return;
    }

    document.getElementById('booking-doc-id').value = docId;
    document.getElementById('booking-doc-name').textContent = docName;
    document.getElementById('booking-doc-fee').textContent = `৳${fee}`;
    
    // Set min date to today
    const dateInput = document.getElementById('booking-date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;

    App.openModal('modal-appointment');
  }
};
