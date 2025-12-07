// Array to hold task objects
let tasks = [];
let nextTaskId = 1;

// Grab DOM elements
const taskForm = document.getElementById("taskForm");
const taskNameInput = document.getElementById("taskName");
const taskPrioritySelect = document.getElementById("taskPriority");
const taskImportantCheckbox = document.getElementById("taskImportant");
const taskCompletedCheckbox = document.getElementById("taskCompleted");
const taskManagerDiv = document.getElementById("taskmanager");

// Handle form submit (ADD TASK)
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  const priority = taskPrioritySelect.value;
  const isImportant = taskImportantCheckbox.checked;
  const isCompleted = taskCompletedCheckbox.checked;

  //Prevents invalid input (empty task name)
  if (name === "") {
    alert("Please enter a task name before adding.");
    return;
  }

  const newTask = {
    id: nextTaskId++,
    name: name,
    priority: priority,
    isImportant: isImportant,
    isCompleted: isCompleted,
    date: new Date() // Date object when task was added
  };

  tasks.push(newTask);

  // Re-render the tasks in the #taskmanager div
  renderTasks();

  // Liog the full task list to the console as JSON
  console.log(JSON.stringify(tasks));

  // Reset form fields
  taskForm.reset();
  taskPrioritySelect.value = "Medium";
});

//Render tasks using innerHTML
function renderTasks() {
  if (tasks.length === 0) {
    taskManagerDiv.innerHTML = '<p class="empty-message">No tasks yet. Add one above.</p>';
    return;
  }

  let html = "";

  tasks.forEach(function (task) {
    html += `
      <div class="task priority-${task.priority.toLowerCase()}" data-id="${task.id}">
        <div class="task-header">
          <h3 class="task-title">${escapeHtml(task.name)}</h3>
          <span class="task-priority-label">${task.priority} Priority</span>
        </div>
        <p class="task-meta">Added: ${task.date.toLocaleString()}</p>
        <p class="task-flags">
          ${task.isImportant ? "⭐ Important" : ""}
          ${task.isCompleted ? " • ✅ Completed" : ""}
        </p>
        <div class="task-actions">
          <button class="btn secondary" data-action="toggle-complete">Toggle Complete</button>
          <button class="btn secondary" data-action="toggle-important">Toggle Important</button>
          <button class="btn secondary" data-action="edit">Edit</button>
          <button class="btn danger" data-action="delete">Delete</button>
        </div>
      </div>
    `;
  });

  // Use innerHTML to inject tasks
  taskManagerDiv.innerHTML = html;

  //After inserting HTML, apply .style-based visual rules
  applyTaskStyles();
}

// Apply JavaScript .style rules for important & completed
function applyTaskStyles() {
  tasks.forEach(function (task) {
    const taskElement = taskManagerDiv.querySelector(`.task[data-id="${task.id}"]`);
    if (!taskElement) return;

    const titleElement = taskElement.querySelector(".task-title");

    //Important tasks highlighted in red (using .style)
    if (task.isImportant) {
      titleElement.style.color = "red";
    } else {
      titleElement.style.color = ""; // reset
    }

    // Completed tasks have a strikethrough (using .style)
    if (task.isCompleted) {
      titleElement.style.textDecoration = "line-through";
    } else {
      titleElement.style.textDecoration = "none";
    }
  });
}

//The event delegation for task buttons: delete, toggle, edit
taskManagerDiv.addEventListener("click", function (event) {
  const action = event.target.dataset.action;
  if (!action) return; // clicked something that's not a button we care about

  const taskDiv = event.target.closest(".task");
  if (!taskDiv) return;

  const taskId = parseInt(taskDiv.getAttribute("data-id"), 10);
  const task = tasks.find((t) => t.id === taskId);

  if (!task) return;

  if (action === "delete") {
    // DELETE TASK
    tasks = tasks.filter((t) => t.id !== taskId);
  } else if (action === "toggle-complete") {
    // TOGGLE COMPLETED
    task.isCompleted = !task.isCompleted;
  } else if (action === "toggle-important") {
    // TOGGLE IMPORTANT
    task.isImportant = !task.isImportant;
  } else if (action === "edit") {
    // MODIFY / EDIT TASK
    const newName = prompt("Update the task name:", task.name);
    if (newName !== null) {
      const trimmed = newName.trim();
      if (trimmed !== "") {
        task.name = trimmed;

        // Optionally allow priority change on edit
        const newPriority = prompt(
          'Update priority to "High", "Medium", or "Low":',
          task.priority
        );
        if (newPriority !== null) {
          const normalized = capitalizeFirst(newPriority.trim().toLowerCase());
          if (["High", "Medium", "Low"].includes(normalized)) {
            task.priority = normalized;
          }
        }
      } else {
        alert("Task name cannot be empty.");
      }
    }
  }

  // Re-render and re-apply styling after any change
  renderTasks();

  //Log the full task list to console as JSON on add/update/delete
  console.log(JSON.stringify(tasks));
});

// Utility: escape HTML to avoid issues with special characters
function escapeHtml(string) {
  return string
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Utility: capitalize first letter
function capitalizeFirst(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}
