const API = '/api/tasks';
const listEl = document.getElementById('list');
const formEl = document.getElementById('add-form');
const titleInput = document.getElementById('title');
const tpl = document.getElementById('item-tpl');

async function fetchJSON(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
  return res.status === 204 ? null : res.json();
}

function renderTask(task) {
  const li = tpl.content.firstElementChild.cloneNode(true);
  const toggle = li.querySelector('.toggle');
  const span = li.querySelector('.title');
  const editBtn = li.querySelector('.edit');
  const delBtn = li.querySelector('.delete');

  li.dataset.id = task._id;
  toggle.checked = !!task.completed;
  span.textContent = task.title;
  if (task.completed) li.classList.add('done');

  toggle.addEventListener('change', async () => {
    try {
      const updated = await fetchJSON(`${API}/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: toggle.checked })
      });
      li.classList.toggle('done', updated.completed);
    } catch (e) { alert(e.message); toggle.checked = !toggle.checked; }
  });

  editBtn.addEventListener('click', async () => {
    const newTitle = prompt('Edit task title:', span.textContent);
    if (newTitle === null) return;
    try {
      const updated = await fetchJSON(`${API}/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ title: newTitle })
      });
      span.textContent = updated.title;
    } catch (e) { alert(e.message); }
  });

  delBtn.addEventListener('click', async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await fetchJSON(`${API}/${task._id}`, { method: 'DELETE' });
      li.remove();
    } catch (e) { alert(e.message); }
  });

  listEl.appendChild(li);
}

async function load() {
  listEl.innerHTML = '';
  try {
    const tasks = await fetchJSON(API);
    tasks.forEach(renderTask);
  } catch (e) {
    alert('Failed to load tasks: ' + e.message);
  }
}

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  try {
    const created = await fetchJSON(API, {
      method: 'POST',
      body: JSON.stringify({ title })
    });
    titleInput.value = '';
    renderTask(created);
  } catch (e) { alert(e.message); }
});

load();
