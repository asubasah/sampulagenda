/* ========================================
   SAMPUL AGENDA - script.js
   Price Calculator, Navigation, Animations
   Vanilla JS - Zero Dependencies
   ======================================== */

// ============================
// CONFIG: Editable Price Matrix
// ============================
const PRICES = {
  'kulit-asli': {
    'A6': 120000,
    'A5': 150000,
    'B5': 180000,
    'A4': 220000
  },
  'sintetis-pu': {
    'A6': 65000,
    'A5': 85000,
    'B5': 100000,
    'A4': 130000
  },
  'sintetis-oscar': {
    'A6': 50000,
    'A5': 65000,
    'B5': 80000,
    'A4': 105000
  }
};

// Discount tiers by quantity
const DISCOUNT_TIERS = [
  { min: 500, discount: 0.30, label: '500+ pcs' },
  { min: 100, discount: 0.20, label: '100-499 pcs' },
  { min: 25,  discount: 0.10, label: '25-99 pcs' },
  { min: 1,   discount: 0,    label: '1-24 pcs' }
];

// Extra features pricing
const EXTRAS = {
  'emboss-logo':    { price: 15000, label: 'Emboss Logo' },
  'foil-emas':      { price: 20000, label: 'Hot Foil Stamping Emas' },
  'pen-holder':     { price: 10000, label: 'Pen Holder' },
  'zipper':         { price: 25000, label: 'Resleting / Zipper' },
  'pocket-dalam':   { price: 12000, label: 'Pocket Dalam Tambahan' },
  'custom-warna':   { price: 8000,  label: 'Custom Warna Benang' }
};

const WA_NUMBER = '6287864881678';
const WA_NUMBER_DISPLAY = '0878-6488-1678';

