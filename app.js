'use strict';
const $ = (selector) => document.querySelector(selector);
const editor = $('#editor'),
  form = $('#form'),
  options = $('#options');
const filter = $('#filter'),
  sort = $('#sort'),
  search = $('#search');
const stages = ['Applied', 'Interview', 'Exam', 'Offer', 'Rejected'];
const drawings = {
  case: 'M4 6h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM8 6V4q0-2 2-2h4q2 0 2 2v2M2 12h20',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
  person: 'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22v-2q0-5 6-5h6q6 0 6 5v2',
  layers: 'M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  next: 'm9 5 7 7-7 7',
  task: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 12l3 3 5-6',
  plus: 'M5 12h14M12 5v14',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  sort: 'M7 20V4L3 8m4-4 4 4m6-4v16l-4-4m4 4 4-4',
  down: 'M6 9l6 6 6-6',
};
function icon(name) {
  return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${drawings[name]}"/></svg>`;
}
document
  .querySelectorAll('[data-icon]')
  .forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
document
  .querySelectorAll('[data-close]')
  .forEach((el) => (el.onclick = () => el.closest('dialog').close()));
function choices(el, values) {
  el.replaceChildren(...values.map((value) => new Option(value, value)));
}
choices(form.elements.status, stages);
function escapeText(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !isNaN(d) && d.toISOString().startsWith(value);
}
function format(value) {
  if (!validDate(value)) return '—';
  return new Date(value + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
function when(value) {
  if (!value) return 'Set date';
  if (value === day()) return 'Today';
  if (value === day(1)) return 'Tomorrow';
  return (value < day() ? 'Overdue · ' : '') + format(value);
}
function parseJobs(raw) {
  const records = JSON.parse(raw);
  if (
    !Array.isArray(records) ||
    !records.every(
      (j) =>
        j &&
        typeof j.company === 'string' &&
        j.company.trim() &&
        typeof j.jobTitle === 'string' &&
        j.jobTitle.trim() &&
        stages.includes(j.status) &&
        ['dateApplied', 'next'].every((k) => !j[k] || validDate(j[k])) &&
        Object.entries(j).every(([k, v]) =>
          k === 'history'
            ? Array.isArray(v) && v.every((s) => typeof s === 'string')
            : v == null || ['string', 'number'].includes(typeof v),
        ),
    )
  )
    throw Error('Invalid records');
  return records;
}
let jobs = [],
  snapshot,
  following = false,
  editing,
  demo = false,
  toastTimer;
function warn(message) {
  $('#warning').classList.toggle('alert-error', !demo);
  $('#warning').classList.toggle('alert-info', demo);
  $('#warning').hidden = !message;
  $('#warning').textContent = message;
}
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 3000);
}
function load() {
  try {
    snapshot = localStorage.getItem('jobs');
    jobs = parseJobs(snapshot ?? '[]');
    warn('');
  } catch {
    snapshot = undefined;
    warn(
      'Cannot read your saved applications. Check browser storage or restore a backup under My data.',
    );
  }
}
function save(records, message, restore = false) {
  if (!demo) {
    try {
      const current = localStorage.getItem('jobs');
      if (!restore && current !== snapshot) throw Error();
      const raw = JSON.stringify(records);
      localStorage.setItem('jobs', raw);
      snapshot = raw;
    } catch {
      notice(
        'Unable to save',
        'Changes were not saved. Check browser storage and reload if another tab changed your data.',
      );
      return false;
    }
  }
  jobs = records;
  options.close();
  editor.close();
  render();
  notify(message);
  return true;
}
function update(job, changes, event) {
  const updated = { ...job, ...changes };
  if (event) updated.history = [...(job?.history || []), format(day()) + ' · ' + event];
  return job ? jobs.map((item) => (item === job ? updated : item)) : [updated, ...jobs];
}
let startDate = '';
function view(follow = false) {
  startDate = '';
  document.body.classList.toggle('following', follow);
  window.scrollTo(0, 0);
  following = follow;
  const title = follow ? 'Follow-ups' : 'Applications';
  $('h1').textContent = title;
  document.title = 'Job Tracker · ' + title;
  $('#applications').setAttribute('aria-current', String(!follow));
  $('#follow').setAttribute('aria-current', String(follow));
  choices(filter, follow ? ['All dates', 'Overdue', 'Today', 'Upcoming'] : ['All statuses', ...stages]);
  if (follow && !jobs.some((j) => j.next && j.next < day())) filter.value = 'Upcoming';
  choices(
    sort,
    follow
      ? ['Earliest first', 'Latest first', 'Company']
      : ['Newest first', 'Oldest first', 'Follow-up date', 'Company'],
  );
  search.placeholder = follow ? 'Search employer or role' : 'Search jobs';
  search.value = '';
  render();
}
$('#applications').onclick = () => view();
$('#follow').onclick = () => view(true);
search.oninput = sort.onchange = render;
filter.onchange = () => {
  startDate = '';
  render();
};

