// ==========================================
// TaskFlow Pro - Professional Grade Application
// ==========================================

// State Management
const state = {
  tasks: [],
  filter: "all",
  theme: "dark",
};

// DOM Elements Cache
const dom = {
  input: document.getElementById("taskInput"),
  priority: document.getElementById("prioritySelect"),
  addBtn: document.getElementById("addBtn"),
  taskList: document.getElementById("taskList"),
  filterTabs: document.querySelectorAll(".filter-tab"),
  themeToggle: document.getElementById("themeToggle"),
  stats: {
    total: document.getElementById("statTotal"),
    active: document.getElementById("statActive"),
    completed: document.getElementById("statCompleted"),
    rate: document.getElementById("statRate"),
  },
  progress: {
    bar: document.getElementById("progressBar"),
    text: document.getElementById("progressText"),
  },
  cursorGlow: document.getElementById("cursorGlow"),
  toastContainer: document.getElementById("toastContainer"),
};

// Priority Colors & Icons
const priorityColors = {
  high: "var(--accent-danger)",
  medium: "var(--accent-warning)",
  low: "var(--accent-success)",
};

const priorityIcons = {
  high: "fa-fire",
  medium: "fa-arrow-trend-up",
  low: "fa-arrow-down",
};

// Animation Frame ID for number animation
let numberAnimationId = null;

// ==========================================
// Core Functions
// ==========================================

const addTask = () => {
  const text = dom.input.value.trim();
  const priority = dom.priority.value;

  if (!text) {
    showToast("Please enter a task description", "error");
    dom.input.focus();
    return;
  }

  const task = {
    id: Date.now(),
    text,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  state.tasks.unshift(task);
  dom.input.value = "";
  render();
  showToast("Task added successfully", "success");
  saveData();
};

const toggleTask = (id) => {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : null;

  if (task.completed) {
    triggerConfetti();
    showToast("Task completed! Amazing work!", "success");
  }

  render();
  saveData();
};

const deleteTask = (id) => {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  render();
  showToast("Task deleted", "info");
  saveData();
};

const clearAllTasks = () => {
  if (state.tasks.length === 0) return;
  if (
    confirm("Are you sure you want to delete all tasks? This cannot be undone.")
  ) {
    state.tasks = [];
    render();
    showToast("All tasks cleared", "info");
    saveData();
  }
};

// ==========================================
// Rendering Engine
// ==========================================

const render = () => {
  let filtered = [...state.tasks];

  if (state.filter === "active") {
    filtered = filtered.filter((t) => !t.completed);
  } else if (state.filter === "completed") {
    filtered = filtered.filter((t) => t.completed);
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  filtered.sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  dom.taskList.innerHTML = "";

  if (filtered.length === 0) {
    renderEmptyState();
  } else {
    for (let i = 0; i < filtered.length; i++) {
      dom.taskList.appendChild(createTaskElement(filtered[i], i));
    }
  }

  updateStats();
};

const createTaskElement = (task, index) => {
  const li = document.createElement("li");
  li.className = `task-item ${task.completed ? "completed" : ""}`;
  li.style.setProperty("--priority-color", priorityColors[task.priority]);
  li.style.animationDelay = `${index * 0.05}s`;

  const date = formatDate(task.createdAt);
  const priorityIcon = priorityIcons[task.priority];

  li.innerHTML = `
                <div class="task-checkbox" onclick="event.stopPropagation(); toggleTask(${task.id})" role="checkbox" aria-checked="${task.completed}">
                    <i class="fa-solid fa-check"></i>
                </div>
                <div class="task-content" onclick="toggleTask(${task.id})">
                    <div class="task-text">${escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-badge badge-priority-${task.priority}">
                            <i class="fa-solid ${priorityIcon}"></i>
                            ${task.priority}
                        </span>
                        <span class="task-date">
                            <i class="fa-regular fa-calendar"></i>
                            ${date}
                        </span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn" onclick="event.stopPropagation(); deleteTask(${task.id})" aria-label="Delete task">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;

  return li;
};

const renderEmptyState = () => {
  const messages = {
    all: {
      title: "No tasks yet",
      text: "Add your first task above to get started on your journey to productivity.",
    },
    active: {
      title: "All caught up!",
      text: "You have no active tasks. Enjoy your free time or add new goals.",
    },
    completed: {
      title: "No completed tasks",
      text: "Finish some tasks to see them here. You can do it!",
    },
  };

  const msg = messages[state.filter];

  dom.taskList.innerHTML = `
                <li class="empty-state">
                    <div class="empty-illustration">
                        <div class="empty-circle"></div>
                        <div class="empty-circle"></div>
                        <div class="empty-circle">
                            <i class="fa-solid fa-clipboard-list"></i>
                        </div>
                    </div>
                    <div class="empty-title">${msg.title}</div>
                    <div class="empty-text">${msg.text}</div>
                </li>
            `;
};

const updateStats = () => {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  animateNumber(dom.stats.total, total);
  animateNumber(dom.stats.active, active);
  animateNumber(dom.stats.completed, completed);
  dom.stats.rate.textContent = `${rate}%`;

  dom.progress.bar.style.width = `${rate}%`;
  dom.progress.text.textContent = `${rate}%`;

  if (rate === 100) {
    dom.progress.bar.style.background = "var(--gradient-success)";
  } else if (rate > 50) {
    dom.progress.bar.style.background = "var(--gradient-secondary)";
  } else {
    dom.progress.bar.style.background = "var(--gradient-primary)";
  }
};

// ==========================================
// Utilities & Helpers
// ==========================================

const animateNumber = (element, target) => {
  if (numberAnimationId) {
    cancelAnimationFrame(numberAnimationId);
  }

  const start = parseInt(element.textContent) || 0;
  const diff = target - start;

  if (diff === 0) return;

  const duration = 400;
  const startTime = performance.now();

  const step = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + diff * easeOut);

    element.textContent = current;

    if (progress < 1) {
      numberAnimationId = requestAnimationFrame(step);
    } else {
      element.textContent = target;
      numberAnimationId = null;
    }
  };

  numberAnimationId = requestAnimationFrame(step);
};

const formatDate = (isoString) => {
  const date = new Date(isoString);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const escapeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

// ==========================================
// Theme Management
// ==========================================

const toggleTheme = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("theme", state.theme);
  showToast(`Switched to ${state.theme} mode`, "info");
};

const loadTheme = () => {
  const saved = localStorage.getItem("theme") || "dark";
  state.theme = saved;
  document.documentElement.setAttribute("data-theme", saved);
};

// ==========================================
// Toast Notifications
// ==========================================

const showToast = (message, type = "info") => {
  const icons = {
    success: "fa-circle-check",
    error: "fa-circle-xmark",
    info: "fa-circle-info",
  };

  const titles = {
    success: "Success",
    error: "Error",
    info: "Info",
  };

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
                <div class="toast-icon">
                    <i class="fa-solid ${icons[type]}"></i>
                </div>
                <div class="toast-content">
                    <div class="toast-title">${titles[type]}</div>
                    <div class="toast-message">${message}</div>
                </div>
            `;

  dom.toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 400);
  }, 3000);
};

