
/* ==========================================
   TO-DO LIST WEB APPLICATION
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ======================================
    // 1. SELECT HTML ELEMENTS
    // ======================================

    const taskForm = document.getElementById("task-form");
    const taskInput = document.getElementById("tasks");
    const categoryInput = document.getElementById("task-category");
    const priorityInput = document.getElementById("task-priority");
    const dueDateInput = document.getElementById("due-date");

    const taskList = document.getElementById("task-list");

    const totalCount = document.getElementById("total-count");
    const completedCount = document.getElementById("completed-count");
    const remainingCount = document.getElementById("remaining-count");

    const usernameInput = document.getElementById("username");
    const dateDisplay = document.getElementById("date");

    const filterButtons = document.querySelectorAll(".filter-btn");
    const statisticButtons = document.querySelectorAll(".stat-card");
    const deleteDialog = document.getElementById("delete-dialog");
    const deleteDialogTitle = document.getElementById("delete-dialog-title");
    const deleteDialogMessage = document.getElementById("delete-dialog-message");
    const cancelDeleteButton = document.getElementById("cancel-delete");
    const confirmDeleteButton = document.getElementById("confirm-delete");
    const settingsDialog = document.getElementById("settings-dialog");
    const closeSettingsButton = document.getElementById("close-settings");
    const themeModeSelect = document.getElementById("settings-theme-mode");
    const accentColorInputs = document.querySelectorAll(
        'input[name="accent-color"]'
    );
    const defaultCategorySelect = document.getElementById(
        "settings-default-category"
    );
    const defaultPrioritySelect = document.getElementById(
        "settings-default-priority"
    );
    const exportTasksButton = document.getElementById("export-tasks");
    const clearTasksButton = document.getElementById("clear-tasks");

    let pendingDeleteId = null;
    let clearAllPending = false;

    const accentPalettes = {
        violet: {
            primary: "#805ad5",
            primaryDark: "#6b46c1",
            primaryLight: "#ede9fe"
        },
        blue: {
            primary: "#2563eb",
            primaryDark: "#1d4ed8",
            primaryLight: "#dbeafe"
        },
        green: {
            primary: "#16a34a",
            primaryDark: "#15803d",
            primaryLight: "#dcfce7"
        },
        rose: {
            primary: "#e11d48",
            primaryDark: "#be123c",
            primaryLight: "#ffe4e6"
        },
        orange: {
            primary: "#ea580c",
            primaryDark: "#c2410c",
            primaryLight: "#ffedd5"
        }
    };

    let appSettings = {
        themeMode: "light",
        accentColor: "violet",
        defaultCategory: "personal",
        defaultPriority: "medium"
    };

    try {
        const savedSettings = JSON.parse(
            localStorage.getItem("todoSettings")
        ) || {};

        appSettings = {
            themeMode: savedSettings.themeMode === "dark" ? "dark" : "light",
            accentColor: Object.keys(accentPalettes).indexOf(
                savedSettings.accentColor
            ) >= 0 ? savedSettings.accentColor : "violet",
            defaultCategory: Array.from(categoryInput.options).some(
                function (option) {
                    return option.value === savedSettings.defaultCategory;
                }
            ) ? savedSettings.defaultCategory : "personal",
            defaultPriority: Array.from(priorityInput.options).some(
                function (option) {
                    return option.value === savedSettings.defaultPriority;
                }
            ) ? savedSettings.defaultPriority : "medium"
        };
    } catch (error) {
        console.error("Error loading app settings:", error);
    }

    categoryInput.value = appSettings.defaultCategory;
    priorityInput.value = appSettings.defaultPriority;
    themeModeSelect.value = appSettings.themeMode;
    defaultCategorySelect.value = appSettings.defaultCategory;
    defaultPrioritySelect.value = appSettings.defaultPriority;
    accentColorInputs.forEach(function (input) {
        input.checked = input.value === appSettings.accentColor;
    });


    // ======================================
    // 2. LOAD TASKS FROM LOCAL STORAGE
    // ======================================

    let tasksArray = [];
    let tasksNeedMigration = false;

    try {
        const storedTasks = JSON.parse(localStorage.getItem("tasks")) || [];

        if (!Array.isArray(storedTasks)) {
            tasksArray = [];
        } else {
            tasksArray = storedTasks.map(function (task, index) {

                if (typeof task === "string") {
                    return {
                        id: "migrated-" + Date.now() + "-" + index,
                        title: task,
                        category: "personal",
                        priority: "medium",
                        dueDate: "",
                        completed: false,
                        createdAt: new Date().toISOString()
                    };
                }

                if (!task || typeof task !== "object" ||
                    typeof task.title !== "string") {
                    console.warn("Skipping invalid saved task:", task);
                    return null;
                }

                return {
                    ...task,
                    id: task.id || "migrated-" + Date.now() + "-" + index,
                    category: typeof task.category === "string"
                        ? task.category
                        : "personal",
                    priority: typeof task.priority === "string"
                        ? task.priority
                        : "medium",
                    dueDate: typeof task.dueDate === "string"
                        ? task.dueDate
                        : "",
                    completed: Boolean(task.completed),
                    createdAt: typeof task.createdAt === "string"
                        ? task.createdAt
                        : new Date().toISOString()
                };

            }).filter(function (task) {
                return task !== null;
            });

            tasksNeedMigration =
                JSON.stringify(tasksArray) !== JSON.stringify(storedTasks);
        }

    } catch (error) {
        console.error("Error loading tasks:", error);
        tasksArray = [];
    }

    // Current filter
    let currentFilter = "all";


    // ======================================
    // 3. SAVE TASKS TO LOCAL STORAGE
    // ======================================

    function saveTasks() {

        localStorage.setItem("tasks", JSON.stringify(tasksArray));

    }

    function saveAppSettings() {

        localStorage.setItem("todoSettings", JSON.stringify(appSettings));

    }

    function applyAppearance() {

        const palette = accentPalettes[appSettings.accentColor];

        document.documentElement.dataset.theme = appSettings.themeMode;
        document.documentElement.style.setProperty("--primary", palette.primary);
        document.documentElement.style.setProperty(
            "--primary-dark",
            palette.primaryDark
        );
        document.documentElement.style.setProperty(
            "--primary-light",
            palette.primaryLight
        );

    }

    applyAppearance();

    if (tasksNeedMigration) {
        saveTasks();
    }


    // ======================================
    // 4. DISPLAY CURRENT DATE
    // ======================================

    function displayDate() {

        const today = new Date();

        dateDisplay.textContent = today.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    }

    displayDate();


    // ======================================
    // 5. SAVE AND LOAD USERNAME
    // ======================================

    usernameInput.value = localStorage.getItem("username") || "";

    usernameInput.addEventListener("input", function () {

        localStorage.setItem("username", usernameInput.value);

    });

    themeModeSelect.addEventListener("change", function () {
        appSettings.themeMode = themeModeSelect.value;
        applyAppearance();
        saveAppSettings();
    });

    accentColorInputs.forEach(function (input) {
        input.addEventListener("change", function () {
            if (!input.checked) return;

            appSettings.accentColor = input.value;
            applyAppearance();
            saveAppSettings();
        });
    });

    defaultCategorySelect.addEventListener("change", function () {
        appSettings.defaultCategory = defaultCategorySelect.value;
        categoryInput.value = appSettings.defaultCategory;
        saveAppSettings();
    });

    defaultPrioritySelect.addEventListener("change", function () {
        appSettings.defaultPriority = defaultPrioritySelect.value;
        priorityInput.value = appSettings.defaultPriority;
        saveAppSettings();
    });

    document.addEventListener("open-settings", function () {
        if (!settingsDialog.open) {
            settingsDialog.showModal();
        }
    });

    closeSettingsButton.addEventListener("click", function () {
        settingsDialog.close();
    });

    exportTasksButton.addEventListener("click", function () {
        const tasksFile = new Blob(
            [JSON.stringify(tasksArray, null, 2)],
            { type: "application/json" }
        );
        const downloadUrl = URL.createObjectURL(tasksFile);
        const downloadLink = document.createElement("a");

        downloadLink.href = downloadUrl;
        downloadLink.download = "tasks-" + getTodayDate() + ".json";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        window.setTimeout(function () {
            URL.revokeObjectURL(downloadUrl);
        }, 0);
    });

    clearTasksButton.addEventListener("click", function () {
        if (tasksArray.length === 0) return;

        pendingDeleteId = null;
        clearAllPending = true;
        deleteDialogTitle.textContent = "Clear all tasks?";
        deleteDialogMessage.textContent =
            "This will permanently remove all tasks from this browser. " +
            "This action cannot be undone.";
        confirmDeleteButton.textContent = "Clear all tasks";
        deleteDialog.showModal();
    });


    // ======================================
    // 6. ADD NEW TASK
    // ======================================

    taskForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const taskTitle = taskInput.value.trim();

        // Prevent empty tasks
        if (taskTitle === "") {
            alert("Please enter a task!");
            return;
        }

        // Create task object
        const newTask = {

            id: Date.now().toString(),

            title: taskTitle,

            category: categoryInput.value,

            priority: priorityInput.value,

            dueDate: dueDateInput.value,

            completed: false,

            createdAt: new Date().toISOString()

        };

        // Add task to array
        tasksArray.push(newTask);

        // Save tasks
        saveTasks();

        // Update interface
        renderTasks();

        // Reset input fields
        taskForm.reset();

        categoryInput.value = appSettings.defaultCategory;
        priorityInput.value = appSettings.defaultPriority;

        taskInput.focus();

    });


    // ======================================
    // 7. DISPLAY TASKS
    // ======================================

    function renderTasks() {

        // Clear previous task display
        taskList.replaceChildren();

        // Filter tasks
        const filteredTasks = tasksArray.filter(function (task) {

            switch (currentFilter) {

                case "completed":
                    return task.completed;

                case "remaining":
                    return !task.completed;

                case "today":
                    return task.dueDate === getTodayDate();

                case "upcoming":
                    return task.dueDate &&
                        task.dueDate > getTodayDate() &&
                        !task.completed;

                case "all":
                    return true;

                default:
                    return task.category === currentFilter;

            }

        });

        // Show empty message
        if (filteredTasks.length === 0) {

            const emptyState = document.createElement("div");
            emptyState.className = "empty-state";

            const icon = document.createElement("i");
            icon.className = "fa-solid fa-clipboard-list";

            const message = document.createElement("p");
            message.textContent = "No tasks found. Add a new task!";

            emptyState.append(icon, message);
            taskList.appendChild(emptyState);

            updateStatistics();
            return;

        }

        // Create task cards
        filteredTasks.forEach(function (task) {

            const taskCard = createTaskCard(task);

            taskList.appendChild(taskCard);

        });

        updateStatistics();

    }


    // ======================================
    // 8. CREATE INDIVIDUAL TASK CARD
    // ======================================

    function createTaskCard(task) {

        const card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed-task");
        }

        // Task information
        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.className = "task-checkbox";

        checkbox.addEventListener("change", function () {
            toggleTask(task.id);
        });

        // Title
        const title = document.createElement("h3");
        title.textContent = task.title;

        if (task.completed) {
            title.style.textDecoration = "line-through";
        }

        // Category
        const category = document.createElement("span");
        category.className = "task-category";
        category.textContent = capitalize(task.category);

        // Priority
        const priority = document.createElement("span");
        priority.className = "task-priority " + task.priority;
        priority.textContent = capitalize(task.priority) + " Priority";

        // Due date
        const dueDate = document.createElement("small");
        dueDate.className = "task-due-date";

        if (task.dueDate) {

            dueDate.textContent = "Due: " + formatDate(task.dueDate);

            if (!task.completed && task.dueDate < getTodayDate()) {
                dueDate.classList.add("overdue");
                dueDate.textContent += " (Overdue)";
            }

        } else {
            dueDate.textContent = "No due date";
        }

        const details = document.createElement("div");
        details.className = "task-details";

        details.append(category, priority, dueDate);

        const titleArea = document.createElement("div");
        titleArea.className = "task-title-area";
        titleArea.append(title, details);

        taskInfo.append(checkbox, titleArea);

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editButton.setAttribute("aria-label", "Edit task");

        editButton.addEventListener("click", function () {
            editTask(task.id, card);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        actions.append(editButton, deleteButton);

        card.append(taskInfo, actions);

        return card;

    }


    // ======================================
    // 9. COMPLETE OR UNCOMPLETE TASK
    // ======================================

    function toggleTask(id) {

        tasksArray = tasksArray.map(function (task) {

            if (task.id === id) {

                return {
                    ...task,
                    completed: !task.completed
                };

            }

            return task;

        });

        saveTasks();
        renderTasks();

    }


    // ======================================
    // 10. EDIT TASK
    // ======================================

    function editTask(id, card) {

        const task = tasksArray.find(function (item) {
            return item.id === id;
        });

        if (!task) return;

        const title = card.querySelector(".task-title-area h3");
        const editForm = document.createElement("form");
        editForm.className = "inline-edit-form";

        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.className = "edit-task-input";
        titleInput.value = task.title;
        titleInput.required = true;
        titleInput.setAttribute("aria-label", "Task title");

        const dueDateInput = document.createElement("input");
        dueDateInput.type = "date";
        dueDateInput.className = "edit-due-date-input";
        dueDateInput.value = task.dueDate || "";
        dueDateInput.setAttribute("aria-label", "Task due date");

        const categorySelect = categoryInput.cloneNode(true);
        categorySelect.removeAttribute("id");
        categorySelect.className = "edit-category-select";
        categorySelect.value = task.category;
        categorySelect.setAttribute("aria-label", "Task category");

        const prioritySelect = priorityInput.cloneNode(true);
        prioritySelect.removeAttribute("id");
        prioritySelect.className = "edit-priority-select";
        prioritySelect.value = task.priority;
        prioritySelect.setAttribute("aria-label", "Task priority");

        const editFields = document.createElement("div");
        editFields.className = "inline-edit-fields";
        editFields.append(
            titleInput,
            dueDateInput,
            categorySelect,
            prioritySelect
        );

        const saveButton = document.createElement("button");
        saveButton.type = "submit";
        saveButton.className = "inline-save-btn";
        saveButton.setAttribute("aria-label", "Save task");
        saveButton.innerHTML = '<i class="fa-solid fa-check"></i>';

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "inline-cancel-btn";
        cancelButton.setAttribute("aria-label", "Cancel editing");
        cancelButton.innerHTML = '<i class="fa-solid fa-xmark"></i>';

        editForm.append(editFields, saveButton, cancelButton);
        title.replaceWith(editForm);
        card.classList.add("is-editing");
        titleInput.focus();
        titleInput.select();

        titleInput.addEventListener("input", function () {
            titleInput.setCustomValidity("");
        });

        editForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const updatedTitle = titleInput.value.trim();

            if (updatedTitle === "") {
                titleInput.setCustomValidity("Task title cannot be empty.");
                titleInput.reportValidity();
                return;
            }

            task.title = updatedTitle;
            task.dueDate = dueDateInput.value;
            task.category = categorySelect.value;
            task.priority = prioritySelect.value;
            saveTasks();
            renderTasks();
        });

        cancelButton.addEventListener("click", renderTasks);

    }


    // ======================================
    // 11. DELETE TASK
    // ======================================

    function deleteTask(id) {

        const task = tasksArray.find(function (item) {
            return item.id === id;
        });

        if (!task) return;

        pendingDeleteId = id;
        clearAllPending = false;
        deleteDialogTitle.textContent = "Delete this task?";
        deleteDialogMessage.textContent =
            'Are you sure you want to delete "' + task.title +
            '"? This action cannot be undone.';
        confirmDeleteButton.textContent = "Delete task";
        deleteDialog.showModal();

    }

    cancelDeleteButton.addEventListener("click", function () {
        deleteDialog.close();
    });

    deleteDialog.addEventListener("close", function () {
        pendingDeleteId = null;
        clearAllPending = false;
    });

    confirmDeleteButton.addEventListener("click", function () {
        if (clearAllPending) {
            tasksArray = [];
        } else {
            if (pendingDeleteId === null) return;

            const idToDelete = pendingDeleteId;
            tasksArray = tasksArray.filter(function (task) {
                return task.id !== idToDelete;
            });
        }

        saveTasks();
        deleteDialog.close();
        renderTasks();
    });


    // ======================================
    // 12. UPDATE TASK STATISTICS
    // ======================================

    function updateStatistics() {

        const total = tasksArray.length;

        const completed = tasksArray.filter(function (task) {
            return task.completed;
        }).length;

        const remaining = total - completed;

        totalCount.textContent = total;

        completedCount.textContent = completed;

        remainingCount.textContent = remaining;

    }


    // ======================================
    // 13. FILTER TASKS BY CATEGORY
    // ======================================

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {
            setCurrentFilter(button.dataset.filter);

        });

    });

    statisticButtons.forEach(function (button) {

        button.addEventListener("click", function () {
            setCurrentFilter(button.dataset.taskFilter);
        });

    });

    function setCurrentFilter(filter) {

        currentFilter = filter;

        filterButtons.forEach(function (button) {
            button.classList.toggle(
                "active",
                button.dataset.filter === currentFilter
            );
        });

        statisticButtons.forEach(function (button) {
            const isActive = button.dataset.taskFilter === currentFilter;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        renderTasks();

    }


    // ======================================
    // 14. SIDEBAR FILTER SUPPORT
    // ======================================

    document.addEventListener("task-filter", function (event) {

        setCurrentFilter(event.detail.filter);

    });


    // ======================================
    // 15. HELPER FUNCTIONS
    // ======================================

    function getTodayDate() {

        const today = new Date();

        const year = today.getFullYear();

        const month = String(today.getMonth() + 1).padStart(2, "0");

        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function formatDate(dateString) {

        const date = new Date(dateString + "T00:00:00");

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });

    }


    function capitalize(value) {

        return value.charAt(0).toUpperCase() + value.slice(1);

    }


    // ======================================
    // 16. INITIALIZE APPLICATION
    // ======================================

    renderTasks();

});
