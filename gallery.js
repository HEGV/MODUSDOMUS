const galleryTranslations={
  hr:{back:"← Povratak na početnu",kicker:"ODABRANI RADOVI",title:"Galerija namještaja po mjeri",intro:"Izbor naših radova po mjeri: sobe i ormari, kuhinje i dnevni prostori.",filterAll:"Svi radovi",filterRooms:"Sobe i ormari",filterKitchens:"Kuhinje",filterLiving:"Dnevni prostori",rooms:"Sobe i ormari po mjeri",kitchens:"Kuhinje po mjeri",living:"Moderni dnevni prostori",ctaTitle:"Imate ideju za svoj prostor?",cta:"Kontaktirajte nas →"},
  en:{back:"← Back to home",kicker:"SELECTED WORK",title:"Custom furniture gallery",intro:"A selection of our made-to-measure work: bedrooms and wardrobes, kitchens and living spaces.",filterAll:"All projects",filterRooms:"Bedrooms and wardrobes",filterKitchens:"Kitchens",filterLiving:"Living spaces",rooms:"Bedrooms and custom wardrobes",kitchens:"Custom kitchens",living:"Modern living spaces",ctaTitle:"Do you have an idea for your space?",cta:"Contact us →"},
  de:{back:"← Zurück zur Startseite",kicker:"AUSGEWÄHLTE ARBEITEN",title:"Galerie für Möbel nach Mass",intro:"Eine Auswahl unserer Arbeiten nach Mass: Schlafzimmer und Schränke, Küchen und Wohnbereiche.",filterAll:"Alle Arbeiten",filterRooms:"Schlafzimmer und Schränke",filterKitchens:"Küchen",filterLiving:"Wohnbereiche",rooms:"Schlafzimmer und Einbauschränke",kitchens:"Küchen nach Mass",living:"Moderne Wohnbereiche",ctaTitle:"Sie haben eine Idee für Ihren Raum?",cta:"Kontaktieren Sie uns →"}
};

const langButtons = document.querySelectorAll('.gallery-lang');
langButtons.forEach(button => button.addEventListener('click', () => setGalleryLanguage(button.dataset.lang)));
function setGalleryLanguage(lang) {
  MD.applyLanguage(lang, galleryTranslations, 'data-g18n');
}
setGalleryLanguage(MD.getLanguage());

const lightbox = document.getElementById('galleryLightbox');
const lightboxImg = lightbox.querySelector('img');
const closeButton = lightbox.querySelector('.gallery-lightbox-close');
const prevButton = lightbox.querySelector('.gallery-lightbox-prev');
const nextButton = lightbox.querySelector('.gallery-lightbox-next');
const counter = lightbox.querySelector('.gallery-lightbox-count');
let opener = null;
let scrollPosition = 0;
let originalBodyStyle = null;
let photos = [];
let current = 0;
let useWebp = false;

function closeLightbox() {
  if (lightbox.open) lightbox.close();
}
// Photos of the categories that are currently shown (respects the filter).
function visiblePhotos() {
  return [...document.querySelectorAll('.gallery-section:not([hidden]) [data-full]')];
}
function photoUrl(button) {
  return useWebp ? button.dataset.full.replace(/\.jpg$/, '.webp') : button.dataset.full;
}
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const button = photos[current];
  const thumb = button.querySelector('img');
  lightboxImg.classList.add('is-loading');
  lightboxImg.onload = () => lightboxImg.classList.remove('is-loading');
  lightboxImg.src = photoUrl(button);
  lightboxImg.alt = thumb.alt;
  counter.textContent = photos.length > 1 ? `${current + 1} / ${photos.length}` : '';
  opener = button;
  // Load the neighbours in the background so swiping feels instant.
  [current + 1, current - 1].forEach(i => {
    const neighbour = photos[(i + photos.length) % photos.length];
    if (neighbour) new Image().src = photoUrl(neighbour);
  });
}
function step(direction) {
  if (photos.length > 1) showPhoto(current + direction);
}
document.querySelectorAll('[data-full]').forEach(button => {
  button.addEventListener('click', () => {
    // Older browsers still allow viewing the original image.
    if (typeof lightbox.showModal !== 'function') {
      window.location.assign(button.dataset.full);
      return;
    }
    const thumb = button.querySelector('img');
    // The clicked thumbnail shows which format the browser already uses.
    useWebp = /\.webp(\?|$)/.test(thumb.currentSrc || '');
    photos = visiblePhotos();
    const single = photos.length < 2;
    prevButton.hidden = single;
    nextButton.hidden = single;
    scrollPosition = window.scrollY;
    originalBodyStyle = document.body.getAttribute('style');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollPosition}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    showPhoto(Math.max(0, photos.indexOf(button)));
    lightbox.showModal();
    closeButton.focus({ preventScroll: true });
  });
});
closeButton.addEventListener('click', closeLightbox);
prevButton.addEventListener('click', () => step(-1));
nextButton.addEventListener('click', () => step(1));
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
});
// Swipe left/right on touch screens. Vertical movement and pinch zoom are left alone.
let swipeStart = null;
let swiped = false;
lightbox.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') return;
  swipeStart = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
}, { passive: true });
lightbox.addEventListener('pointerup', event => {
  if (!swipeStart || !event.isPrimary) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
    swiped = true;
    step(dx < 0 ? 1 : -1);
  }
}, { passive: true });
lightbox.addEventListener('pointercancel', () => { swipeStart = null; }, { passive: true });
lightbox.addEventListener('click', event => {
  if (swiped) { swiped = false; return; }
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener('close', () => {
  lightboxImg.removeAttribute('src');
  if (originalBodyStyle === null) document.body.removeAttribute('style');
  else document.body.setAttribute('style', originalBodyStyle);
  const previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, scrollPosition);
  document.documentElement.style.scrollBehavior = previousScrollBehavior;
  if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  opener = null;
});

const gallerySections = document.querySelectorAll('.gallery-section[data-category]');
const filterButtons = document.querySelectorAll('.gallery-filter-button');
function currentGalleryFilter() {
  const value = window.location.hash.slice(1);
  return ['sobe', 'kuhinje', 'dnevni'].includes(value) ? value : 'all';
}
function applyGalleryFilter(filter) {
  gallerySections.forEach(section => {
    const hidden = filter !== 'all' && section.dataset.category !== filter;
    section.hidden = hidden;
    section.classList.toggle('is-hidden', hidden);
  });
  filterButtons.forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    const hash = filter === 'all' ? '' : '#' + filter;
    // Update without the native jump to a section; Back restores the filter.
    if (window.location.hash !== hash) {
      history.pushState(null, '', window.location.pathname + window.location.search + hash);
    }
    applyGalleryFilter(filter);
    window.scrollTo({ top: 0, behavior: MD.reducedMotion() ? 'auto' : 'smooth' });
  });
});
window.addEventListener('popstate', () => applyGalleryFilter(currentGalleryFilter()));
window.addEventListener('hashchange', () => applyGalleryFilter(currentGalleryFilter()));
applyGalleryFilter(currentGalleryFilter());
