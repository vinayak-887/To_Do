const { application } = require("express")

const To_Do_form = document.getElementById("To_Do_form")
const To_Do_list = document.getElementById("To_Do_list")
let tasks = JSON.parse(localStorage.getItem("tasks")) || []
render()

To_Do_form.addEventListener("submit", (event) => {
    event.preventDefault()

    const Task = document.getElementById("Task")
    const Task_text = Task.value.trim()
    if(!Task_text) return

    addTask(Task_text)
    Task.value = ""
})

function saveTasks(){
    localStorage.setItem("tasks", JSON.stringify(tasks))
}

function render() {
    To_Do_list.innerHTML = ""
    for(let i = 0; i < tasks.length; i++){
        const task = tasks[i]
        const li = document.createElement("li")
        const label = document.createElement("label")
        const checkbox = document.createElement("input")

        checkbox.type = "checkbox"

        const span = document.createElement("span")
        span.textContent = task.text
        checkbox.checked = task.done

        span.classList.toggle("done", checkbox.checked)
        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked
            saveTasks()
            render()
        })

        const deleteBtn = document.createElement("button")
        deleteBtn.textContent = "Delete"
        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter((t) => t.id !== task.id)
            saveTasks()
            render()
        })

        label.append(checkbox, " ", span)
        li.append(label, deleteBtn)
        To_Do_list.append(li)
    }
}

function addTask(Task_text){
    tasks.push({
        id: Date.now(),
        text: Task_text,
        done: false
    })
    saveTasks()
    render()
}