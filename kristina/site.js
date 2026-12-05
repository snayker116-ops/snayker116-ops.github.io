'use strict';

document.querySelectorAll('.media img').forEach((image) => {
  const media = image.parentElement;
  const finish = () => {
    media.classList.remove('pending');
    media.classList.toggle('missing', !image.naturalWidth);
  };
  if (image.complete) {
    finish();
    return;
  }
  media.classList.add('pending');
  image.addEventListener('load', finish, { once: true });
  image.addEventListener('error', finish, { once: true });
});

const photos = Array.from(document.querySelectorAll('[data-shot]'));
const viewer = document.querySelector('#photo');
const viewerImage = viewer.querySelector('img');
const counter = viewer.querySelector('output');
const previous = viewer.querySelector('[data-step="-1"]');
const next = viewer.querySelector('[data-step="1"]');
let index = 0;

function showPhoto(position) {
  index = Math.max(0, Math.min(photos.length - 1, position));
  const image = photos[index].querySelector('img');
  viewerImage.src = image.src;
  viewerImage.alt = image.alt;
  counter.textContent = `${index + 1} из ${photos.length}`;
  previous.disabled = index === 0;
  next.disabled = index === photos.length - 1;
}

photos.forEach((photo, position) => {
  photo.addEventListener('click', () => {
    showPhoto(position);
    viewer.showModal();
  });
});
previous.addEventListener('click', () => showPhoto(index - 1));
next.addEventListener('click', () => showPhoto(index + 1));
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(index - 1);
  if (event.key === 'ArrowRight') showPhoto(index + 1);
});

const portfolio = document.querySelector('[data-carousel]');
if (portfolio) {
  const stage = portfolio.querySelector('.portfolio-stage');
  const slides = Array.from(stage.querySelectorAll('[data-shot]'));
  const thumbs = Array.from(portfolio.querySelectorAll('[data-show-photo]'));
  const caption = portfolio.querySelector('[data-gallery-caption]');
  const count = portfolio.querySelector('[data-gallery-count]');
  let selected = 0;

  function selectSlide(position, direction = 0) {
    const nextPosition = (position + slides.length) % slides.length;
    if (direction && nextPosition === selected) return;
    const stageFocused = document.activeElement === slides[selected];
    if (direction) stage.dataset.direction = direction > 0 ? 'forward' : 'backward';
    slides.forEach((slide, i) => { slide.hidden = i !== nextPosition; });
    thumbs[selected].removeAttribute('aria-current');
    selected = nextPosition;
    thumbs[selected].setAttribute('aria-current', 'true');
    count.textContent = `${selected + 1} из ${slides.length}`;
    caption.textContent = slides[selected].querySelector('img').alt;
    if (stageFocused) slides[selected].focus({ preventScroll: true });
  }

  portfolio.querySelectorAll('[data-gallery-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.galleryStep);
      selectSlide(selected + step, step);
    });
  });
  thumbs.forEach((button, i) => {
    button.addEventListener('click', () => selectSlide(i, Math.sign(i - selected)));
  });
  portfolio.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    selectSlide(selected + step, step);
  });

  let touchStart;
  let lastSwipe = -Infinity;
  stage.addEventListener('touchstart', (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });
  stage.addEventListener('touchend', (event) => {
    const start = touchStart;
    touchStart = undefined;
    const end = event.changedTouches[0];
    if (!start || !end || event.touches.length) return;
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) < 48 || Math.abs(distance) <= Math.abs(end.clientY - start.clientY)) return;
    lastSwipe = performance.now();
    const step = distance < 0 ? 1 : -1;
    selectSlide(selected + step, step);
  }, { passive: true });
  stage.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - lastSwipe < 350) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  selectSlide(0);
  portfolio.classList.add('is-carousel');
  portfolio.querySelector('.portfolio-controls').hidden = false;
}

const policy = document.querySelector('#privacy');
document.querySelector('[data-policy]').addEventListener('click', () => policy.showModal());

const planner = document.querySelector('.planner');
if (planner) {
  const choices = planner.querySelector('[data-planner]');
  const name = planner.querySelector('[data-plan-name]');
  const price = planner.querySelector('[data-plan-price]');
  const details = planner.querySelector('[data-plan-details]');
  const booking = planner.querySelector('[data-plan-booking]');
  const showPlan = () => {
    const option = choices.querySelector('input:checked').dataset;
    name.textContent = option.name;
    price.textContent = option.price;
    details.textContent = option.details;
    booking.href = option.booking;
  };
  choices.addEventListener('change', showPlan);
  showPlan();
  choices.disabled = false;
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sections = new IntersectionObserver((entries, observer) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('revealed');
      observer.unobserve(target);
    });
  }, { rootMargin: '0px 0px -9% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((section) => sections.observe(section));
}

document.querySelectorAll('a.action[href^="#"]').forEach((action) => {
  action.addEventListener('click', () => action.classList.add('pressed'));
  action.addEventListener('animationend', () => action.classList.remove('pressed'));
});