// ==========================================
// Confetti Effect
// ==========================================

const triggerConfetti = () => {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#10b981",
    "#f59e0b",
    "#06b6d4",
  ];

  for (let i = 0; i < 100; i++) {
    particles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.5) * 20 - 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
    });
  }

  let animationId;

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.5;
      p.rotation += p.rotationSpeed;
      p.vx *= 0.99;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();

      if (p.y > canvas.height) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      animationId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationId);
    }
  };

  animate();
};

// ==========================================
// Cursor Glow Effect
// ==========================================

const initCursorGlow = () => {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  let rafId = null;
  let mouseX = 0;
  let mouseY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        dom.cursorGlow.style.left = mouseX + "px";
        dom.cursorGlow.style.top = mouseY + "px";
        rafId = null;
      });
    }
  });
};

// ==========================================
// LocalStorage
// ==========================================

const saveData = () => {
  localStorage.setItem("taskflow_tasks", JSON.stringify(state.tasks));
};

const loadData = () => {
  const saved = localStorage.getItem("taskflow_tasks");
  if (saved) {
    state.tasks = JSON.parse(saved);
    render();
  }
};

// ==========================================
// Event Listeners
// ==========================================

const initEventListeners = () => {
  dom.addBtn.addEventListener("click", addTask);
  dom.input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
  });

  dom.filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      dom.filterTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      state.filter = tab.dataset.filter;
      render();
    });
  });

  dom.themeToggle.addEventListener("click", toggleTheme);

  window.addEventListener("resize", () => {
    const canvas = document.getElementById("confetti-canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
};

// ==========================================
// Initialization
// ==========================================

const init = () => {
  loadTheme();
  loadData();
  initEventListeners();
  initCursorGlow();
  dom.input.focus();

  window.toggleTask = toggleTask;
  window.deleteTask = deleteTask;
  window.clearAllTasks = clearAllTasks;
};

document.addEventListener("DOMContentLoaded", init);
