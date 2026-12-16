/* ==========================================================================
   AGASAJO NAVIDEÑO - SINDICATO DE AUXILIARES HOSPITAL JULIO ENDARA
   JavaScript Principal - Modular y Elegante
   ========================================================================== */

// ==========================================================================
// CONFIGURACIÓN CENTRALIZADA
// ==========================================================================
const CONFIG = {
  eventDate: new Date('2026-12-19T12:00:00').getTime(),
  eventTitle: 'Agasajo Navideño - Sindicato de Auxiliares Hospital Julio Endara',
  eventLocation: 'La Chimenea - Parrillas & Restaurant, Quito',
  youtubeVideoId: 'EKkzbbLYPuI',
  storageKeys: {
    galleryBefore: 'agasajo_gallery_before',
    galleryAfter: 'agasajo_gallery_after'
  },
  timeline: [
    { time: '11:30', title: 'Recepción y Bienvenida', desc: 'Cóctel de bienvenida y entrega de credenciales', icon: '🥂' },
    { time: '12:30', title: 'Almuerzo Navideño', desc: 'Buffet especial con platos tradicionales y estaciones en vivo', icon: '🍽️' },
    { time: '14:30', title: 'Palabras de la Directiva', desc: 'Saludo del Presidente y reconocimiento a socios destacados', icon: '🎤' },
    { time: '15:00', title: 'Sorteos y Sorpresas', desc: 'Grandes premios para socios y sus familias', icon: '🎁' },
    { time: '16:00', title: 'Música y Baile', desc: 'Orquesta en vivo para cerrar la noche con alegría', icon: '🎶' },
    { time: '17:30', title: 'Despedida y Cierre', desc: 'Entrega de recuerdos navideños y agradecimientos', icon: '🎄' }
  ]
};

// ==========================================================================
// UTILIDADES
// ==========================================================================
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
};

const formatNumber = (num) => String(num).padStart(2, '0');

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// ==========================================================================
// 1. SOBRE ELEGANTE DE APERTURA (ENVELOPE ANIMATION)
// ==========================================================================
class EnvelopeManager {
  constructor() {
    this.overlay = $('#envelopeOverlay');
    this.envelope = $('#envelope');
    this.mainContent = $('#mainContent');
    this.particlesContainer = $('#envelopeParticles');
    this.typewriterText = $('#typewriterText');
    this.isOpen = false;
    this.isDragging = false;
    this.dragStartY = 0;
    this.dragCurrentY = 0;
    this.tiltX = 0;
    this.tiltY = 0;
    this.init();
  }