function matches(j) {
  if (following && !j.next) return false;
  if (!filter.selectedIndex) return true;
  if (!following) return j.status === filter.value;
  if (filter.value === 'Overdue') return j.next < day();
  return filter.value === 'Today' ? j.next === day() : j.next >= (startDate || day());
}
function compare(a, b) {
  if (sort.value === 'Company') return a.company.localeCompare(b.company);
  const key = following || sort.value === 'Follow-up date' ? 'next' : 'dateApplied';
  if (!a[key] || !b[key]) return Number(!a[key]) - Number(!b[key]);
  return a[key].localeCompare(b[key]) * (['Newest first', 'Latest first'].includes(sort.value) ? -1 : 1);
}
function shortDate(value) {
  if (value === day()) return 'Today';
  const d = new Date(value + 'T12:00:00');
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}
function renderSummary() {
  const summary = $('#summary');
  summary.setAttribute('aria-label', following ? 'Filter by date' : 'Filter by stage');
  const items = following ? Array.from({ length: 5 }, (_, i) => day(i)) : stages;
  summary.replaceChildren(
    ...items.map((value, i) => {
      const button = document.createElement('button');
      let selected = filter.value === value;
      if (following) {
        selected =
          (filter.value === 'Upcoming' && value === (startDate || day())) ||
          (filter.value === 'Today' && i === 0);
        const date = new Date(value + 'T12:00:00');
        button.textContent = date.toLocaleDateString('en-US', {
          month: i === 0 || date.getDate() === 1 ? 'short' : undefined,
          day: 'numeric',
        });
        button.setAttribute('aria-label', 'From ' + format(value));
        button.onclick = () => {
          startDate = value;
          filter.value = 'Upcoming';
          render();
          summary.children[i].focus({ preventScroll: true });
        };
      } else {
        button.className = value;
        button.innerHTML = '<b>' + jobs.filter((j) => j.status === value).length + '</b>' + value;
        button.onclick = () => {
          filter.selectedIndex = selected ? 0 : i + 1;
          render();
          summary.children[i].focus({ preventScroll: true });
        };
      }
      button.setAttribute('aria-pressed', String(selected));
      return button;
    }),
  );
}
function displayRows(rows) {
  const list = $('#list');
  list.replaceChildren();
  if (!following) {
    list.append(...rows.map(row));
    return;
  }
  const groups = new Map();
  for (const j of rows) {
    if (!groups.has(j.next)) groups.set(j.next, []);
    groups.get(j.next).push(j);
  }
  for (const [date, entries] of groups) {
    const group = document.createElement('section');
    group.className = 'group';
    const title = document.createElement('h2');
    title.innerHTML = icon('calendar') + shortDate(date);
    if (date < day()) title.insertAdjacentHTML('beforeend', '<small>Overdue</small>');
    const cards = document.createElement('div');
    cards.append(...entries.map(row));
    group.append(title, cards);
    list.append(group);
  }
}
function render() {
  $('#today').dateTime = day();
  $('#today').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  if (startDate && startDate < day()) startDate = '';
  const due = jobs.filter((j) => j.next && j.next <= day()).length;
  $('#due').textContent = due && !following ? due : '';
  $('#due').setAttribute('aria-label', due + ' due');
  renderSummary();
  $('#filterText').textContent = filter.value;
  $('#sortText').textContent = sort.value;
  const term = search.value.trim().toLowerCase();
  const rows = jobs
    .filter(
      (j) =>
        matches(j) && [j.company, j.jobTitle, j.contact, j.task].join(' ').toLowerCase().includes(term),
    )
    .sort(compare);
  displayRows(rows);
  $('.order').title = 'Sort by ' + sort.value;
  document.body.classList.toggle('no-results', !rows.length);
  $('#count').hidden = !rows.length;
  $('#count').textContent =
    rows.length + (following ? ' follow-up' : ' application') + (rows.length === 1 ? '' : 's');
  $('#empty').hidden = !!rows.length;
  if (rows.length) return;
  const filtered = term || (filter.selectedIndex && (!following || jobs.some((j) => j.next)));
  $('#empty h2').textContent = filtered
    ? 'No matches found'
    : following
      ? 'No follow-ups scheduled'
      : 'No applications yet';
  $('#empty p').textContent = filtered
    ? 'Try another search or clear the filter.'
    : following
      ? 'Set a follow-up date on an application to see it here.'
      : 'Add your first application to track its status and plan your next follow-up.';
  $('#emptyAction').textContent = filtered
    ? 'Clear filters'
    : following
      ? 'View applications'
      : 'Try sample data';
  $('#emptyAction').onclick = filtered
    ? () => {
        search.value = '';
        filter.selectedIndex = 0;
        startDate = '';
        render();
      }
    : following
      ? () => view()
      : startDemo;
}
function row(j) {
  const el = document.createElement('div');
  el.className = 'card row';
  const company = escapeText(j.company);
  const initials = j.company
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0])
    .join('')
    .toUpperCase();
  const action = following
    ? j.task || 'Manage follow-up'
    : [when(j.next), j.task].filter(Boolean).join(' · ');
  el.innerHTML = `
    <span class="initials" aria-hidden="true"><span>${escapeText(initials)}</span></span>
    <button class="identity"><b>${company}</b><span>${escapeText(j.jobTitle)}</span></button>
    <label class="stage"><span class="badge ${j.status}">${j.status}</span><select aria-label="Status for ${company}"></select></label>
    ${following ? '' : '<span class="applied">Applied ' + format(j.dateApplied) + '</span>'}
    <button class="date" aria-label="Follow-up for ${company}: ${escapeText(action)}">${icon(following ? 'task' : 'calendar')}<span>${escapeText(action)}</span></button>
    <button class="more" aria-label="Details for ${company}">${icon('next')}</button>`;
  const select = el.querySelector('select');
  choices(select, stages);
  select.value = j.status;
  select.onchange = () => {
    const status = select.value;
    if (!save(update(j, { status }, j.status + ' → ' + status), 'Status updated'))
      select.value = j.status;
  };
  el.querySelector('.identity').onclick = () => edit(j);
  el.querySelector('.date').onclick = () => schedule(j);
  el.querySelector('.more').onclick = () => menu(j);
  return el;
}
// Dialogs edit the original record by identity, even in a filtered or sorted list.
function edit(j) {
  options.close();
  editing = j;
  form.reset();
  const values = j || { dateApplied: day(), next: following ? startDate || day() : '' };
  for (const field of form.elements) {
    if (field.name && Object.hasOwn(values, field.name)) field.value = values[field.name] ?? '';
  }
  $('#editTitle').textContent = j ? 'Edit application' : 'Add application';
  $('#remove').hidden = !j;
  $('#history').innerHTML = j?.history?.length
    ? '<b>Activity</b>' +
      j.history
        .slice()
        .reverse()
        .map((s) => '<p>' + escapeText(s) + '</p>')
        .join('')
    : '';
  editor.showModal();
  form.scrollTop = 0;
}
$('#add').onclick = () => edit();
form.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.company = data.company.trim();
  data.jobTitle = data.jobTitle.trim();
  const events = [];
  if (!editing) events.push('Added as ' + data.status);
  else if (editing.status !== data.status) events.push(editing.status + ' → ' + data.status);
  if (data.next !== (editing?.next || ''))
    events.push(data.next ? 'Follow-up set for ' + format(data.next) : 'Follow-up removed');
  if (
    save(update(editing, data, events.join(', ')), editing ? 'Application updated' : 'Application added')
  ) {
    view(following && !!data.next);
  }
};
function notice(title, message, action) {
  const dialog = $('#notice');
  $('#noticeTitle').textContent = title;
  $('#noticeText').textContent = message;
  const confirmButton = dialog.querySelector('[value=confirm]');
  confirmButton.hidden = !action;
  confirmButton.textContent = action || '';
  dialog.querySelector('[value=cancel]').textContent = action ? 'Cancel' : 'Close';
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.onclose = () => resolve(dialog.returnValue === 'confirm');
  });
}

