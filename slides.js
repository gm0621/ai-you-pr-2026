const slides = [...document.querySelectorAll('.slide')];
const chapterLinks = [...document.querySelectorAll('.chapters a')];
const chapterStarts = chapterLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
const storyLinks = [...document.querySelectorAll('.storyline a')];
const storyStarts = storyLinks.map(link => slides.findIndex(slide => '#' + slide.id === link.hash));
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
const revealSlide = document.querySelector('#workflow');
const revealDetails = [...revealSlide.querySelectorAll('.reveal-detail')];
const revealNext = document.querySelector('#reveal-next');
const revealCount = document.querySelector('#reveal-count');
const revealStatus = document.querySelector('#reveal-status');
const revealLabels = ['揭曉 AI 的協助', '揭曉我如何驗證', '揭曉測試結果', '查看驗證明細'];
let current = 0;
let revealed = 0;

function renderReveal() {
  revealDetails.forEach((detail, index) => {
    detail.hidden = index >= revealed;
    detail.closest('.reveal-step').classList.toggle('is-revealed', index < revealed);
  });
  revealCount.textContent = `${revealed} / ${revealDetails.length}`;
  revealNext.textContent = revealLabels[revealed];
  next.textContent = revealed < revealDetails.length ? '下一步' : '下一頁';
  previous.textContent = revealed > 0 ? '上一步' : '上一頁';
}

function showSlide(focusHeading = false) {
  if (speakerDialog.open) speakerDialog.close();
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  current = Math.max(0, index);
  slides.forEach((slide, slideIndex) => {
    slide.hidden = slideIndex !== current;
    slide.toggleAttribute('data-active', slideIndex === current);
  });
  const chapter = Math.max(0, chapterStarts.findLastIndex(start => start <= current));
  const story = Math.max(0, storyStarts.findLastIndex(start => start <= current));
  storyLinks.forEach((link, index) => {
    if (index === story) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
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
  revealed = 0;
  revealStatus.textContent = '';
  if (slides[current] === revealSlide) {
    renderReveal();
  } else {
    previous.textContent = '上一頁';
    next.textContent = '下一頁';
  }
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

function move(direction, focusHeading = false) {
  if (slides[current] === revealSlide) {
    const step = revealed + direction;
    if (step >= 0 && step <= revealDetails.length) {
      revealed = step;
      renderReveal();
      revealStatus.textContent = direction > 0 ? revealDetails[revealed - 1].innerText : `已揭曉 ${revealed} / ${revealDetails.length}`;
      return;
    }
  }
  navigate(current + direction, focusHeading);
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
revealNext.addEventListener('click', () => move(1, true));
for (const link of document.querySelectorAll('.storyline a, .chapters a, .agenda-list a')) {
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

  if (['ArrowLeft', 'PageUp', 'ArrowRight', 'PageDown'].includes(event.key)) {
    event.preventDefault();
    move(['ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 1, true);
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    navigate(event.key === 'Home' ? 0 : slides.length - 1, true);
  }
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