  init() {
    if (!this.overlay || !this.envelope) return;

    // Click/tap para abrir
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay || e.target.closest('.envelope')) {
        this.open();
        this.tryPlayAudio();
      }
    });

    this.overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.open();
        this.tryPlayAudio();
      }
    });

    // Drag-to-open (touch y mouse)
    this.bindDragEvents();

    // Efecto 3D tilt siguiendo el cursor
    this.bindTiltEffect();

    // Typewriter effect
    this.initTypewriter();

    // Auto-abrir después de 5 segundos si no hay interacción
    setTimeout(() => {
      if (!this.isOpen) this.open();
    }, 5000);
  }

  bindDragEvents() {
    const handleStart = (e) => {
      if (this.isOpen) return;
      const point = e.touches ? e.touches[0] : e;
      this.isDragging = true;
      this.dragStartY = point.clientY;
      this.dragCurrentY = point.clientY;
      this.envelope.classList.add('dragging');
      this.envelope.style.transition = 'none';
    };

    const handleMove = (e) => {
      if (!this.isDragging || this.isOpen) return;
      e.preventDefault();
      const point = e.touches ? e.touches[0] : e;
      this.dragCurrentY = point.clientY;
      const deltaY = this.dragStartY - this.dragCurrentY;

      // Solo abrir si se arrastra hacia arriba
      if (deltaY > 0) {
        const progress = Math.min(deltaY / 150, 1); // 150px para apertura completa
        this.envelope.style.transform = `perspective(1000px) rotateX(${-progress * 30}deg)`;

        // Abrir automáticamente si se arrastra lo suficiente
        if (progress >= 0.6) {
          this.isDragging = false;
          this.open();
        }
      }
    };

    const handleEnd = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.envelope.classList.remove('dragging');
      this.envelope.style.transition = '';
      this.envelope.style.transform = '';
    };

    // Mouse events
    this.envelope.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    // Touch events
    this.envelope.addEventListener('touchstart', handleStart, { passive: false });
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
  }

  bindTiltEffect() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    this.overlay.addEventListener('mousemove', (e) => {
      if (this.isOpen || this.isDragging) return;

      const rect = this.envelope.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      this.tiltX = (e.clientY - centerY) / 15; // Rotación en X (hacia arriba/abajo)
      this.tiltY = (centerX - e.clientX) / 15; // Rotación en Y (izquierda/derecha)

      // Limitar rotación
      this.tiltX = Math.max(-8, Math.min(8, this.tiltX));
      this.tiltY = Math.max(-8, Math.min(8, this.tiltY));

      this.envelope.style.transform = `perspective(1000px) rotateX(${this.tiltX}deg) rotateY(${this.tiltY}deg)`;
    });

    this.overlay.addEventListener('mouseleave', () => {
      if (this.isOpen || this.isDragging) return;
      this.envelope.style.transition = 'transform 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
      this.envelope.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
      setTimeout(() => {
        if (!this.isOpen && !this.isDragging) {
          this.envelope.style.transition = '';
        }
      }, 500);
    });
  }

  initTypewriter() {
    if (!this.typewriterText) return;
    const text = this.typewriterText.textContent;
    this.typewriterText.textContent = '';
    this.typewriterText.style.width = '0';
    this.typewriterText.style.borderRight = '2px solid #8B4513';

    let i = 0;
    const type = () => {
      if (i <= text.length && !this.isOpen) {
        this.typewriterText.textContent = text.slice(0, i);
        i++;
        setTimeout(type, 50);
      } else if (this.isOpen) {
        this.typewriterText.textContent = text;
        this.typewriterText.style.width = '100%';
      }
    };

    // Iniciar después de un pequeño delay
    setTimeout(type, 800);
  }

  createParticles() {
    if (!this.particlesContainer) return;

    const particleCount = 18;
    const centerX = this.envelope.offsetWidth / 2;
    const centerY = this.envelope.offsetHeight / 2;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'envelope-particle';

      const angle = (i / particleCount) * Math.PI * 2;
      const distance = 80 + Math.random() * 60;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 40; // Hacia arriba

      particle.style.setProperty('--tx', `${tx}px`);
      particle.style.setProperty('--ty', `${ty}px`);
      particle.style.left = `${centerX}px`;
      particle.style.top = `${centerY}px`;
      particle.style.animationDelay = `${Math.random() * 0.3}s`;

      // Variar colores
      const colors = ['#FFD700', '#FFF1B0', '#FFE066', '#D4AF37', '#FFF8DC'];
      particle.style.background = colors[Math.floor(Math.random() * colors.length)];
      particle.style.boxShadow = `0 0 10px ${particle.style.background}`;

      this.particlesContainer.appendChild(particle);
    }

    // Limpiar partículas después de la animación
    setTimeout(() => {
      this.particlesContainer.innerHTML = '';
    }, 1500);
  }

  tryPlayAudio() {
    if (window.audioPlayerManager) {
      window.audioPlayerManager.autoPlay();
    }
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;

    // Crear partículas mágicas
    this.createParticles();

    this.envelope.classList.add('open');
    this.overlay.classList.add('opening');

    setTimeout(() => {
      this.overlay.hidden = true;
      this.mainContent.hidden = false;
      this.mainContent.style.animation = 'fadeIn 0.8s var(--ease-out) forwards';
      document.body.style.overflow = '';
      this.initScrollSnap();
      this.initScrollAnimations();
      this.initCountdown();
      this.initYouTubePlayer();
      this.initGalleries();
      this.initLightbox();
      this.initMap();
      this.initTimeline();
      this.initSnowCanvas();
      this.initHeroParallax();
      this.initScrollDown();
    }, 1000);
  }

  initScrollSnap() {
    // Activar scroll-snap después de un pequeño delay para permitir la animación de entrada
    setTimeout(() => {
      document.documentElement.classList.add('scroll-snap');
    }, 1200);

    // Navegación con rueda del ratón / trackpad - snap a la siguiente/anterior sección
    let isScrolling = false;
    let scrollTimeout = null;

    const sections = ['hero', 'details', 'timeline', 'map', 'gallery-before', 'gallery-after'];
    let currentSectionIndex = 0;

    const scrollToSection = (index) => {
      if (index < 0 || index >= sections.length) return;
      const target = $(`#${sections[index]}`);
      if (target) {
        isScrolling = true;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        currentSectionIndex = index;

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          isScrolling = false;
        }, 800);
      }
    };

    // Actualizar índice actual basado en scroll
    const updateCurrentSection = () => {
      const scrollY = window.scrollY + window.innerHeight / 2;
      sections.forEach((id, index) => {
        const section = $(`#${id}`);
        if (section) {
          const rect = section.getBoundingClientRect();
          const absoluteTop = rect.top + window.scrollY;
          const absoluteBottom = absoluteTop + rect.height;
          if (scrollY >= absoluteTop && scrollY < absoluteBottom) {
            currentSectionIndex = index;
          }
        }
      });
    };

    // Wheel event para snap navigation
    window.addEventListener('wheel', (e) => {
      if (isScrolling) return;

      // Solo activar en desktop
      if (window.innerWidth <= 768) return;

      const direction = e.deltaY > 0 ? 1 : -1;

      // Debounce
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        updateCurrentSection();
        scrollToSection(currentSectionIndex + direction);
      }, 50);
    }, { passive: true });

    // Touch swipe para móvil
    let touchStartY = 0;
    let touchStartX = 0;

    window.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (window.innerWidth > 768) return;

      const touchEndY = e.changedTouches[0].clientY;
      const touchEndX = e.changedTouches[0].clientX;
      const deltaY = touchStartY - touchEndY;
      const deltaX = touchStartX - touchEndX;

      // Solo swipe vertical significativo
      if (Math.abs(deltaY) > 50 && Math.abs(deltaY) > Math.abs(deltaX)) {
        updateCurrentSection();
        const direction = deltaY > 0 ? 1 : -1;
        scrollToSection(currentSectionIndex + direction);
      }
    }, { passive: true });

    // Teclado: flechas arriba/abajo, PageUp/PageDown, Home/End
    window.addEventListener('keydown', (e) => {
      if (isScrolling) return;

      const targetInput = e.target.closest('input, textarea, select');
      if (targetInput) return; // No interceptar si está en un input

      let newIndex = currentSectionIndex;

      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          newIndex = currentSectionIndex + 1;
          break;
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          newIndex = currentSectionIndex - 1;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = sections.length - 1;
          break;
        default:
          return;
      }

      updateCurrentSection();
      scrollToSection(newIndex);
    });

    // Actualizar índice al hacer scroll manual
    let scrollUpdateTimeout = null;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollUpdateTimeout);
      scrollUpdateTimeout = setTimeout(updateCurrentSection, 100);
    }, { passive: true });
  }

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    $$('[data-animate]').forEach(el => observer.observe(el));
  }

  initCountdown() {
    new CountdownManager();
  }

  initYouTubePlayer() {
    window.audioPlayerManager = new AudioPlayerManager();
  }

  initGalleries() {
    new GalleryManager('before');
    new GalleryManager('after');
  }

  initLightbox() {
    new LightboxManager();
  }

  initMap() {
    // Mapa se carga automáticamente via iframe
  }

  initTimeline() {
    new TimelineManager();
  }

  initSnowCanvas() {
    new SnowCanvasManager();
  }

  initHeroParallax() {
    const heroBg = $('.hero-bg');
    const heroFrame = $('.hero-frame');
    if (!heroBg || window.innerWidth <= 768) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const hero = $('.hero');
          if (hero) {
            const heroRect = hero.getBoundingClientRect();
            const heroCenter = heroRect.top + heroRect.height / 2;
            const viewportCenter = window.innerHeight / 2;
            const distance = (viewportCenter - heroCenter) * 0.3;

            if (Math.abs(distance) < 100) {
              heroBg.style.transform = `translateY(${distance * 0.5}px)`;
              heroFrame.style.transform = `translateY(${distance * 0.3}px)`;
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  initScrollDown() {
    const btn = $('#scrollDownBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        $('#details')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }
}

// ==========================================================================
// 2. CUENTA REGRESIVA CON FLIP ANIMATION
// ==========================================================================
class CountdownManager {
  constructor() {
    this.elements = {
      days: $('#countdownDays'),
      hours: $('#countdownHours'),
      minutes: $('#countdownMinutes'),
      seconds: $('#countdownSeconds')
    };
    this.interval = null;
    this.prevValues = { days: -1, hours: -1, minutes: -1, seconds: -1 };
    this.init();
  }

  init() {
    if (!this.elements.days) return;
    this.update();
    this.interval = setInterval(() => this.update(), 1000);
  }

  update() {
    const now = Date.now();
    const distance = CONFIG.eventDate - now;

    if (distance <= 0) {
      this.complete();
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    this.updateValue(this.elements.days, days, 'days');
    this.updateValue(this.elements.hours, hours, 'hours');
    this.updateValue(this.elements.minutes, minutes, 'minutes');
    this.updateValue(this.elements.seconds, seconds, 'seconds');
  }

  updateValue(el, value, key) {
    const formatted = formatNumber(value);
    if (this.prevValues[key] !== value && this.prevValues[key] !== -1) {
      this.flip(el, formatted);
    } else {
      el.textContent = formatted;
    }
    this.prevValues[key] = value;
  }

  flip(el, newValue) {
    el.classList.add('flipping');
    // Wait for the flip animation midpoint to change the text
    setTimeout(() => {
      el.textContent = newValue;
    }, 300);
    setTimeout(() => {
      el.classList.remove('flipping');
    }, 600);
  }

  complete() {
    clearInterval(this.interval);
    $$('.countdown-value').forEach(el => el.textContent = '00');
    $$('.countdown-heading').forEach(el => el.textContent = '¡La celebración ha comenzado! 🎄');
  }
}

// ==========================================================================
// 3. AUDIO PLAYER FLOTANTE (HTML5)
// ==========================================================================
class AudioPlayerManager {
  constructor() {
    this.player = $('#audioPlayer');
    this.toggle = $('#audioToggle');
    this.audio = $('#bgMusic');
    this.isMuted = false;
    this.init();
  }

  init() {
    if (!this.player || !this.toggle || !this.audio) return;

    this.toggle.addEventListener('click', () => this.toggleMute());
    this.toggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleMute();
      }
    });

    // Intentar reproducir automáticamente (los navegadores lo bloquean sin interacción)
    this.audio.play().catch(() => {
      // Autoplay bloqueado, esperar interacción del usuario
      console.log('Autoplay bloqueado, esperando interacción');
    });

    // Reintentar al primer click/touch en la página
    const tryPlay = () => {
      this.audio.play().catch(() => {});
      document.removeEventListener('click', tryPlay);
      document.removeEventListener('touchstart', tryPlay);
    };
    document.addEventListener('click', tryPlay);
    document.addEventListener('touchstart', tryPlay);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.audio.muted = this.isMuted;
    this.toggle.classList.toggle('muted', this.isMuted);
    this.toggle.setAttribute('aria-label', this.isMuted ? 'Activar música' : 'Silenciar música');
    this.toggle.setAttribute('aria-pressed', this.isMuted.toString());
  }

  autoPlay() {
    this.audio.play().catch(() => {
      console.log('No se pudo reproducir automáticamente');
    });
  }
}

// ==========================================================================
// 4. GALERÍAS (ANTES Y DESPUÉS)
// ==========================================================================
class GalleryManager {
  constructor(type) {
    this.type = type; // 'before' | 'after'
    this.storageKey = CONFIG.storageKeys[`gallery${type.charAt(0).toUpperCase() + type.slice(1)}`];
    this.grid = $(`#galleryGrid${type.charAt(0).toUpperCase() + type.slice(1)}`);
    this.uploadZone = $(`#uploadZone${type.charAt(0).toUpperCase() + type.slice(1)}`);
    this.uploadTrigger = $(`#uploadTrigger${type.charAt(0).toUpperCase() + type.slice(1)}`);
    this.fileInput = $(`#fileInput${type.charAt(0).toUpperCase() + type.slice(1)}`);
    this.photos = this.loadPhotos();
    this.init();
  }

  init() {
    if (!this.grid) return;
    this.render();
    this.bindUploadEvents();
  }

  loadPhotos() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error cargando galería:', e);
      return [];
    }
  }

  savePhotos() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.photos));
    } catch (e) {
      console.error('Error guardando galería:', e);
      this.showToast('Error al guardar la foto. Espacio insuficiente.', 'error');
    }
  }

  bindUploadEvents() {
    if (!this.uploadZone || !this.uploadTrigger || !this.fileInput) return;

    this.uploadTrigger.addEventListener('click', () => this.fileInput.click());

    this.fileInput.addEventListener('change', (e) => {
      this.handleFiles(e.target.files);
      e.target.value = '';
    });

    // Drag & Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      this.uploadZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      this.uploadZone.addEventListener(eventName, () => this.uploadZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      this.uploadZone.addEventListener(eventName, () => this.uploadZone.classList.remove('dragover'), false);
    });

    this.uploadZone.addEventListener('drop', (e) => {
      this.handleFiles(e.dataTransfer.files);
    }, false);
  }

  handleFiles(files) {
    [...files].forEach(file => {
      if (!file.type.startsWith('image/')) {
        this.showToast('Solo se permiten imágenes', 'error');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.showToast('La imagen supera 5MB', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const photo = {
          id: generateId(),
          src: e.target.result,
          name: file.name,
          date: new Date().toISOString(),
          type: this.type
        };
        this.photos.unshift(photo);
        this.savePhotos();
        this.render();
        this.showToast('Foto subida correctamente 🎄');
      };
      reader.readAsDataURL(file);
    });
  }

  render() {
    if (!this.grid) return;

    if (this.photos.length === 0) {
      this.grid.innerHTML = `
        <div class="gallery-empty" style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted);">
          <p style="font-size: 1.2rem; margin-bottom: 0.5rem;">${this.type === 'before' ? '📷' : '🎄'}</p>
          <p>${this.type === 'before' ? 'No hay fotos navideñas aún. ¡Sé el primero en compartir!' : 'Las fotos del evento aparecerán aquí después del 19 de diciembre'}</p>
        </div>
      `;
      return;
    }

    // Create DOM elements first to measure images
    const fragment = document.createDocumentFragment();

    this.photos.forEach((photo, index) => {
      const article = document.createElement('article');
      article.className = 'gallery-card';
      article.dataset.index = index;
      article.dataset.id = photo.id;
      article.role = 'listitem';
      article.tabIndex = 0;
      article.setAttribute('aria-label', `Foto subida el ${new Date(photo.date).toLocaleDateString('es-ES')}`);

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.name;
      img.loading = 'lazy';
      img.addEventListener('load', () => {
        const aspect = img.naturalWidth / img.naturalHeight;
        if (aspect > 1.5) article.classList.add('wide');
        else if (aspect < 0.7) article.classList.add('tall');
      });

      const overlay = document.createElement('div');
      overlay.className = 'gallery-overlay';
      overlay.innerHTML = `<span class="gallery-caption">${photo.name}</span>`;

      const credit = document.createElement('span');
      credit.className = 'photo-credit';
      credit.textContent = this.type === 'before' ? '📷 Recuerdo' : '🎄 Evento';

      article.append(img, overlay, credit);
      fragment.appendChild(article);
    });

    this.grid.innerHTML = '';
    this.grid.appendChild(fragment);

    // Bind click para lightbox
    $$('.gallery-card', this.grid).forEach(card => {
      card.addEventListener('click', () => this.openLightbox(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.openLightbox(card);
        }
      });
    });
  }

  openLightbox(card) {
    const index = parseInt(card.dataset.index, 10);
    const photo = this.photos[index];
    if (!photo) return;

    window.lightboxManager.open(this.photos, index);
  }

  showToast(message, type = 'success') {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'toast show' + (type === 'error' ? ' error' : '');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
}

