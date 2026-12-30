const STORAGE_KEY = "wonderful-todo-tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter");
const remainingText = document.getElementById("remainingText");
const clearCompleted = document.getElementById("clearCompleted");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function setDate() {
  const now = new Date();
  document.getElementById("dateBlock").innerHTML =
    `<strong>${now.toLocaleDateString("en-US", { weekday: "long" })}</strong>
     ${now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}

function scheduleMidnightDateUpdate() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  setTimeout(() => {
    setDate();
    scheduleMidnightDateUpdate();
  }, midnight - now);
}

function visibleTasks() {
  if (currentFilter === "active") return tasks.filter(task => !task.completed);
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  return tasks;
}

function render() {
  taskList.innerHTML = "";
  const visible = visibleTasks();

  if (!visible.length) {
    const message = tasks.length
      ? (currentFilter === "completed" ? "No completed tasks yet" : "Nothing left to do")
      : "Add your first task above";
    taskList.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <rect x="8" y="7" width="32" height="34" rx="7"/>
          <path d="M17 17h14M17 24h14M17 31h8"/>
        </svg>
        <span>${message}</span>
      </div>`;
  } else {
    visible.forEach(task => taskList.appendChild(createTaskElement(task)));
  }

  const activeCount = tasks.filter(task => !task.completed).length;
  const completedCount = tasks.length - activeCount;
  document.getElementById("allCount").textContent = tasks.length;
  document.getElementById("activeCount").textContent = activeCount;
  document.getElementById("completedCount").textContent = completedCount;
  remainingText.textContent = `${activeCount} ${activeCount === 1 ? "task" : "tasks"} left`;
  clearCompleted.style.visibility = completedCount ? "visible" : "hidden";
}

function createTaskElement(task) {
  const item = document.createElement("div");
  item.className = `task-item${task.completed ? " completed" : ""}`;
  item.dataset.id = task.id;

  item.innerHTML = `
    <button class="check" type="button" aria-label="${task.completed ? "Mark as active" : "Mark as completed"}">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8l3 3 7-7"/></svg>
    </button>
    <span class="task-text"></span>
    <button class="delete" type="button" aria-label="Delete task">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 5.5h13M8 3h4M6.5 5.5l.7 10h5.6l.7-10M9 8v5M11.5 8v5"/>
      </svg>
    </button>`;

  item.querySelector(".task-text").textContent = task.text;
  item.querySelector(".check").addEventListener("click", () => toggleTask(task.id));
  item.querySelector(".delete").addEventListener("click", () => deleteTask(task.id));
  return item;
}

function addTask(text) {
  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    completed: false
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
});

taskInput.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    taskInput.value = "";
  }
});

setDate();
scheduleMidnightDateUpdate();
render();
