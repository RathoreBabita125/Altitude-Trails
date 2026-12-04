(function () {
  const $ = (selector) => document.querySelector(selector);

 //  Mobile drawer

  const burger = $('#burger');
  const drawer = $('#drawer');

  function setDrawer(open) {
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.onclick = () => setDrawer(!drawer.classList.contains('open'));
  drawer.querySelectorAll('a').forEach((link) => {
    link.onclick = () => setDrawer(false);
  });

 
  // Treks carousel
 
  const track = $('#track');
  const step = () => track.querySelector('.card').offsetWidth + 24;

  function scrollTrack(direction) {
    track.scrollBy({ left: direction * step(), behavior: 'smooth' });
  }

  $('#prev').onclick = () => scrollTrack(-1);
  $('#next').onclick = () => scrollTrack(1);

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      scrollTrack(1);
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft') {
      scrollTrack(-1);
      e.preventDefault();
    }
  });

  // Trek details modal 
 
  const treks = [
    {
      title: 'Kuari Pass',
      img: 'photo-1551632811-561732d1e306',
      desc: 'The "Lord Curzon trail" through oak and rhododendron forest with wide views of Nanda Devi.',
      list: ['6 days, 3,810 m max altitude', 'Best: March–June, Sept–Nov', 'Homestay and camp nights'],
    },
    {
      title: 'Hampta Pass',
      img: 'photo-1454496522488-7a8e488e8606',
      desc: 'Cross from the green Kullu valley into the stark desert of Lahaul in a single pass.',
      list: ['5 days, 4,270 m max altitude', 'Best: June–September', 'River crossings, camping'],
    },
    {
      title: 'Kedarkantha',
      img: 'photo-1501785888041-af3ef285b470',
      desc: 'A gentle winter classic: snowy meadows, pine forest and a sunrise summit.',
      list: ['6 days, 3,800 m max altitude', 'Best: December–April', 'Beginner friendly'],
    },
    {
      title: 'Goecha La',
      img: 'photo-1486870591958-9b9d0d1dda99',
      desc: "Sikkim's long walk to the base of Kanchenjunga, through rhododendron forest and glacial lakes.",
      list: ['11 days, 4,940 m max altitude', 'Best: April–May, Oct–Nov', 'Prior trekking experience needed'],
    },
  ];

  const modal = $('#modal');
  let opener = null;

  function openModal(index, button) {
    const trek = treks[index];
    opener = button;

    $('#m-title').textContent = trek.title;
    $('#m-desc').textContent = trek.desc;
    $('#m-img').src = `https://images.unsplash.com/${trek.img}?auto=format&fit=crop&w=900&q=75`;
    $('#m-img').alt = `${trek.title} landscape`;
    $('#m-list').innerHTML = trek.list.map((item) => `<li>${item}</li>`).join('');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#m-x').focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  document.querySelectorAll('[data-trek]').forEach((button) => {
    button.onclick = () => openModal(Number(button.dataset.trek), button);
  });

  $('#m-x').onclick = closeModal;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  $('#m-cta').onclick = () => {
    $('#trek').value = $('#m-title').textContent;
    opener = null;
    closeModal();
  };

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;

    if (e.key === 'Escape') closeModal();

    if (e.key === 'Tab') {
      const focusable = [...modal.querySelectorAll('button, a[href]')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        last.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  });

  // Testimonials slider
 
  const slider = $('#slider');
  const slides = [...document.querySelectorAll('#slides figure')];
  const dots = $('#dots');
  let current = 0;

  slides.forEach((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);

    const dot = document.createElement('button');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Story ${i + 1}`);
    dot.onclick = () => goTo(i);
    dots.appendChild(dot);
  });

  function goTo(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.style.transform = `translateX(${-100 * current}%)`;
      slide.setAttribute('aria-hidden', i !== current);
    });

    [...dots.children].forEach((dot, i) => {
      dot.setAttribute('aria-selected', i === current);
    });
  }

  goTo(0);

  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      goTo(current + 1);
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft') {
      goTo(current - 1);
      e.preventDefault();
    }
  });

  let touchStartX = null;

  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;

    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) goTo(current + (deltaX < 0 ? 1 : -1));

    touchStartX = null;
  });

  // Inquiry form validation

  const form = $('#form');

  const rules = {
    name: (v) => v.trim().length >= 2 || 'Enter your full name.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email, like name@example.com.',
    phone: (v) => /^[+\d][\d\s()-]{8,14}$/.test(v.trim()) || 'Enter a phone number with 9–15 digits.',
    trek: (v) => !!v || 'Choose a trek.',
    msg: (v) => v.trim().length >= 10 || 'Add a few details (at least 10 characters).',
  };

  function validateField(key) {
    const input = form.elements[key];
    const result = rules[key](input.value);
    const valid = result === true;

    input.closest('.f').classList.toggle('bad', !valid);
    $(`#e-${key}`).textContent = valid ? '' : result;
    input.setAttribute('aria-invalid', !valid);
    input.setAttribute('aria-describedby', `e-${key}`);

    return valid;
  }

  Object.keys(rules).forEach((key) => {
    form.elements[key].addEventListener('blur', () => validateField(key));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const invalid = Object.keys(rules).filter((key) => !validateField(key));
    if (invalid.length) {
      form.elements[invalid[0]].focus();
      return;
    }

    form.reset();
    showToast("Inquiry sent. We'll reply within one working day.");
  });

  // Toast

  let toastTimer;

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
  }

  //  Hide images that fail to load

  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.visibility = 'hidden';
    });
  });
})();