// ==========================================================================
// 5. LIGHTBOX
// ==========================================================================
class LightboxManager {
  constructor() {
    this.lightbox = $('#lightbox');
    this.img = $('#lightboxImg');
    this.caption = $('#lightboxCaption');
    this.closeBtn = $('#lightboxClose');
    this.prevBtn = $('#lightboxPrev');
    this.nextBtn = $('#lightboxNext');
    this.currentPhotos = [];
    this.currentIndex = 0;
    this.init();
  }

  init() {
    if (!this.lightbox) return;

    this.closeBtn.addEventListener('click', () => this.close());
    this.prevBtn.addEventListener('click', () => this.navigate(-1));
    this.nextBtn.addEventListener('click', () => this.navigate(1));

    this.lightbox.addEventListener('click', (e) => {
      if (e.target === this.lightbox) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (this.lightbox.hidden) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.navigate(-1);
      if (e.key === 'ArrowRight') this.navigate(1);
    });
  }

  open(photos, index) {
    this.currentPhotos = photos;
    this.currentIndex = index;
    this.update();
    this.lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    // Focus para accesibilidad
    setTimeout(() => this.closeBtn.focus(), 100);
  }

  close() {
    this.lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  navigate(dir) {
    this.currentIndex = (this.currentIndex + dir + this.currentPhotos.length) % this.currentPhotos.length;
    this.update();
  }

  update() {
    const photo = this.currentPhotos[this.currentIndex];
    if (!photo) return;

    this.img.src = photo.src;
    this.img.alt = photo.name;
    this.caption.textContent = photo.name;
  }
}

// ==========================================================================
// 7. TIMELINE / CRONOGRAMA
// ==========================================================================
class TimelineManager {
  constructor() {
    this.container = $('#timelineContainer');
    this.init();
  }

