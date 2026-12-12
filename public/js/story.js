/* Four chapters, one accessible dialog. All content lives in story-data.js. */
(() => {
  const events = window.WEDDING_STORY;
  const list = document.querySelector('#story-timeline');
  const dialog = document.querySelector('#story-dialog');
  if (!Array.isArray(events) || !events.length || !list || !dialog) return;
  const select = s => dialog.querySelector(s);
  const language = () => document.body.dataset.lang === 'en' ? 'en' : 'vi';
  const translated = value => typeof value === 'string' ? value : value?.[language()] || value?.vi || '';
  const copy = (vi, en) => language() === 'en' ? en : vi;
  const personalized = value => {
    const text = translated(value);
    return language() === 'vi' && window.personalizeVi ? window.personalizeVi(text) : text;
  };
  let eventIndex = 0, photoIndex = 0, returnFocus = null, scrollY = 0, oldBodyStyle = null;
  const cards = [];
  const make = (tag, className, text) => {
    const el = document.createElement(tag); el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  events.forEach((event, index) => {
    const item = make('li', 'story-milestone');
    const year = make('time', 'story-year', event.year); year.setAttribute('datetime', event.year);
    item.append(year);
    const button = make('button', 'story-event'); button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-controls', 'story-dialog');
    const image = make('img', 'story-thumb');
    image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.width = 140; image.height = 164;
    image.src = event.cover || event.photos[0].src;
    const content = make('span', 'story-event-copy');
    const date = make('span', 'story-date'), title = make('span', 'story-title');
    const summary = make('span', 'story-summary'), hint = make('span', 'story-open-label');
    content.append(date, title, summary, hint); button.append(image, content); item.append(button); list.append(item);
    button.addEventListener('click', () => open(index, button));
    cards.push({button, date, title, summary, hint});
  });
  function renderCards() {
    events.forEach((event, index) => {
      const card = cards[index];
      card.date.textContent = translated(event.date); card.title.textContent = translated(event.title);
      card.summary.textContent = personalized(event.summary);
      card.hint.textContent = copy('Xem câu chuyện & ảnh', 'Read story & view photos');
    });
    document.querySelector('#story-placeholder-note').textContent = copy('Bốn chương mẫu · câu chuyện và ảnh sẽ được cập nhật.', 'Four sample chapters · stories and photos to be updated.');
  }
  function renderPhoto() {
    const photos = events[eventIndex].photos;
    const photo = photos[photoIndex];
    const image = select('.story-gallery-image'); image.src = photo.src; image.alt = translated(photo.alt);
    select('.story-caption').textContent = translated(photo.caption);
    select('.story-photo-count').textContent = `${photoIndex + 1} / ${photos.length}`;
    select('.story-photo-prev').hidden = select('.story-photo-next').hidden = photos.length < 2;
    select('.story-photo-prev').setAttribute('aria-label', copy('Ảnh trước', 'Previous photo'));
    select('.story-photo-next').setAttribute('aria-label', copy('Ảnh tiếp theo', 'Next photo'));
    const thumbs = select('.story-gallery-thumbs'); thumbs.replaceChildren();
    thumbs.hidden = photos.length < 2;
    photos.forEach((photo, index) => {
      const button = make('button', 'story-gallery-thumb'); button.type = 'button';
      button.setAttribute('aria-label', copy(`Xem ảnh ${index + 1}`, `View photo ${index + 1}`));
      button.setAttribute('aria-pressed', String(index === photoIndex));
      const img = make('img', ''); img.src = photo.src; img.alt = ''; img.loading = 'lazy'; button.append(img);
      button.addEventListener('click', () => changePhoto(index)); thumbs.append(button);
    });
  }
  function renderDialog() {
    const event = events[eventIndex];
    select('#story-dialog-title').textContent = translated(event.title);
    select('.story-dialog-date').textContent = translated(event.date);
    select('.story-chapter-count').textContent = copy(`Chương ${eventIndex + 1} / ${events.length}`, `Chapter ${eventIndex + 1} / ${events.length}`);
    const body = select('.story-long-copy'); body.replaceChildren();
    const paragraphs = event.paragraphs[language()] || event.paragraphs.vi;
    // Distribute every photo and paragraph into alternating editorial spreads.
    const photos = event.photos || [];
    const spreadCount = Math.max(1, Math.min(photos.length || 1, paragraphs.length || 1));
    for (let i = 0; i < spreadCount; i++) {
      const spread = make('section', 'story-spread' + (i % 2 ? ' story-spread-reverse' : ''));
      const figures = make('div', 'story-spread-photos');
      photos.slice(Math.floor(i * photos.length / spreadCount), Math.floor((i + 1) * photos.length / spreadCount)).forEach(photo => {
        const figure = make('figure', 'story-editorial-figure');
        const image = make('img', 'story-editorial-image');
        if (typeof photo.width === 'number' && Number.isFinite(photo.width) && photo.width > 0) {
          image.style.width = `${photo.width}px`;
        }
        image.src = photo.src; image.alt = translated(photo.alt);
        image.loading = i === 0 ? 'eager' : 'lazy'; image.decoding = 'async';
        if (i === 0) image.fetchPriority = 'high';
        figure.append(image);
        const caption = translated(photo.caption);
        if (caption) figure.append(make('figcaption', 'story-editorial-caption', caption));
        figures.append(figure);
      });
      const text = make('div', 'story-spread-text');
      paragraphs.slice(Math.floor(i * paragraphs.length / spreadCount), Math.floor((i + 1) * paragraphs.length / spreadCount)).forEach(p => {
        text.append(make('p', '', event.narration === 'third-person' ? translated(p) : personalized(p)));
      });
      if (figures.childElementCount) spread.append(figures);
      spread.append(text); body.append(spread);
    }
    select('.story-gallery').hidden = true;
    select('.story-close').setAttribute('aria-label', copy('Đóng câu chuyện', 'Close story'));
    select('.story-event-prev').textContent = copy('Chương trước', 'Previous chapter');
    select('.story-event-next').textContent = copy('Chương tiếp', 'Next chapter');
    select('.story-event-prev').disabled = eventIndex === 0;
    select('.story-event-next').disabled = eventIndex === events.length - 1;
    // Editorial photos are already rendered; do not fetch the hidden legacy gallery.
  }
  function open(index, trigger) {
    eventIndex = index; photoIndex = 0; returnFocus = trigger; renderDialog();
    scrollY = window.scrollY;
    oldBodyStyle = {position:document.body.style.position, top:document.body.style.top, width:document.body.style.width, overflow:document.body.style.overflow};
    document.body.style.position = 'fixed'; document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%'; document.body.style.overflow = 'hidden';
    dialog.showModal(); dialog.scrollTop = 0; select('.story-close').focus({preventScroll:true});
  }
  function close() { if (dialog.open) dialog.close(); }
  function changePhoto(index) {
    const count = events[eventIndex].photos.length;
    photoIndex = (index + count) % count; renderPhoto();
  }
  function changeEvent(step) {
    const index = eventIndex + step;
    if (index < 0 || index >= events.length) return;
    eventIndex = index; photoIndex = 0; renderDialog(); dialog.scrollTop = 0;
    select('#story-dialog-title').focus({preventScroll:true});
  }
  select('.story-close').addEventListener('click', close);
  dialog.addEventListener('close', () => {
    if (oldBodyStyle) Object.assign(document.body.style, oldBodyStyle);
    oldBodyStyle = null; window.scrollTo({top:scrollY, behavior:'instant'});
    returnFocus?.focus({preventScroll:true});
  });
  dialog.addEventListener('click', e => {if (e.target === dialog) {const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();}});
  select('.story-photo-prev').addEventListener('click', () => changePhoto(photoIndex - 1));
  select('.story-photo-next').addEventListener('click', () => changePhoto(photoIndex + 1));
  select('.story-event-prev').addEventListener('click', () => changeEvent(-1));
  select('.story-event-next').addEventListener('click', () => changeEvent(1));
  dialog.addEventListener('keydown', e => {
    if (!select('.story-gallery').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {e.preventDefault(); changePhoto(photoIndex + (e.key === 'ArrowLeft' ? -1 : 1));}
  });
  let touchStart = null;
  const gallery = select('.story-gallery-main');
  gallery.addEventListener('touchstart', e => {touchStart = {x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};}, {passive:true});
  gallery.addEventListener('touchend', e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x, dy = e.changedTouches[0].clientY - touchStart.y;
    if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) changePhoto(photoIndex + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, {passive:true});
  new MutationObserver(() => {renderCards(); if(dialog.open) renderDialog();}).observe(document.body, {attributes:true,attributeFilter:['data-lang']});
  renderCards();
})();
