// 儲存待辦事項的 localStorage 鍵名
const STORAGE_KEY = "todo-list-items";

// 取得頁面上的主要元素
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const emptyMessage = document.getElementById("empty-message");
const pendingCount = document.getElementById("pending-count");

// 從 localStorage 載入待辦事項
let todos = loadTodos();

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

// 依照待辦資料重新繪製清單
function renderTodos() {
  if (!todoList || !emptyMessage || !pendingCount) {
    return;
  }

  todoList.replaceChildren();

  todos.forEach(function (todo) {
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

  // 清單為空時顯示提示文字
  emptyMessage.classList.toggle("hidden", todos.length > 0);

  // 顯示尚未完成的待辦數量
  const unfinishedCount = todos.filter(function (todo) {
    return !todo.completed;
  }).length;
  pendingCount.textContent = "未完成:" + unfinishedCount + " 項";
}

// 初次開啟頁面時繪製待辦清單
renderTodos();
