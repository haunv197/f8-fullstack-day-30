// Deploy frontend lên Github Pages
// Sử dụng JSON Server làm fake API backend
// Test API bằng Postman và export collection
// Sử dụng thư viện Axios để gọi API thay vì fetch


// Khởi tạo DOM Element
const todoInput = document.querySelector("#todo-input");
const todoForm = document.querySelector("#todo-form");
const taskListElement = document.querySelector("#task-list");

const todosLoading = document.querySelector("#todos-loading");
const userErrorElement = document.querySelector("#user-error");
const userErrorText = document.querySelector("#user-error-text");

const url = "http://localhost:3000/todos";

// get Todos từ server
async function getTodos() {
    userErrorElement.classList.remove("show");
    todosLoading.classList.add("show");
    try {
        const response = await axios.get(url);
        return {
            success: true,
            message: null,
            status: response.status,
            data: response.data
        }

    } catch (error) {
        userErrorElement.classList.add("show");
        userErrorText.textContent = error.message;
        return {
            success: false,
            message: error.message,
            status: error.status,
            data: null
        }
    }
}

// delete
async function deleteTodo(id) {
    if (!id) {
        return;
    }

    try {
        return await axios.delete(`${url}/${id}`);
    } catch (error) {
        userErrorElement.classList.add("show");
        userErrorText.textContent = error.message;
        return {
            success: false,
            message: error.message,
            status: error.status,
            data: null
        }
    }
}

// Update
async function updateTodo(id, data) {
    try {
        const response = await axios.patch(`${url}/${id}`, data)
        return {
            success: true,
            message: null,
            status: response.status,
            data: response.data
        }
    } catch (error) {
        userErrorElement.classList.add("show");
        userErrorText.textContent = error.message;
        return {
            success: false,
            message: error.message,
            status: error.status,
            data: null
        }
    }
}

// render data todos lấy từ server về đổ lên UI
// Get (Read Data)
async function renderTodos() {
    const todos = await getTodos();
    todosLoading.classList.remove("show");
    if (!todos.success) {
        return;
    }

    const todosData = todos.data;
    taskListElement.innerHTML = todosData.map((todo) =>
        `<li class="task-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <span class="task-title">${todo.title}</span> <!-- Escape tiêu đề công việc -->
        <div class="task-action">
            <button class="task-btn edit" data-id="${todo.id}">Edit</button> <!-- Nút sửa -->
            <button class="task-btn done" data-id="${todo.id}" data-va="${todo.completed}">Mark as done</button> <!-- Nút hoàn thành -->
            <button class="task-btn delete" data-id="${todo.id}">Delete</button> <!-- Nút xóa -->
        </div>
    </li>`
    ).join("");


    // Delete and Update
    const taskItemElement = document.querySelectorAll(".task-item");
    taskItemElement.forEach((item) => {
        item.addEventListener("click", async function (e) {
            // Delete
            const btnDelete = e.target.closest(".delete");
            const btnEdit = e.target.closest(".edit");
            const btnDone = e.target.closest(".done");

            // call api -> show loading
            userErrorElement.classList.remove("show");
            todosLoading.classList.add("show");
            const taskTitle = this.querySelector(".task-title").textContent;

            if (btnDelete) {
                const response = confirm(`Bạn có chắc chắn muốn xóa: "${taskTitle}" không`);
                if (response) {
                    const id = btnDelete.getAttribute("data-id");
                    const result = await deleteTodo(id);
                    if (result.success) {
                        renderTodos()
                    }
                }
            }

            // Update
            if (btnEdit) {
                const id = btnEdit.getAttribute("data-id");
                let taskTitleValue = prompt("Vui lòng nhập tên việc làm của bạn", taskTitle);

                if (taskTitleValue !== null) {
                    while (taskTitleValue.trim() === '') {
                        taskTitleValue = prompt("Vui lòng nhập tên việc làm của bạn");
                    }
                    const result = await updateTodo(id, {
                        title: taskTitleValue
                    })

                    if (result.success) {
                        renderTodos()
                    }
                }
            }

            if (btnDone) {
                const id = btnDone.getAttribute("data-id");
                const completedValue = btnDone.getAttribute("data-va");

                const result = await updateTodo(id, {
                    completed: !(completedValue === "true")
                })

                if (result.success) {
                    renderTodos()
                }
            }


            todosLoading.classList.remove("show");

            return;
        });
    });



}

renderTodos();

// POST (Create Data)
async function createTodo(todo) {
    userErrorElement.classList.remove("show");
    todosLoading.classList.add("show");
    try {
        const response = await axios.post(url, {
            title: todo,
            completed: false
        });

        todosLoading.classList.remove("show");
        return {
            success: true,
            message: null,
            status: response.status,
            data: response.data
        };
    } catch (error) {
        userErrorElement.classList.add("show");
        userErrorText.textContent = error.message;
        return {
            success: false,
            message: error.message,
            status: error.status,
            data: null
        }
    }
}

// handleXSS
function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

todoForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = todoInput.value;
    if (!value.trim()) {
        alert("Hãy nhập việc cần làm!")
        return;
    }
    const todo = escapeHTML(todoInput.value)
    const result = await createTodo(todo);
    if (!result.success) {
        return
    }
    renderTodos();
    return;
})


