// 儲存待辦事項與主題的 localStorage 鍵名
const STORAGE_KEY = "todo-list-items";
const THEME_KEY = "todo-theme";
const FILTER_KEY = "todo-filter";

// 取得頁面上的主要元素
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const emptyMessage = document.getElementById("empty-message");
const pendingCount = document.getElementById("pending-count");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");
const filterButtons = document.querySelectorAll(".filter-button");
const clearCompletedButton = document.getElementById("clear-completed");

// 從 localStorage 載入待辦事項
let todos = loadTodos();

// 目前篩選條件: all、active 或 completed
let currentFilter = "all";

// ---------- 深色模式 ----------

// 套用主題並更新切換按鈕的圖示、文字與無障礙狀態
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";

  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? "淺色模式" : "深色模式";
  themeToggle.setAttribute("aria-pressed", String(isDark));
}

// 優先讀取使用者手動選擇的主題，沒有時跟隨作業系統
function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);

  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
    return;
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

// ---------- 資料存取 ----------

// 載入 localStorage 中儲存的待辦事項
function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(savedTodos)) {
      return [];
    }

    return savedTodos.filter(function (todo) {
      return todo && typeof todo.text === "string";
    });
  } catch (error) {
    return [];
  }
}

// 將待辦事項寫入 localStorage
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    // 儲存失敗時仍保留目前這次開啟頁面中的資料
  }
}

// ---------- 篩選與繪製 ----------

// 依照目前篩選條件取得要顯示的待辦事項
function getVisibleTodos() {
  if (currentFilter === "active") {
    return todos.filter(function (todo) {
      return !todo.completed;
    });
  }

  if (currentFilter === "completed") {
    return todos.filter(function (todo) {
      return todo.completed;
    });
  }

  return todos;
}

// 依照篩選結果取得清單為空時的提示文字
function getEmptyMessage() {
  if (todos.length === 0) {
    return "還沒有任何待辦事項,新增一個吧!";
  }

  if (currentFilter === "active") {
    return "太棒了,沒有未完成的事項!";
  }

  if (currentFilter === "completed") {
    return "目前沒有已完成的事項；項目只是被篩選條件隱藏，不是被刪除。";
  }

  return "還沒有任何待辦事項,新增一個吧!";
}

// 依照待辦資料與篩選條件重新繪製清單
function renderTodos() {
  todoList.replaceChildren();
  const visibleTodos = getVisibleTodos();

  visibleTodos.forEach(function (todo) {
    const item = document.createElement("li");
    item.className = "todo-item" + (todo.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = Boolean(todo.completed);
    checkbox.setAttribute("aria-label", "切換「" + todo.text + "」的完成狀態");
    checkbox.addEventListener("change", function () {
      todo.completed = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", "刪除「" + todo.text + "」");
    deleteButton.addEventListener("click", function () {
      todos = todos.filter(function (currentTodo) {
        return currentTodo.id !== todo.id;
      });
      saveTodos();
      renderTodos();
    });

    item.append(checkbox, text, deleteButton);
    todoList.appendChild(item);
  });

  // 顯示篩選後對應的空清單提示
  emptyMessage.textContent = getEmptyMessage();
  emptyMessage.classList.toggle("hidden", visibleTodos.length > 0);

  // 未完成數量永遠使用全部待辦事項，不受篩選影響
  const unfinishedCount = todos.filter(function (todo) {
    return !todo.completed;
  }).length;
  pendingCount.textContent = "未完成:" + unfinishedCount + " 項";

  // 清除已完成按鈕依已完成的待辦事項數量顯示或隱藏
  const completedCount = todos.filter(function (todo) {
    return todo.completed;
  }).length;
  clearCompletedButton.hidden = completedCount === 0;
}

// ---------- 操作行為 ----------

// 送出表單時新增待辦事項
if (todoForm && todoInput) {
  todoForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // 移除輸入內容前後的空白，空白輸入不建立項目
    const text = todoInput.value.trim();
    if (text === "") {
      todoInput.focus();
      return;
    }

    todos.push({
      id: String(Date.now()) + Math.random().toString(16).slice(2),
      text: text,
      completed: false
    });

    todoInput.value = "";
    saveTodos();
    renderTodos();
    todoInput.focus();
  });
}

// 切換篩選條件並更新按鈕選中樣式
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;
    localStorage.setItem(FILTER_KEY, currentFilter);

    filterButtons.forEach(function (filterButton) {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    renderTodos();
  });
});

// 依 localStorage 載入篩選條件，無效值會安全回退成全部
function initializeFilter() {
  const savedFilter = localStorage.getItem(FILTER_KEY);
  const validFilters = ["all", "active", "completed"];
  currentFilter = validFilters.includes(savedFilter) ? savedFilter : "all";

  filterButtons.forEach(function (button) {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

// 切換深色模式並把使用者的選擇存進 localStorage
if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  });
}

// 確認後清除所有已完成的待辦事項
if (clearCompletedButton) {
  clearCompletedButton.addEventListener("click", function () {
    const completedCount = todos.filter(function (todo) {
      return todo.completed;
    }).length;

    if (completedCount === 0) {
      return;
    }

    const confirmed = window.confirm("確定要清除所有已完成的待辦事項嗎？此操作無法復原。");
    if (!confirmed) {
      return;
    }

    todos = todos.filter(function (todo) {
      return !todo.completed;
    });
    saveTodos();
    renderTodos();
  });
}

// 頁面載入時先套用主題並繪製清單
initializeTheme();
initializeFilter();
renderTodos();
