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