// ============================
// UTILITY: Format Currency
// ============================
function formatRupiah(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

// ============================
// UTILITY: WhatsApp Link Generator
// ============================
function generateWALink(message) {
  const encodedMsg = encodeURIComponent(message);
  return 'https://wa.me/' + WA_NUMBER + '?text=' + encodedMsg;
}

// ============================
// 1. PRICE CALCULATOR
// ============================
function initCalculator() {
  var form = document.getElementById('calcForm');
  if (!form) return;

  var bahanSelect = document.getElementById('calcBahan');
  var ukuranSelect = document.getElementById('calcUkuran');
  var qtyInput = document.getElementById('calcQty');
  var checkboxes = document.querySelectorAll('.calc-checkbox input[type="checkbox"]');
  var resultPrice = document.getElementById('calcResultPrice');
  var resultDetail = document.getElementById('calcResultDetail');
  var calcWABtn = document.getElementById('calcWABtn');

  function calculate() {
    var bahan = bahanSelect.value;
    var ukuran = ukuranSelect.value;
    var qty = parseInt(qtyInput.value) || 1;

    // Get base price
    var basePrice = (PRICES[bahan] && PRICES[bahan][ukuran]) ? PRICES[bahan][ukuran] : 0;

    // Get discount
    var discountRate = 0;
    var tierLabel = '';
    for (var i = 0; i < DISCOUNT_TIERS.length; i++) {
      if (qty >= DISCOUNT_TIERS[i].min) {
        discountRate = DISCOUNT_TIERS[i].discount;
        tierLabel = DISCOUNT_TIERS[i].label;
        break;
      }
    }

    // Get extras total
    var extrasTotal = 0;
    var selectedExtras = [];
    checkboxes.forEach(function(cb) {
      if (cb.checked && EXTRAS[cb.value]) {
        extrasTotal += EXTRAS[cb.value].price;
        selectedExtras.push(EXTRAS[cb.value].label);
      }
    });

    // Calculate
    var discountedBase = basePrice * (1 - discountRate);
    var pricePerPcs = discountedBase + extrasTotal;
    var totalPrice = pricePerPcs * qty;

    // Update display
    if (resultPrice) {
      resultPrice.textContent = formatRupiah(pricePerPcs) + ' / pcs';
    }
    if (resultDetail) {
      var detail = 'Total: ' + formatRupiah(totalPrice) + ' (' + qty + ' pcs)';
      if (discountRate > 0) {
        detail += ' - Diskon ' + Math.round(discountRate * 100) + '% (' + tierLabel + ')';
      }
      resultDetail.textContent = detail;
    }

    // Build WhatsApp message
    var bahanLabel = bahanSelect.options[bahanSelect.selectedIndex] ? bahanSelect.options[bahanSelect.selectedIndex].text : bahan;
    var waMsg = 'Halo Sampul Agenda!\n\nSaya tertarik untuk memesan:\n';
    waMsg += 'Bahan: ' + bahanLabel + '\n';
    waMsg += 'Ukuran: ' + ukuran + '\n';
    waMsg += 'Jumlah: ' + qty + ' pcs\n';
    if (selectedExtras.length > 0) {
      waMsg += 'Fitur: ' + selectedExtras.join(', ') + '\n';
    }
    waMsg += 'Estimasi: ' + formatRupiah(pricePerPcs) + '/pcs\n';
    waMsg += '\nMohon info lebih lanjut. Terima kasih!';

    if (calcWABtn) {
      calcWABtn.href = generateWALink(waMsg);
    }
  }

  // Attach listeners
  bahanSelect.addEventListener('change', calculate);
  ukuranSelect.addEventListener('change', calculate);
  qtyInput.addEventListener('input', calculate);
  checkboxes.forEach(function(cb) { cb.addEventListener('change', calculate); });

  // Initial calculation
  calculate();
}

// ============================
// 2. MOBILE NAVIGATION
// ============================
function initNavigation() {
  var hamburger = document.getElementById('navHamburger');
  var navLinks = document.getElementById('navLinks');
  var overlay = document.getElementById('navOverlay');
  var links = document.querySelectorAll('.nav-links a');

  if (!hamburger || !navLinks) return;

  function toggleMenu() {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
    if (overlay) overlay.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  }

  function closeMenu() {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);
  links.forEach(function(link) { link.addEventListener('click', closeMenu); });
}

// ============================
// 3. STICKY HEADER
// ============================
function initStickyHeader() {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;

  function onScroll() {
    var scrollY = window.scrollY;
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ============================
// 4. SCROLL ANIMATIONS
// ============================
function initScrollAnimations() {
  var elements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');

  if (!elements.length) return;

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(function(el) { observer.observe(el); });
}

// ============================
// 5. FAQ ACCORDION
// ============================
function initFAQ() {
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function(item) {
    var question = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');

    if (!question || !answer) return;

    question.addEventListener('click', function() {
      var isActive = item.classList.contains('active');

      // Close all
      faqItems.forEach(function(other) {
        other.classList.remove('active');
        var otherAnswer = other.querySelector('.faq-answer');
        if (otherAnswer) otherAnswer.style.maxHeight = '0';
      });

      // Toggle current
      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}

// ============================
// 6. LIGHTBOX
// ============================
function initLightbox() {
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var portfolioItems = document.querySelectorAll('.portfolio-item');

  if (!lightbox || !lightboxImg) return;

  portfolioItems.forEach(function(item) {
    item.addEventListener('click', function() {
      var img = item.querySelector('img');
      if (img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });
}

// ============================
// 7. SMOOTH SCROLL for CTAs
// ============================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var offsetTop = target.offsetTop - 70;
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ============================
// 8. LOAD MORE GALLERY
// ============================
function initLoadMore() {
  var loadMoreBtn = document.getElementById('loadMoreBtn');
  var extraItems = document.querySelectorAll('.extra-item');
  var itemsShowing = 0;
  var itemsToLoad = 4;

  if (!loadMoreBtn || extraItems.length === 0) return;

  loadMoreBtn.addEventListener('click', function() {
    var loaded = 0;
    for (var i = itemsShowing; i < extraItems.length; i++) {
      if (loaded >= itemsToLoad) break;
      extraItems[i].style.display = 'block';
      // Force reflow
      void extraItems[i].offsetWidth;
      extraItems[i].classList.add('visible');
      itemsShowing++;
      loaded++;
    }

    if (itemsShowing >= extraItems.length) {
      loadMoreBtn.parentElement.style.display = 'none';
    }
  });
}

// ============================
// 9. AI CHAT WIDGET
// ============================
function initChatWidget() {
  var toggleBtn = document.getElementById('chatToggleBtn');
  var closeBtn = document.getElementById('chatCloseBtn');
  var chatWindow = document.getElementById('chatWindow');
  var chatInput = document.getElementById('chatInput');
  var chatSendBtn = document.getElementById('chatSendBtn');
  var chatBody = document.getElementById('chatBody');
  
  if (!toggleBtn || !chatWindow) return;

  var iconChat = toggleBtn.querySelector('.icon-chat');
  var iconClose = toggleBtn.querySelector('.icon-close');

  var chatHistory = [
    {
      "role": "system",
      "content": "Anda adalah Asisten AI untuk 'Sampul Agenda', perusahaan spesialis pembuat custom cover agenda, binder, dan organizer dari kulit asli dan kulit sintetis premium sejak 2008. Tugas Anda adalah menjadi marketing yang cerdas, sopan, santun, dan sangat membantu. Anda bertugas menjawab pertanyaan tentang produk, bahan, spesifikasi, dan estimasi harga. ATURAN MUTLAK: 1. Jika pelanggan ingin melakukan survey, melihat pabrik, atau membuat sample/purwarupa, Anda HARUS mengarahkan mereka untuk menghubungi Admin Sales di nomor WhatsApp 0811320530. 2. Anda HARUS dengan tegas dan sopan memastikan pelanggan tahu bahwa selalu ADA BIAYA untuk pembuatan sample (pembuatan sample tidak gratis). Berikan jawaban yang elegan, premium, dan meyakinkan."
    }
  ];

  function toggleChat() {
    var isActive = chatWindow.classList.contains('active');
    if (isActive) {
      chatWindow.classList.remove('active');
      iconChat.style.display = 'block';
      iconClose.style.display = 'none';
    } else {
      chatWindow.classList.add('active');
      iconChat.style.display = 'none';
      iconClose.style.display = 'block';
      setTimeout(function() { chatInput.focus(); }, 300);
    }
  }

  toggleBtn.addEventListener('click', toggleChat);
  closeBtn.addEventListener('click', toggleChat);

  function addMessage(text, sender) {
    var bubble = document.createElement('div');
    bubble.className = 'chat-bubble ' + sender;
    // Simple way to handle newlines
    bubble.innerHTML = text.replace(/\n/g, '<br>');
    chatBody.appendChild(bubble);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function showTyping() {
    var indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    chatBody.appendChild(indicator);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function removeTyping() {
    var indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
  }

  function sendMessage() {
    var text = chatInput.value.trim();
    if (!text) return;
    
    // Add user message to UI
    addMessage(text, 'user');
    chatInput.value = '';
    
    // Add to history
    chatHistory.push({ "role": "user", "content": text });

    showTyping();

    // GANTI URL INI DENGAN URL WEB APP GOOGLE APPS SCRIPT BOS
    var GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyuE4094kqVVr0GIjbWYkT1Q72s5u0LmB3srEiRM0wUgBsngdJCSfpmOJ6Ezz-HJk5R/exec";

    fetch(GAS_WEB_APP_URL, {
      method: "POST",
      // Mode 'no-cors' atau 'cors' tergantung pengaturan di Google Apps Script. 
      // Biasanya GAS menerima text/plain untuk melewati preflight CORS.
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        "messages": chatHistory
      })
    })
    .then(function(response) {
      return response.json();
    })
    .then(function(data) {
      removeTyping();
      if (data.reply) {
        addMessage(data.reply, 'bot');
        chatHistory.push({ "role": "assistant", "content": data.reply });
      } else {
        addMessage("Maaf, sistem AI kami sedang melakukan pembaruan. Silakan coba beberapa saat lagi.", 'bot');
      }
    })
    .catch(function(error) {
      console.error("GAS API Error:", error);
      removeTyping();
      addMessage("Maaf, terjadi kesalahan koneksi ke server AI kami.", 'bot');
    });
  }

  chatSendBtn.addEventListener('click', sendMessage);
  chatInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') sendMessage();
  });
}

// ============================
// INIT ON DOM READY
// ============================
document.addEventListener('DOMContentLoaded', function() {
  initNavigation();
  initStickyHeader();
  initCalculator();
  initScrollAnimations();
  initFAQ();
  initLightbox();
  initSmoothScroll();
  initLoadMore();
  initChatWidget();
});