  init() {
    if (!this.container) return;
    this.render();
  }

  render() {
    this.container.innerHTML = CONFIG.timeline.map((item, index) => `
      <article class="timeline-item" data-animate="fade-up" style="transition-delay: ${index * 100}ms;">
        <div class="timeline-marker">
          <span class="timeline-dot" aria-hidden="true"></span>
        </div>
        <div class="timeline-content">
          <div class="timeline-time">${item.time}</div>
          <div class="timeline-icon" aria-hidden="true">${item.icon}</div>
          <h3 class="timeline-title">${item.title}</h3>
          <p class="timeline-desc">${item.desc}</p>
        </div>
      </article>
    `).join('');
  }
}

// ==========================================================================
// 8. CANVAS DE NIEVE Y PARTÍCULAS DORADAS (CON INTERACCIÓN)
// ==========================================================================
class SnowCanvasManager {
  constructor() {
    this.canvas = $('#snowCanvas');
    this.ctx = null;
    this.particles = [];
    this.animationId = null;
    this.lastTime = 0;
    this.mouse = { x: -9999, y: -9999, active: false };
    this.touch = { x: -9999, y: -9999, active: false };
    this.init();
  }

  init() {
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.createParticles();
    this.animate();

    window.addEventListener('resize', debounce(() => this.resize(), 250));

    // Mouse interaction
    this.canvas.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.active = true;
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.mouse.active = false;
    });

