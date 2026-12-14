/* Admin: build personalised invitation links (?v=&a=&to=) and keep the guest list in localStorage. */
(() => {
  const KEY = 'mq-guests-v1';
  const SIDES = { b: 'Nhà gái', g: 'Nhà trai' };
  const AUDIENCES = { f: 'Bạn bè', p: 'Bố mẹ mời' };
  const inviteBase = new URL('./', location.href); // index.html next to admin.html
  const validTime = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

  const $ = s => document.querySelector(s);
  const form = $('#guest-form'), rows = $('#rows'), search = $('#search');
  const bulkToggle = $('#bulk-toggle'), bulk = $('#bulk'), nameInput = $('#names');

  let guests = load();

  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(guests)); }

  function linkFor(g) {
    const url = new URL(inviteBase);
    url.searchParams.set('v', g.side);
    if (g.audience === 'p') url.searchParams.set('a', 'p');
    else {
      if (g.pronoun && g.pronoun !== 'bạn') url.searchParams.set('x', g.pronoun);
      if (g.self && g.self !== 'chúng mình') url.searchParams.set('w', g.self);
    }
    url.searchParams.set('to', g.name);
    if (g.language === 'en') url.searchParams.set('lang', 'en');
    if (validTime(g.receptionTime)) url.searchParams.set('receptionTime', g.receptionTime);
    return url.href;
  }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta);
      ta.select(); document.execCommand('copy'); ta.remove();
    }
  }

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children); return node;
  };
  const button = (text, onClick, title) => el('button', { type: 'button', textContent: text, title: title || text, onclick: onClick });

  function render() {
    const q = search.value.trim().toLowerCase();
    const shown = guests.filter(g => !q || g.name.toLowerCase().includes(q) || (g.note || '').toLowerCase().includes(q));
    rows.replaceChildren(...shown.map(g => {
      const link = linkFor(g);
      const sent = el('input', { type: 'checkbox', checked: !!g.sent, title: 'Đánh dấu đã gửi' });
      sent.onchange = () => { g.sent = sent.checked; save(); render(); };
      const actions = [
        button('Sao chép', async () => { await copy(link); markSent(g); toast('Đã sao chép link cho ' + g.name); }),
        button('Mở', () => window.open(link, '_blank', 'noopener')),
      ];
      if (navigator.share) actions.push(button('Chia sẻ', async () => {
        try { await navigator.share({ title: 'Thiệp cưới Mai & Quang', text: 'Kính mời ' + g.name, url: link }); markSent(g); } catch {}
      }));
      actions.push(button('Xoá', () => {
        if (!confirm('Xoá "' + g.name + '" khỏi danh sách?')) return;
        guests = guests.filter(x => x !== g); save(); render();
      }));
      return el('tr', { className: g.sent ? 'sent' : '' },
        el('td', {}, sent),
        el('td', { className: 'name' }, el('strong', { textContent: g.name }), (g.pronoun || g.self) && g.audience !== 'p' ? el('small', { textContent: 'Xưng hô: ' + [g.pronoun || 'bạn', g.self || 'chúng mình'].join(' – ') }) : '', g.note ? el('small', { textContent: g.note }) : ''),
        el('td', { className: 'tags' }, el('span', { className: 'tag ' + g.side, textContent: SIDES[g.side] })),
        el('td', {}, AUDIENCES[g.audience]),
        el('td', { className: 'link' }, el('a', { href: link, target: '_blank', rel: 'noopener', textContent: link.replace(/^https?:\/\//, '') })),
        el('td', { className: 'actions' }, ...actions));
    }));
    const sentCount = guests.filter(g => g.sent).length;
    $('#count').textContent = guests.length ? `(${guests.length} người · đã gửi ${sentCount})` : '';
    $('#empty').hidden = shown.length > 0;
    $('#empty').textContent = guests.length ? 'Không tìm thấy.' : 'Chưa có ai. Thêm người nhận ở trên.';
  }

  function markSent(g) { if (!g.sent) { g.sent = true; save(); render(); } }

  function add(name, side, audience, note, pronoun = '', self = '', receptionTime = '', language = 'vi') {
    name = name.trim().slice(0, 80);
    if (!name) return null;
    const g = { id: crypto.randomUUID(), name, side, audience, note: note.trim().slice(0, 200), pronoun: pronoun.trim().slice(0, 30), self: self.trim().slice(0, 30), sent: false, created: new Date().toISOString() };
    if (language === 'en') g.language = 'en';
    if (validTime(receptionTime)) g.receptionTime = receptionTime;
    guests.unshift(g); return g;
  }

  function updatePreview() {
    const data = new FormData(form);
    const name = (bulkToggle.checked ? bulk.value.split('\n').find(s => s.trim()) : data.get('names')) || '';
    const p = $('#preview');
    p.hidden = !name.trim() || !validTime(data.get('receptionTime'));
    if (!p.hidden) p.textContent = 'Xem trước: ' + linkFor({ name: name.trim().slice(0, 80), side: data.get('side'), audience: data.get('audience'), pronoun: (data.get('pronoun') || '').trim(), self: (data.get('self') || '').trim(), receptionTime: data.get('receptionTime'), language: data.get('language') });
  }

  form.addEventListener('input', updatePreview);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    const side = data.get('side'), audience = data.get('audience'), note = data.get('note') || '', pronoun = data.get('pronoun') || '', self = data.get('self') || '';
    const names = bulkToggle.checked ? bulk.value.split('\n') : [data.get('names')];
    const receptionTime = data.get('receptionTime'), language = data.get('language');
    if (!validTime(receptionTime)) {
      toast('Vui lòng nhập giờ khai tiệc hợp lệ.');
      form.elements.receptionTime.focus();
      form.elements.receptionTime.reportValidity();
      return;
    }
    const added = names.map(n => add(n, side, audience, note, pronoun, self, receptionTime, language)).filter(Boolean);
    if (!added.length) return;
    save(); render();
    if (added.length === 1) { await copy(linkFor(added[0])); toast('Đã thêm và sao chép link'); }
    else toast('Đã thêm ' + added.length + ' người');
    nameInput.value = ''; bulk.value = ''; form.elements.note.value = ''; form.elements.pronoun.value = ''; form.elements.self.value = '';
    form.elements.receptionTime.value = '';
    form.elements.language.value = 'vi';
    updatePreview(); (bulkToggle.checked ? bulk : nameInput).focus();
  });

  bulkToggle.addEventListener('change', () => {
    bulk.hidden = !bulkToggle.checked;
    nameInput.required = !bulkToggle.checked;
    nameInput.closest('label').hidden = bulkToggle.checked;
    updatePreview();
  });
  search.addEventListener('input', render);

  // CSV: UTF-8 with BOM so Excel shows Vietnamese correctly.
  const csvCell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from treating names as formulas
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  $('#export').addEventListener('click', () => {
    const header = ['Tên', 'Bên', 'Lời mời', 'Ghi chú', 'Đã gửi', 'Link', 'side', 'audience', 'Xưng hô', 'Tự xưng', 'Giờ khai tiệc', 'Ngôn ngữ'];
    const lines = [header, ...guests.map(g => [g.name, SIDES[g.side], AUDIENCES[g.audience], g.note, g.sent ? 'x' : '', linkFor(g), g.side, g.audience, g.pronoun || '', g.self || '', g.receptionTime || '', g.language || 'vi'])]
      .map(r => r.map(csvCell).join(','));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'khach-moi-mai-quang.csv' });
    a.click(); URL.revokeObjectURL(a.href);
  });

  function parseCSV(text) {
    const out = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); out.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); out.push(row); }
    return out;
  }

  $('#import').addEventListener('change', async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    const [header, ...data] = parseCSV((await file.text()).replace(/^﻿/, ''));
    if (!header) return;
    const col = n => header.indexOf(n);
    const iName = col('Tên') >= 0 ? col('Tên') : 0;
    let count = 0;
    for (const r of data.reverse()) {
      const name = (r[iName] || '').replace(/^'/, '');
      const side = r[col('side')] === 'g' || r[col('Bên')] === SIDES.g ? 'g' : 'b';
      const audience = r[col('audience')] === 'p' || r[col('Lời mời')] === AUDIENCES.p ? 'p' : 'f';
      const g = add(name, side, audience, r[col('Ghi chú')] || '', r[col('Xưng hô')] || '', r[col('Tự xưng')] || '', r[col('Giờ khai tiệc')] || '', r[col('Ngôn ngữ')] || 'vi');
      if (g) { g.sent = !!(r[col('Đã gửi')] || '').trim(); count++; }
    }
    save(); render(); toast('Đã nhập ' + count + ' người');
  });

  $('#clear').addEventListener('click', () => {
    if (!guests.length || !confirm('Xoá toàn bộ ' + guests.length + ' người? Nên "Xuất CSV" trước để sao lưu.')) return;
    guests = []; save(); render();
  });

  render();
})();
