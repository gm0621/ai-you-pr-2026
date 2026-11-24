const slides = [...document.querySelectorAll('.slide')];
const chapterLinks = [...document.querySelectorAll('.chapters a')];
const chapterStarts = chapterLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
const slidePicker = document.querySelector('#slide-picker');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const progress = document.querySelector('#progress');
const chapterProgress = document.querySelector('#chapter-progress');
const fullscreen = document.querySelector('#fullscreen');
const speakerButton = document.querySelector('#speaker-notes');
const speakerDialog = document.querySelector('#speaker-dialog');
const speakerSlideTitle = document.querySelector('#speaker-slide-title');
const speakerContent = document.querySelector('#speaker-dialog-content');
let current = 0;

function showSlide(focusHeading = false) {
  if (speakerDialog.open) speakerDialog.close();
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  current = Math.max(0, index);
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== current;
    slide.toggleAttribute('data-active', slideIndex === current);
  });
  const chapter = Math.max(0, chapterStarts.findLastIndex(start => start <= current));
  const chapterStart = chapter === 0 ? 0 : chapterStarts[chapter];
  const chapterTotal = (chapterStarts[chapter + 1] ?? slides.length) - chapterStart;
  const chapterPage = current - chapterStart + 1;
  chapterLinks.forEach((link, linkIndex) => {
    if (linkIndex === chapter) {
      link.setAttribute('aria-current', 'location');
      link.style.setProperty('--chapter-progress', `${chapterPage / chapterTotal * 100}%`);
    } else {
      link.removeAttribute('aria-current');
    }
  });
  slidePicker.value = slides[current].id;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  progress.textContent = (current + 1) + ' / ' + slides.length;
  progress.setAttribute('aria-label', `${chapterLinks[chapter].textContent}，本章第 ${chapterPage} 頁，共 ${chapterTotal} 頁。全簡報第 ${current + 1} 頁，共 ${slides.length} 頁。`);
  chapterProgress.textContent = `本章 ${chapterPage} / ${chapterTotal}`;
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
for (const link of document.querySelectorAll('.chapters a, .agenda-list a')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(slides.findIndex(slide => '#' + slide.id === link.hash), true);
  });
}
slidePicker.addEventListener('change', () => {
  navigate(slides.findIndex(slide => slide.id === slidePicker.value), true);
});
window.addEventListener('hashchange', () => showSlide());
window.addEventListener('keydown', event => {
  if (speakerDialog.open) return;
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

speakerButton.hidden = false;
speakerButton.addEventListener('click', () => {
  const slide = slides[current];
  const script = slide.querySelector('.speaker-script');
  const reference = slide.querySelector('.speaker-reference');
  speakerSlideTitle.textContent = `${current + 1} / ${slides.length} · ${slide.querySelector('h1, h2').textContent}`;
  speakerContent.replaceChildren(script.content.cloneNode(true));
  if (reference) speakerContent.append(reference.content.cloneNode(true));
  speakerDialog.showModal();
  speakerDialog.scrollTop = 0;
});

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
  if (speakerDialog.open || event.key !== 'Escape' || !documentRoot.classList.contains('presentation-fullscreen')) return;
  documentRoot.classList.remove('presentation-fullscreen');
  updateFullscreenButton();
});
showSlide();
