const API_URL = "http://127.0.0.1:8000";


// ========================================
// CHECK LOGIN
// ========================================

const token = localStorage.getItem("access_token");

if (!token) {
    window.location.href = "login.html";
}


// ========================================
// GET AUTHORIZATION HEADER
// ========================================

function getHeaders() {

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

}


// ========================================
// LOAD TASKS
// ========================================

async function loadTasks() {

    try {

        const response = await fetch(
            `${API_URL}/tasks`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );


        if (response.status === 401) {

            logout();

            return;
        }


        const tasks = await response.json();


        if (!response.ok) {

            console.error(tasks);

            return;
        }


        displayTasks(tasks);

    } catch (error) {

        console.error(
            "Error loading tasks:",
            error
        );

    }

}


// ========================================
// DISPLAY TASKS
// ========================================

function displayTasks(tasks) {

    const tasksContainer =
        document.querySelector(".tasks");

    tasksContainer.innerHTML = "";


    tasks.forEach(task => {

        const taskElement =
            document.createElement("div");

        taskElement.classList.add("task");


        if (task.completed) {

            taskElement.classList.add("completed");

        }


        taskElement.innerHTML = `

            <div class="task-left">

                <input
                    type="checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="completeTask(${task.id})"
                >

                <span>${task.title}</span>

            </div>


            <button
                class="delete-btn"
                onclick="deleteTask(${task.id})"
            >
                Delete
            </button>

        `;


        tasksContainer.appendChild(
            taskElement
        );

    });

}


// ========================================
// ADD TASK
// ========================================

const addButton =
    document.getElementById("addBtn");

const taskInput =
    document.getElementById("taskInput");


if (addButton) {

    addButton.addEventListener(
        "click",
        addTask
    );

}


async function addTask() {

    const title =
        taskInput.value.trim();


    if (!title) {

        alert("Please enter a task.");

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/tasks`,
            {
                method: "POST",

                headers: getHeaders(),

                body: JSON.stringify({
                    title: title
                })
            }
        );


        if (response.status === 401) {

            logout();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            console.error(data);

            alert(
                data.detail ||
                "Could not add task."
            );

            return;
        }


        taskInput.value = "";


        loadTasks();

    } catch (error) {

        console.error(
            "Error adding task:",
            error
        );

    }

}


// ========================================
// DELETE TASK
// ========================================

async function deleteTask(taskId) {

    try {

        const response = await fetch(

            `${API_URL}/tasks/${taskId}`,

            {
                method: "DELETE",

                headers: getHeaders()
            }

        );


        if (response.status === 401) {

            logout();

            return;
        }


        if (!response.ok) {

            const data =
                await response.json();

            alert(
                data.detail ||
                "Could not delete task."
            );

            return;
        }


        loadTasks();

    } catch (error) {

        console.error(
            "Error deleting task:",
            error
        );

    }

}


// ========================================
// COMPLETE TASK
// ========================================

async function completeTask(taskId) {

    try {

        const response = await fetch(

            `${API_URL}/tasks/${taskId}/complete`,

            {
                method: "PUT",

                headers: getHeaders()
            }

        );


        if (response.status === 401) {

            logout();

            return;
        }


        if (!response.ok) {

            const data =
                await response.json();

            alert(
                data.detail ||
                "Could not update task."
            );

            return;
        }


        loadTasks();

    } catch (error) {

        console.error(
            "Error completing task:",
            error
        );

    }

}


// ========================================
// LOGOUT
// ========================================

function logout() {

    localStorage.removeItem(
        "access_token"
    );

    window.location.href =
        "login.html";

}

const logoutButton =
    document.getElementById("logoutBtn");

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        logout
    );

}
// ========================================
// LOAD TASKS WHEN PAGE OPENS
// ========================================

loadTasks();