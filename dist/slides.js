const slides = [...document.querySelectorAll('.slide')];
const chapterLinks = [...document.querySelectorAll('.chapters a')];
const chapterStarts = chapterLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
const slidePicker = document.querySelector('#slide-picker');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const progress = document.querySelector('#progress');
const fullscreen = document.querySelector('#fullscreen');
let current = 0;

function showSlide(focusHeading = false) {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  current = Math.max(0, index);
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== current;
  });
  const chapter = Math.max(0, chapterStarts.findLastIndex(start => start <= current));
  chapterLinks.forEach((link, linkIndex) => {
    if (linkIndex === chapter) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  slidePicker.value = slides[current].id;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  progress.textContent = (current + 1) + ' / ' + slides.length;
  if (focusHeading) slides[current].querySelector('h1, h2').focus({ preventScroll: true });
}

function navigate(index, focusHeading = false) {
  if (index < 0 || index >= slides.length || index === current) return;
  history.pushState(null, '', '#' + slides[index].id);
  showSlide(focusHeading);
  if (previous.disabled && document.activeElement === previous) next.focus();
  if (next.disabled && document.activeElement === next) previous.focus();
}

previous.addEventListener('click', () => navigate(current - 1));
next.addEventListener('click', () => navigate(current + 1));
chapterLinks.forEach((link, index) => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(chapterStarts[index], true);
}));
slidePicker.addEventListener('change', () => {
  navigate(slides.findIndex(slide => slide.id === slidePicker.value), true);
});
window.addEventListener('hashchange', () => showSlide());
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target instanceof Element && event.target.closest('.timeline-scroll, select')) return;

  const destinations = {
    ArrowLeft: current - 1, PageUp: current - 1,
    ArrowRight: current + 1, PageDown: current + 1,
    Home: 0, End: slides.length - 1
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  navigate(destinations[event.key], true);
});

const documentRoot = document.documentElement;

function updateFullscreenButton() {
  const active = !!document.fullscreenElement || documentRoot.classList.contains('presentation-fullscreen');
  fullscreen.textContent = active ? '退出全螢幕' : '全螢幕';
  fullscreen.setAttribute('aria-pressed', String(active));
}

fullscreen.hidden = false;
fullscreen.addEventListener('click', async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else if (documentRoot.classList.contains('presentation-fullscreen')) {
    documentRoot.classList.remove('presentation-fullscreen');
  } else {
    try {
      await documentRoot.requestFullscreen();
    } catch {
      documentRoot.classList.add('presentation-fullscreen');
    }
  }
  updateFullscreenButton();
});
document.addEventListener('fullscreenchange', updateFullscreenButton);
window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !documentRoot.classList.contains('presentation-fullscreen')) return;
  documentRoot.classList.remove('presentation-fullscreen');
  updateFullscreenButton();
});
showSlide();
