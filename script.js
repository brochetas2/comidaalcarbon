/* ==========================================================================
   BROCHETAS MTR - COMPORTAMIENTOS DINÁMICOS
   LOGICA DE COMPONENTES INTERACTIVOS, CANVAS Y WHATSAPP (VANILLA JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // CONFIGURACIÓN Y CONSTANTES
  // ==========================================================================
  const WHATSAPP_NUMBER = '573013675885'; // Formato internacional sin símbolos
  
  // Frases de venta para cada slide
  const SLIDER_COPY = [
    { title: 'EL VERDADERO <br><span class="highlight">SABOR</span><br>AL CARBÓN', subtitle: 'Brochetas que encienden tus sentidos' },
    { title: 'AQUÍ SE VIENE <br><span class="highlight">A COMER</span><br>DE VERDAD', subtitle: 'Tu antojo tiene nombre: Brochetas MTR' },
    { title: 'PURO FUEGO, <br><span class="highlight">PURO</span><br>SABOR', subtitle: 'Una mordida y quieres repetir' },
    { title: 'TU ANTOJO <br><span class="highlight">TIENE NOMBRE:</span><br>BROCHETAS MTR', subtitle: 'Brochetas que encienden tus sentidos' },
    { title: 'UNA MORDIDA <br><span class="highlight">Y QUIERES</span><br>REPETIR', subtitle: 'El verdadero sabor al carbón' },
    { title: 'BROCHETAS QUE <br><span class="highlight">ENCIENDEN</span><br>SENTIDOS', subtitle: 'Puro fuego, puro sabor' },
    { title: 'AQUÍ SE VIENE <br><span class="highlight">A COMER</span><br>DE VERDAD', subtitle: 'Puro fuego, puro sabor' }
  ];

  // ==========================================================================
  // 1. PANTALLA DE CARGA (PRELOADER) Y SIMULACIÓN
  // ==========================================================================
  const preloader = document.getElementById('preloader');
  const progressPercent = document.querySelector('.preloader-progress');
  const statusText = document.querySelector('.preloader-status');
  
  // Deshabilitar scroll al cargar
  document.body.classList.add('no-scroll');

  // Animación del Preloader Canvas (Brasas del Fogón)
  const preloaderCanvas = document.getElementById('preloader-canvas');
  const pCtx = preloaderCanvas.getContext('2d');
  let preloaderParticles = [];
  
  function resizePreloaderCanvas() {
    preloaderCanvas.width = window.innerWidth;
    preloaderCanvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizePreloaderCanvas);
  resizePreloaderCanvas();

  class PreloaderParticle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * preloaderCanvas.width;
      this.y = preloaderCanvas.height + Math.random() * 50;
      this.size = Math.random() * 4 + 1;
      this.speedY = -(Math.random() * 3 + 1);
      this.speedX = (Math.random() - 0.5) * 1.5;
      this.opacity = Math.random() * 0.8 + 0.2;
      this.color = `rgba(245, ${120 + Math.floor(Math.random() * 60)}, 63, ${this.opacity})`;
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.opacity -= 0.005;
      
      if (this.y < -20 || this.opacity <= 0) {
        this.reset();
      }
    }
    draw() {
      pCtx.beginPath();
      pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      pCtx.fillStyle = this.color;
      pCtx.fill();
    }
  }

  // Inicializar partículas del preloader
  for (let i = 0; i < 40; i++) {
    preloaderParticles.push(new PreloaderParticle());
  }

  let preloaderAnimationId;
  function animatePreloader() {
    pCtx.clearRect(0, 0, preloaderCanvas.width, preloaderCanvas.height);
    preloaderParticles.forEach(p => {
      p.update();
      p.draw();
    });
    preloaderAnimationId = requestAnimationFrame(animatePreloader);
  }

  let preloaderStarted = false;
  function startPreloaderFlow() {
    if (preloaderStarted) return;
    preloaderStarted = true;

    // Asegurar que el preloader sea visible y limpio de estilos inline que causan conflicto
    if (preloader) {
      preloader.classList.remove('fade-out');
      preloader.style.display = 'flex';
      preloader.style.opacity = '';
      preloader.style.visibility = '';
    }

    animatePreloader();

    // Simulación de carga fluida
    let progress = 0;
    const statusPhrases = [
      'Preparando la leña...',
      'Encendiendo los carbones...',
      'Avivando las brasas...',
      'Calentando la parrilla...',
      '¡Listo para servir!'
    ];

    const loadingInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 2;
      if (progress >= 100) {
        progress = 100;
        clearInterval(loadingInterval);
        
        // Fin de la carga
        if (progressPercent) progressPercent.style.width = '100%';
        if (statusText) statusText.textContent = statusPhrases[statusPhrases.length - 1];
        
        setTimeout(() => {
          // Desvanecimiento preloader
          if (preloader) {
            preloader.classList.add('fade-out');
            setTimeout(() => {
              preloader.style.display = 'none';
            }, 800); // 800ms coincide con la transición CSS
          }
          document.body.classList.remove('no-scroll');
          cancelAnimationFrame(preloaderAnimationId);
          
          // Activar aparición del chat flotante tras 3 segundos
          setTimeout(() => {
            const chatBubble = document.getElementById('chat-bubble-container');
            if (chatBubble) chatBubble.style.opacity = '1';
          }, 3000);

        }, 600);
      } else {
        if (progressPercent) progressPercent.style.width = `${progress}%`;
        // Cambiar texto de estado según el progreso
        const phraseIndex = Math.floor((progress / 100) * (statusPhrases.length - 1));
        if (statusText) statusText.textContent = statusPhrases[phraseIndex];
      }
    }, 100);
  }

  // ==========================================================================
  // LÓGICA DEL POP-UP PROMOCIONAL MÓVIL (CAMPANIA)
  // ==========================================================================
  const popupOverlay = document.getElementById('campaign-popup');
  const campaignVideo = document.getElementById('campaign-video');
  const showCampaignPopup = true; // CAMBIAR A false PARA ACTIVAR VALIDACIÓN DE SESIÓN EN PRODUCCIÓN
  const campaignSeen = sessionStorage.getItem("campaignPopupSeen") === "true";
  
  const isMobile = window.innerWidth <= 768;
  const shouldShowPopup = isMobile && (showCampaignPopup || !campaignSeen);

  let fallbackTimeout;

  function initCampaignPopup() {
    if (!popupOverlay || !campaignVideo) {
      startPreloaderFlow();
      return;
    }

    // Mostrar el popup
    popupOverlay.style.display = 'flex';
    
    // Desactivar scroll
    document.body.classList.add('no-scroll');

    // Botón de Silencio/Sonido flotante
    const campaignUnmuteBtn = document.getElementById('campaign-unmute-btn');
    const soundMutedIcon = campaignUnmuteBtn ? campaignUnmuteBtn.querySelector('.sound-muted-icon') : null;
    const soundOnIcon = campaignUnmuteBtn ? campaignUnmuteBtn.querySelector('.sound-on-icon') : null;
    const unmuteBtnText = campaignUnmuteBtn ? campaignUnmuteBtn.querySelector('span') : null;

    function syncUnmuteButtonState() {
      if (!campaignUnmuteBtn) return;
      if (campaignVideo.muted) {
        if (soundMutedIcon) soundMutedIcon.classList.remove('hidden');
        if (soundOnIcon) soundOnIcon.classList.add('hidden');
        if (unmuteBtnText) unmuteBtnText.textContent = 'Activar Sonido';
        campaignUnmuteBtn.style.animation = 'campaignPulseBtn 2s infinite';
      } else {
        if (soundMutedIcon) soundMutedIcon.classList.add('hidden');
        if (soundOnIcon) soundOnIcon.classList.remove('hidden');
        if (unmuteBtnText) unmuteBtnText.textContent = 'Silenciar';
        campaignUnmuteBtn.style.animation = 'none';
      }
    }

    // Intentar reproducir el video con sonido inicialmente
    campaignVideo.muted = false;
    campaignVideo.play()
      .then(() => {
        syncUnmuteButtonState();
      })
      .catch(err => {
        console.log('Autoplay con sonido prevenido. Reintentando silenciado...', err);
        campaignVideo.muted = true;
        syncUnmuteButtonState();
        campaignVideo.play().catch(err2 => {
          console.log('Autoplay silenciado también falló:', err2);
        });
      });

    // Evento de clic en el botón de silenciar/activar
    if (campaignUnmuteBtn) {
      campaignUnmuteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        campaignVideo.muted = !campaignVideo.muted;
        syncUnmuteButtonState();
      });
    }

    // Evento de clic en el propio video para silenciar/activar sonido
    campaignVideo.addEventListener('click', () => {
      campaignVideo.muted = !campaignVideo.muted;
      syncUnmuteButtonState();
    });

    // Temporizador de Fallback (3 segundos)
    fallbackTimeout = setTimeout(() => {
      console.log("Fallback activado: el video tardó demasiado en cargar.");
      closeCampaignPopup();
    }, 3000);

    // Cancelar el fallback si el video comienza a reproducirse
    campaignVideo.addEventListener('playing', () => {
      clearTimeout(fallbackTimeout);
    });

    // Cerrar automáticamente cuando el video termine
    campaignVideo.addEventListener('ended', () => {
      closeCampaignPopup();
    });

    // Botones del Pop-up
    const campaignWaBtn = document.getElementById('campaign-btn-wa');
    if (campaignWaBtn) {
      campaignWaBtn.addEventListener('click', () => {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola, vi el anuncio del Festival del Perro Bandidog en Lorica. ¡Quiero más información!")}`, '_blank', 'noopener');
        closeCampaignPopup();
      });
    }

    const campaignMenuBtn = document.getElementById('campaign-btn-menu');
    if (campaignMenuBtn) {
      campaignMenuBtn.addEventListener('click', () => {
        window.location.hash = '#menu';
        closeCampaignPopup();
      });
    }

    const campaignSkipBtn = document.getElementById('campaign-btn-skip');
    if (campaignSkipBtn) {
      campaignSkipBtn.addEventListener('click', () => {
        closeCampaignPopup();
      });
    }
  }

  function closeCampaignPopup() {
    clearTimeout(fallbackTimeout);
    
    if (campaignVideo) {
      campaignVideo.pause();
    }

    if (popupOverlay) {
      popupOverlay.style.opacity = '0';
      setTimeout(() => {
        popupOverlay.style.display = 'none';
      }, 500);
    }

    // Guardar en sessionStorage que ya se vio la campaña
    sessionStorage.setItem("campaignPopupSeen", "true");

    // Iniciar preloader y continuar flujo normal
    startPreloaderFlow();
  }

  // DISPACHO DE FLUJOS SEGÚN DISPOSITIVO
  if (shouldShowPopup) {
    // Es móvil y debe ver el popup primero
    if (preloader) {
      preloader.style.display = 'none';
    }
    initCampaignPopup();
  } else {
    // Es escritorio o móvil que ya vio el popup
    if (popupOverlay) {
      popupOverlay.style.display = 'none';
    }
    startPreloaderFlow();
  }



  // ==========================================================================
  // 2. CANVAS DE PARTICULAS DE BRASAS / FUEGO EN EL FONDO GENERAL
  // ==========================================================================
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let bgParticles = [];

  function resizeBgCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeBgCanvas);
  resizeBgCanvas();

  class BgParticle {
    constructor() {
      this.reset();
      // Empezar en alturas aleatorias para no ver una ola inicial
      this.y = Math.random() * bgCanvas.height;
    }
    reset() {
      this.x = Math.random() * bgCanvas.width;
      this.y = bgCanvas.height + Math.random() * 20;
      this.size = Math.random() * 3 + 0.5;
      this.speedY = -(Math.random() * 1.5 + 0.5);
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color = `rgba(245, ${100 + Math.floor(Math.random() * 80)}, 63, ${this.opacity})`;
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.opacity -= 0.001;

      if (this.y < -10 || this.opacity <= 0) {
        this.reset();
      }
    }
    draw() {
      bgCtx.beginPath();
      bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      bgCtx.fillStyle = this.color;
      bgCtx.fill();
    }
  }

  // Inicializar partículas de fondo (menos densidad para no saturar)
  const numBgParticles = Math.min(60, Math.floor(window.innerWidth / 20));
  for (let i = 0; i < numBgParticles; i++) {
    bgParticles.push(new BgParticle());
  }

  function animateBgParticles() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    bgParticles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animateBgParticles);
  }
  animateBgParticles();


  // ==========================================================================
  // 3. NAVEGACIÓN Y MENÚ HAMBURGUESA (MOBILE)
  // ==========================================================================
  const menuToggle = document.getElementById('menu-toggle-btn');
  const sidebar = document.getElementById('sidebar');
  const menuOverlay = document.getElementById('menu-overlay');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMenu() {
    menuToggle.classList.toggle('active');
    sidebar.classList.toggle('active');
    menuOverlay.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    sidebar.classList.remove('active');
    menuOverlay.classList.remove('active');
    document.body.classList.remove('no-scroll');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }
  if (menuOverlay) {
    menuOverlay.addEventListener('click', closeMenu);
  }

  // Cerrar menú al hacer clic en enlaces e indicar activo
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Remover clase activo
      navLinks.forEach(l => l.classList.remove('active'));
      // Agregar al actual
      link.classList.add('active');
      closeMenu();
    });
  });

  // Highlight activo en nav al hacer scroll (Scrollspy robusto)
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPosition = window.scrollY || document.documentElement.scrollTop;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      
      if (scrollPosition >= (sectionTop - 160) && scrollPosition < (sectionTop + sectionHeight - 160)) {
        current = section.getAttribute('id');
      }
    });
    
    // Fallback al llegar al tope del hero
    if (scrollPosition < 80) {
      current = 'inicio';
    }

    if (current) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
          link.classList.add('active');
        }
      });
    }
  });


  // ==========================================================================
  // 4. HERO SLIDER & TRANSICIONES DE FRASES
  // ==========================================================================
  const slides = document.querySelectorAll('.hero-slide');
  const heroTitle = document.getElementById('hero-title');
  const heroSubtitle = document.getElementById('hero-subtitle');
  const sliderPrev = document.getElementById('slider-prev');
  const sliderNext = document.getElementById('slider-next');
  const sliderDotsContainer = document.getElementById('slider-dots');
  
  let currentSlide = 0;
  const slideIntervalTime = 5500; // 5.5 segundos por slide
  let slideTimer;

  // Generar dots dinámicamente
  slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('slider-dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
      goToSlide(index);
      resetSlideTimer();
    });
    sliderDotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll('.slider-dot');

  function updateTexts(index) {
    // Transición desvanecida elegante para títulos
    heroTitle.style.opacity = 0;
    heroSubtitle.style.opacity = 0;
    heroTitle.style.transform = 'translateY(15px)';
    heroSubtitle.style.transform = 'translateY(10px)';

    setTimeout(() => {
      heroTitle.innerHTML = SLIDER_COPY[index].title;
      heroSubtitle.textContent = SLIDER_COPY[index].subtitle;
      
      heroTitle.style.opacity = 1;
      heroSubtitle.style.opacity = 1;
      heroTitle.style.transform = 'translateY(0)';
      heroSubtitle.style.transform = 'translateY(0)';
    }, 400); // Sincronizado con CSS transition
  }

  function goToSlide(index) {
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide = (index + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    updateTexts(currentSlide);
  }

  function nextSlide() {
    goToSlide(currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(currentSlide - 1);
  }

  function startSlideTimer() {
    slideTimer = setInterval(nextSlide, slideIntervalTime);
  }

  function resetSlideTimer() {
    clearInterval(slideTimer);
    startSlideTimer();
  }

  if (sliderNext) sliderNext.addEventListener('click', () => { nextSlide(); resetSlideTimer(); });
  if (sliderPrev) sliderPrev.addEventListener('click', () => { prevSlide(); resetSlideTimer(); });

  // Inicializar slider timer
  startSlideTimer();


  // ==========================================================================
  // 5. CARTA DIGITAL INTERACTIVA (CANTIDADES & PEDIDO POR WHATSAPP)
  // ==========================================================================
  const productCards = document.querySelectorAll('.product-card');

  productCards.forEach(card => {
    const minusBtn = card.querySelector('.qty-btn.minus');
    const plusBtn = card.querySelector('.qty-btn.plus');
    const qtyInput = card.querySelector('.qty-input');
    const orderBtn = card.querySelector('.btn-order');
    
    const productName = card.getAttribute('data-product');
    const productPrice = parseInt(card.getAttribute('data-price'));

    // Botón menos
    minusBtn.addEventListener('click', () => {
      let currentVal = parseInt(qtyInput.value);
      if (currentVal > 1) {
        qtyInput.value = currentVal - 1;
      }
    });

    // Botón más
    plusBtn.addEventListener('click', () => {
      let currentVal = parseInt(qtyInput.value);
      if (currentVal < 99) {
        qtyInput.value = currentVal + 1;
      }
    });

    // Validar entrada manual del input
    qtyInput.addEventListener('change', () => {
      let val = parseInt(qtyInput.value);
      if (isNaN(val) || val < 1) {
        qtyInput.value = 1;
      } else if (val > 99) {
        qtyInput.value = 99;
      }
    });

    // Botón de pedido WhatsApp
    orderBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const qty = parseInt(qtyInput.value);
      const subtotal = qty * productPrice;
      
      // Formatear precio para el mensaje (ej: 20000 -> 20.000)
      const formattedTotal = new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0
      }).format(subtotal).replace('COP', '').trim();

      // Construcción del mensaje prellenado personalizado
      let message = '';
      if (productName.includes('Carne x')) {
        message = `Hola, quiero pedir ${qty} ${productName} por ${formattedTotal}. ¿Está disponible?`;
      } else if (productName.includes('Suizo')) {
        message = `Hola, quiero pedir ${qty} ${productName} de ${formattedTotal}. ¿Me confirmas disponibilidad?`;
      } else {
        message = `Hola, quiero pedir ${qty} ${productName} por ${formattedTotal}. ¿Me confirmas disponibilidad y tiempo de entrega?`;
      }

      // Codificar mensaje y redirigir
      const encodedMsg = encodeURIComponent(message);
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
      
      window.open(waUrl, '_blank', 'noopener');
    });
  });


  // ==========================================================================
  // 6. CHAT FLOTANTE CON EL PERRO (PERSONAJE OFICIAL)
  // ==========================================================================
  const dogTriggerBtn = document.getElementById('dog-trigger-btn');
  const dogChatPanel = document.getElementById('dog-chat-panel');
  const chatBubbleContainer = document.getElementById('chat-bubble-container');
  const chatBubbleClose = document.getElementById('chat-bubble-close');
  const chatPanelClose = document.getElementById('chat-panel-close');
  const chatOptions = document.querySelectorAll('.chat-opt');

  // Toggle abrir chat panel
  if (dogTriggerBtn) {
    dogTriggerBtn.addEventListener('click', () => {
      dogChatPanel.classList.toggle('active');
      if (chatBubbleContainer) {
        chatBubbleContainer.style.opacity = '0'; // Esconder burbuja si se abre el panel
      }
    });
  }

  // Cerrar burbuja inicial
  if (chatBubbleClose) {
    chatBubbleClose.addEventListener('click', (e) => {
      e.stopPropagation(); // Evita clics en trigger
      chatBubbleContainer.style.opacity = '0';
    });
  }

  // Cerrar chat panel
  if (chatPanelClose) {
    chatPanelClose.addEventListener('click', () => {
      dogChatPanel.classList.remove('active');
    });
  }

  // Comportamientos de las opciones rápidas del chat
  chatOptions.forEach(option => {
    option.addEventListener('click', () => {
      const action = option.getAttribute('data-action');
      dogChatPanel.classList.remove('active'); // Cerrar panel
      
      let message = '';
      switch (action) {
        case 'menu':
          window.location.hash = '#menu';
          break;
        case 'wa':
          window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Hola,%20me%20gustar%C3%ADa%20hacer%20un%20pedido%20de%20comida%20al%20carb%C3%B3n.`, '_blank', 'noopener');
          break;
        case 'horarios':
          window.location.hash = '#ubicacion';
          break;
        case 'ubicacion':
          window.location.hash = '#ubicacion';
          break;
        case 'domicilios':
          message = 'Hola, ¿cuál es el costo del domicilio y a qué zonas tienen cobertura?';
          window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
          break;
        case 'evento':
          window.location.hash = '#eventos';
          break;
      }
    });
  });


  // ==========================================================================
  // 7. GALERÍA DE FOTOS CON LIGHTBOX PREMIUM
  // ==========================================================================
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentGalleryIndex = 0;
  const gallerySources = [];

  // Guardar todas las urls de las imágenes
  galleryItems.forEach((item, idx) => {
    const src = item.getAttribute('data-src');
    gallerySources.push(src);
    
    item.addEventListener('click', () => {
      currentGalleryIndex = idx;
      openLightbox(src);
    });
  });

  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add('active');
    document.body.classList.add('no-scroll');
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.classList.remove('no-scroll');
    lightboxImg.src = '';
  }

  function showNextImage() {
    currentGalleryIndex = (currentGalleryIndex + 1) % gallerySources.length;
    lightboxImg.src = gallerySources[currentGalleryIndex];
  }

  function showPrevImage() {
    currentGalleryIndex = (currentGalleryIndex - 1 + gallerySources.length) % gallerySources.length;
    lightboxImg.src = gallerySources[currentGalleryIndex];
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', showNextImage);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevImage);

  // Cerrar al hacer clic en el fondo oscuro
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
        closeLightbox();
      }
    });
  }

  // Teclado para lightbox
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNextImage();
      if (e.key === 'ArrowLeft') showPrevImage();
    }
  });


  // ==========================================================================
  // 8. CONTROL DE VIDEOS / REELS (AUTOPLAY AL HOVER INTELIGENTE Y PLAY CLICK)
  // ==========================================================================
  const reelCards = document.querySelectorAll('.reel-card');

  reelCards.forEach(card => {
    const video = card.querySelector('.reel-video');
    const playBtn = card.querySelector('.play-btn');
    const muteBtn = card.querySelector('.mute-btn');
    const unmutedIcon = muteBtn.querySelector('.unmuted-icon');
    const mutedIcon = muteBtn.querySelector('.muted-icon');

    // Reproducción inteligente al entrar con el ratón (Hover Autoplay)
    card.addEventListener('mouseenter', () => {
      if (!card.classList.contains('manually-paused')) {
        // Pausar los otros videos primero
        pauseAllVideosExcept(video);
        
        video.play().then(() => {
          card.classList.add('playing');
        }).catch(err => {
          console.log('Autoplay blocked by browser or video load pending.', err);
        });
      }
    });

    // Pausar al salir del ratón
    card.addEventListener('mouseleave', () => {
      // Si el usuario no hizo clic permanente, pausamos
      if (!card.classList.contains('manually-playing')) {
        video.pause();
        card.classList.remove('playing');
      }
    });

    // Clic en la tarjeta para alternar reproducción manual
    card.addEventListener('click', (e) => {
      // Evitar que el clic en el botón de silencio dispare la pausa
      if (e.target.closest('.mute-btn')) return;

      if (video.paused) {
        pauseAllVideosExcept(video);
        video.play().then(() => {
          card.classList.add('playing');
          card.classList.add('manually-playing');
          card.classList.remove('manually-paused');
        });
      } else {
        video.pause();
        card.classList.remove('playing');
        card.classList.remove('manually-playing');
        card.classList.add('manually-paused');
      }
    });

    // Clic en botón de silencio/sonido
    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Evitar clic de reproducción de la tarjeta
      
      // Alternar silencio
      if (video.muted) {
        // Desmutear todos los videos para un comportamiento unificado o solo este
        video.muted = false;
        unmutedIcon.classList.remove('hidden');
        mutedIcon.classList.add('hidden');
      } else {
        video.muted = true;
        unmutedIcon.classList.add('hidden');
        mutedIcon.classList.remove('hidden');
      }
    });
  });

  // Detener el resto de reels al reproducir uno
  function pauseAllVideosExcept(activeVideo) {
    reelCards.forEach(card => {
      const video = card.querySelector('.reel-video');
      if (video !== activeVideo) {
        video.pause();
        card.classList.remove('playing');
        card.classList.remove('manually-playing');
      }
    });
  }
  // ==========================================================================
  // FILTRADO DE CATEGORÍAS EN EL MENÚ DIGITAL (TABS)
  // ==========================================================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const categoryBlocks = document.querySelectorAll('.menu-category-block');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remover clase active de todos los botones de filtro
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      categoryBlocks.forEach(block => {
        const category = block.getAttribute('data-category');
        if (filterVal === 'all' || category === filterVal) {
          block.style.display = 'grid'; // Restaurar estilo grid
        } else {
          block.style.display = 'none';
        }
      });
    });
  });

  // ==========================================================================
  // 9. CONTROL DE MÚSICA DE FONDO (PLAY/PAUSE & AUTOPLAY EN INTERACCIÓN)
  // ==========================================================================
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  
  if (bgMusic && musicToggleBtn) {
    const playIcon = musicToggleBtn.querySelector('.play-icon');
    const pauseIcon = musicToggleBtn.querySelector('.pause-icon');
    const musicWaves = musicToggleBtn.querySelector('.music-waves');

    // Función para reproducir
    const playMusic = () => {
      bgMusic.play()
        .then(() => {
          musicToggleBtn.classList.add('playing');
          if (playIcon) playIcon.classList.add('hidden');
          if (pauseIcon) pauseIcon.classList.remove('hidden');
          if (musicWaves) musicWaves.classList.remove('hidden');
          musicToggleBtn.setAttribute('aria-label', 'Pausar música de fondo');
          musicToggleBtn.setAttribute('title', 'Pausar música');
        })
        .catch(err => {
          console.log('La reproducción automática fue bloqueada o prevenida. Esperando interacción...', err);
        });
    };

    // Función para pausar
    const pauseMusic = () => {
      bgMusic.pause();
      musicToggleBtn.classList.remove('playing');
      if (playIcon) playIcon.classList.remove('hidden');
      if (pauseIcon) pauseIcon.classList.add('hidden');
      if (musicWaves) musicWaves.classList.add('hidden');
      musicToggleBtn.setAttribute('aria-label', 'Reproducir música de fondo');
      musicToggleBtn.setAttribute('title', 'Reproducir música');
    };

    // Alternar reproducción al hacer clic en el botón flotante
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (bgMusic.paused) {
        playMusic();
      } else {
        pauseMusic();
      }
    });

    // Intentar reproducir automáticamente en la primera interacción del usuario con la página
    const startAudioOnInteraction = () => {
      playMusic();
      // Eliminar los listeners para evitar llamadas repetidas
      document.removeEventListener('click', startAudioOnInteraction);
      document.removeEventListener('touchstart', startAudioOnInteraction);
      document.removeEventListener('keydown', startAudioOnInteraction);
    };

    document.addEventListener('click', startAudioOnInteraction);
    document.addEventListener('touchstart', startAudioOnInteraction);
    document.addEventListener('keydown', startAudioOnInteraction);
  }

});