    // Touch interaction
    this.canvas.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      this.touch.x = touch.clientX;
      this.touch.y = touch.clientY;
      this.touch.active = true;
    }, { passive: true });

    this.canvas.addEventListener('touchend', () => {
      this.touch.active = false;
    });

    // Respetar prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      this.particles = this.particles.filter(p => p.type === 'gold');
    }
    mediaQuery.addEventListener('change', (e) => {
      if (e.matches) {
        this.particles = this.particles.filter(p => p.type === 'gold');
      } else {
        this.createParticles();
      }
    });
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createParticles() {
    const count = Math.min(150, Math.floor((this.canvas.width * this.canvas.height) / 15000));
    this.particles = [];

    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < 0.15;
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: isGold ? Math.random() * 3 + 2 : Math.random() * 2 + 1,
        speedX: isGold ? (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 0.3,
        speedY: isGold ? Math.random() * 0.3 + 0.1 : Math.random() * 1 + 0.5,
        opacity: isGold ? Math.random() * 0.5 + 0.5 : Math.random() * 0.6 + 0.2,
        type: isGold ? 'gold' : 'snow',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.01,
        baseSpeedY: isGold ? Math.random() * 0.3 + 0.1 : Math.random() * 1 + 0.5
      });
    }
  }

  animate(currentTime = 0) {
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    if (!this.ctx) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Determine interaction point
    const interactionX = this.mouse.active ? this.mouse.x : (this.touch.active ? this.touch.x : -9999);
    const interactionY = this.mouse.active ? this.mouse.y : (this.touch.active ? this.touch.y : -9999);
    const hasInteraction = this.mouse.active || this.touch.active;

    this.particles.forEach(p => {
      // Apply interaction influence
      if (hasInteraction) {
        const dx = p.x - interactionX;
        const dy = p.y - interactionY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 150;

        if (dist < maxDist && dist > 0) {
          const force = (1 - dist / maxDist) * 0.8;
          p.x += (dx / dist) * force * deltaTime * 0.06;
          p.y += (dy / dist) * force * deltaTime * 0.06;

          // Increase opacity near cursor
          p.opacity = Math.min(1, p.opacity + 0.02);
        }
      }

      p.x += p.speedX * deltaTime * 0.06;
      p.y += p.speedY * deltaTime * 0.06;
      p.rotation += p.rotationSpeed * deltaTime * 0.06;

      // Reset si sale de pantalla
      if (p.y > this.canvas.height + 10) {
        p.y = -10;
        p.x = Math.random() * this.canvas.width;
        p.speedY = p.baseSpeedY;
        p.opacity = p.type === 'gold' ? Math.random() * 0.5 + 0.5 : Math.random() * 0.6 + 0.2;
      }
      if (p.x > this.canvas.width + 10) p.x = -10;
      if (p.x < -10) p.x = this.canvas.width + 10;

      this.drawParticle(p);
    });

    this.animationId = requestAnimationFrame((t) => this.animate(t));
  }

  drawParticle(p) {
    if (!this.ctx) return;

    this.ctx.save();
    this.ctx.translate(p.x, p.y);
    this.ctx.rotate(p.rotation);
    this.ctx.globalAlpha = p.opacity;

    if (p.type === 'gold') {
      // Partícula dorada brillante
      const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      gradient.addColorStop(0, '#FFF1B0');
      gradient.addColorStop(0.5, '#FFD700');
      gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');
      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      this.ctx.fill();

      // Brillo central
      this.ctx.fillStyle = '#FFF8DC';
      this.ctx.beginPath();
      this.ctx.arc(0, 0, p.size * 0.3, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      // Copo de nieve simple
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      this.ctx.beginPath();
      this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  destroy() {
    cancelAnimationFrame(this.animationId);
  }
}

// ==========================================================================
// INICIALIZACIÓN
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Prevenir scroll hasta que se abra el sobre
  document.body.style.overflow = 'hidden';

  // Inicializar gestor del sobre
  window.envelopeManager = new EnvelopeManager();

  // Exponer lightbox globalmente para las galerías
  window.lightboxManager = new LightboxManager();
});

// Agregar keyframes para spinner del botón
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);