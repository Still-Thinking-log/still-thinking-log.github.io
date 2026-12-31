const toc = document.querySelector('.article-toc');
toc?.addEventListener('click', event => {
  if (event.target.closest('a[href^="#"]')) toc.open = false;
});

// Show the scroll affordance only when a table is wider than its container.
document.querySelectorAll('.table-scroll').forEach((container, index) => {
  const hint = document.createElement('p');
  hint.className = 'table-hint';
  hint.id = `table-hint-${index}`;
  hint.textContent = '표를 좌우로 스크롤하면 나머지 내용을 볼 수 있습니다. ↔';
  hint.hidden = true;
  container.before(hint);
  const updateHint = () => {
    const overflows = container.scrollWidth > container.clientWidth + 1;
    hint.hidden = !overflows;
    if (overflows) container.setAttribute('aria-describedby', hint.id);
    else container.removeAttribute('aria-describedby');
  };
  const observer = new ResizeObserver(updateHint);
  observer.observe(container);
  observer.observe(container.querySelector('table'));
});

const viewer = document.querySelector('.scene-viewer');
if (viewer?.showModal) {
  const image = new Image();
  const caption = viewer.querySelector('p');
  const arrows = viewer.querySelectorAll('[data-step]');
  let slides, current;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    image.src = slide.href;
    image.alt = slide.querySelector('img').alt;
    caption.textContent = slides.length === 1 ? image.alt : `${current + 1} / ${slides.length} · ${image.alt}`;
  }

  document.querySelectorAll('.game-gallery').forEach(gallery => {
    const links = [...gallery.querySelectorAll('a')];
    links.forEach((link, index) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        slides = links;
        arrows.forEach(button => { button.hidden = slides.length === 1; });
        showSlide(index);
        viewer.prepend(image);
        viewer.showModal();
      });
    });
  });

  viewer.addEventListener('click', event => {
    const step = event.target.dataset.step;
    if (step) showSlide(current + Number(step));
    else if (event.target === viewer || event.target.closest('button')) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showSlide(current - 1);
    if (event.key === 'ArrowRight') showSlide(current + 1);
  });
  window.addEventListener('hashchange', () => viewer.close());
}
