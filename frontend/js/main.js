/**
 * Alpha Beauty Unisex Salon - Frontend Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initStickyNav();
  initMobileMenu();
  initBookingForm();
  fetchServices();
  
  // Premium Effects
  initCinematicHero();
  initMagneticButtons();
});

/**
 * 1. Scroll Reveal Animations
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.scroll-reveal');
  
  if (!('IntersectionObserver' in window)) {
    // Fallback for older browsers
    elements.forEach(el => el.classList.add('visible'));
    return;
  }
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  });
  
  elements.forEach(el => observer.observe(el));
}

/**
 * 2. Sticky Navigation (Glassmorphism)
 */
function initStickyNav() {
  const navbar = document.getElementById('navbar');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/**
 * 3. Mobile Menu Toggle
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileItems = document.querySelectorAll('.mobile-item');
  
  if (!toggleBtn || !mobileMenu) return;
  
  toggleBtn.addEventListener('click', () => {
    const isActive = mobileMenu.classList.toggle('active');
    
    // Animate hamburger icon (optional enhancement)
    const bars = toggleBtn.querySelectorAll('.bar');
    if (isActive) {
      bars[0].style.transform = 'translateY(4px) rotate(45deg)';
      bars[1].style.transform = 'translateY(-4px) rotate(-45deg)';
    } else {
      bars[0].style.transform = 'none';
      bars[1].style.transform = 'none';
    }
  });
  
  // Close menu on link click
  mobileItems.forEach(item => {
    item.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      const bars = toggleBtn.querySelectorAll('.bar');
      bars[0].style.transform = 'none';
      bars[1].style.transform = 'none';
    });
  });
}

/**
 * 4. Fetch Services from API (Optional Enhancement)
 * Assuming the backend serves items to /api/services
 */
async function fetchServices() {
  try {
    const response = await fetch('/api/services');
    if (response.ok) {
      const result = await response.json();
      const services = result.data || [];
      console.log('Services loaded:', services);
      
      const select = document.getElementById('service');
      if (select && services.length > 0) {
        // Clear existing dynamic options but keep the first placeholder
        const placeholder = select.options[0];
        select.innerHTML = '';
        select.appendChild(placeholder);
        
        services.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s._id;
          opt.textContent = s.name;
          select.appendChild(opt);
        });
      }
    }
  } catch (error) {
    console.error('Failed to fetch services:', error);
  }
}

/**
 * 5. Handle Booking Form Submission
 */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const msgBox = document.getElementById('bookingMessage');
  const submitBtn = document.getElementById('submitBookingBtn');
  
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Disable submit
    submitBtn.disabled = true;
    submitBtn.textContent = 'Booking...';
    msgBox.textContent = '';
    msgBox.className = 'form-feedback';
    
    const formData = {
      clientName: document.getElementById('clientName').value,
      clientPhone: document.getElementById('clientPhone').value,
      serviceId: document.getElementById('service').value, // In a real scenario, this maps to an actual service ID
      date: document.getElementById('date').value,
      time: document.getElementById('time').value,
      status: 'pending'
    };
    
    try {
      const resp = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const result = await resp.json();
      
      if (resp.ok) {
        msgBox.textContent = 'Ritual reserved successfully. We will contact you soon.';
        msgBox.classList.add('success');
        form.reset();
      } else {
        msgBox.textContent = result.message || 'Failed to book. Please try again or call us.';
        msgBox.classList.add('error');
      }
    } catch (err) {
      console.error(err);
      msgBox.textContent = 'Network error. Please try calling us instead.';
      msgBox.classList.add('error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Book Appointment';
    }
  });
}

/**
 * 6. Cinematic Hero Animation (Text Splitter & Cascade)
 */
function initCinematicHero() {
  const hero = document.querySelector('.cinematic-hero');
  if (!hero) return;

  // Split lines into individual characters for the cascade effect
  const lines = document.querySelectorAll('.cinematic-line');
  lines.forEach(line => {
    // Determine inner text. If it contains HTML (like <em>), preserve the tag by taking innerHTML
    // A simplistic split that wraps each letter in <span class="char">
    let content = line.innerText;
    let html = '';
    // Let's do a basic character iteration
    for(let i = 0; i < content.length; i++) {
        let char = content[i];
        if(char === ' ') {
            html += '<span class="char">&nbsp;</span>';
        } else {
            html += `<span class="char">${char}</span>`;
        }
    }
    
    // For the emphasized element, we will retain the em style on the parent or rewrap
    if (line.querySelector('em')) {
      line.innerHTML = `<em>${html}</em>`;
    } else {
      line.innerHTML = html;
    }
  });

  // Trigger animations after a brief delay
  setTimeout(() => {
    const title = document.querySelector('.cinematic-title');
    if (title) title.classList.add('animating');
    
    const chars = document.querySelectorAll('.cinematic-title .char');
    chars.forEach((char, index) => {
      // Stagger each character
      char.style.transitionDelay = `${index * 0.04}s`;
    });
    
    // Trigger tagline and actions fade-in
    hero.classList.add('loaded');
  }, 100);
}

/**
 * 7. Magnetic Elements (Buttons/Logo)
 */
function initMagneticButtons() {
  const magnetics = document.querySelectorAll('[data-magnetic]');
  
  if (window.matchMedia("(pointer: coarse)").matches) return; // Ignore touch
  
  magnetics.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = `translate(0px, 0px)`;
    });
  });
}