async function removeJob(j) {
  if (
    await notice(
      'Delete application?',
      j.jobTitle + ' at ' + j.company + ' and its activity will be permanently deleted.',
      'Delete',
    )
  )
    save(
      jobs.filter((item) => item !== j),
      'Application deleted',
    );
}
$('#remove').onclick = () => removeJob(editing);
function panel(title, html, buttons) {
  $('#optionTitle').textContent = title;
  const content = $('#contents');
  content.innerHTML = html;
  for (const [label, action] of buttons) {
    const btn = document.createElement('button');
    btn.className = label === 'Delete application' ? 'btn btn-error btn-soft' : 'btn';
    btn.textContent = label;
    btn.onclick = action;
    content.append(btn);
  }
  if (!options.open) options.showModal();
}
function menu(j) {
  const buttons = [
    ['Edit application', () => edit(j)],
    ['Manage follow-up', () => schedule(j)],
    ['Delete application', () => removeJob(j)],
  ];
  panel(
    j.company,
    `<strong>${escapeText(j.jobTitle)}</strong>` +
      [j.contact, j.remarks, j.notes]
        .filter(Boolean)
        .map((t) => '<p>' + escapeText(t) + '</p>')
        .join('') +
      (/^https?:\/\//.test(j.url)
        ? `<a class="link link-primary" target="_blank" rel="noreferrer" href="${escapeText(j.url)}">Open job posting</a>`
        : ''),
    buttons,
  );
}
function schedule(j) {
  const buttons = [
    [
      'Save follow-up',
      () => {
        const date = $('#next');
        if (!date.reportValidity()) return;
        const next = date.value,
          task = $('#task').value;
        save(
          update(j, { next, task }, 'Scheduled for ' + format(next) + (task ? ' · ' + task : '')),
          'Follow-up saved',
        );
      },
    ],
  ];
  if (j.next)
    buttons.push([
      'Mark complete',
      () =>
        save(
          update(j, { next: '', task: '' }, 'Completed follow-up' + (j.task ? ' · ' + j.task : '')),
          'Follow-up completed',
        ),
    ]);
  panel(
    'Follow-up',
    `<strong>${escapeText(j.company)} · ${escapeText(j.jobTitle)}</strong>
    <label>Follow-up date<input class="input" type="date" required id="next" value="${j.next || day()}"></label>
    <label>Next step<input class="input" id="task" value="${escapeText(j.task)}" placeholder="Email the recruiter"></label>`,
    buttons,
  );
  $('#contents button').className = 'btn btn-primary primary';
}
function startDemo() {
  demo = true;
  $('#sample').hidden = false;
  jobs = [
    ['Canva', 'Product Designer', 'Interview', 1, 'Meet the design team'],
    ['Shopify', 'Frontend Developer', 'Applied', 0, 'Email recruiter'],
    ['Figma', 'UI Designer', 'Exam', 3, 'Submit design task'],
    ['Linear', 'Product Engineer', 'Applied', -2, 'Check application'],
    ['Notion', 'Web Designer', 'Offer', 5, 'Respond to offer'],
    ['Dropbox', 'UX Designer', 'Rejected', null, ''],
  ].map(([company, jobTitle, status, offset, task], i) => ({
    company,
    jobTitle,
    status,
    dateApplied: day(-i * 3 - 1),
    next: offset === null ? '' : day(offset),
    task,
  }));
  notify('Sample data · Changes are temporary');
  view();
}
$('#sample').onclick = () => {
  options.close();
  demo = false;
  $('#sample').hidden = true;
  load();
  view();
};
function download() {
  const link = document.createElement('a');
  link.download = 'applications-' + day() + '.json';
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(jobs, null, 2)], { type: 'application/json' }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
$('#mobileData').onclick = $('#data').onclick = () => {
  if (demo)
    return panel(
      'Sample data',
      '<p>Sample changes are temporary. Exit to manage your saved applications.</p>',
      [['Exit sample', () => $('#sample').click()]],
    );
  const buttons = [['Restore JSON backup', () => $('#file').click()]];
  if (snapshot !== undefined) buttons.unshift(['Download JSON backup', download]);
  panel(
    'My data',
    '<p>Applications are saved only in this browser. Download a backup before clearing browser data or switching devices.</p><p>Backups include your contacts, salary and notes. Keep them private.</p>',
    buttons,
  );
};
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const records = parseJobs(await file.text());
    if (
      (await notice(
        'Restore backup?',
        'Replace all current applications with ' +
          records.length +
          ' records from this backup? This cannot be undone.',
        'Replace all',
      )) &&
      save(records, 'Backup restored', true)
    ) {
      warn('');
      view();
    }
  } catch {
    notice('Invalid backup', 'Cannot read this backup. Choose a valid Job Tracker JSON file.');
  }
};
window.addEventListener('focus', () => {
  if (!$('#notice').open && !editor.open && !options.open && !demo) {
    load();
    render();
  }
});
load();
view();
