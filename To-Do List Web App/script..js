//local storage funciton
const tasksArray = localStorage.getItem("tasks") ? JSON.parse(localStorage.getItem("tasks")) : [];
console.log(tasksArray);
document.querySelector("#add").addEventListener("click", () =>{
    const task = document.getElementById("tasks");
    createTask(task);
})

function displayTasks(){
    let tasks = "";
    for(let i = 0; i < tasksArray.length; i++){
        tasks += ` `
    }
    document.querySelector("#task-container").innerHTML = tasks;
    activateDeleteListeners()
    activateEditListeners()
    activateSaveListeners()
    activateCancelListeners()
}


function createTask(task){
    tasksArray.push(task.value)
    localStorage.setItem("tasks" , JSON.stringify(tasksArray))
    location.reload()
}

//due date calander

function setDueDate(){
    const dueDate = document.getElementById("duedate").value;
    document.getElementById("duedate").hidden = false;
    localStorage.setItem("dueDate", dueDate);
}

//date function
function displayDate(){
    let date = new Date();
    date = date.toString().split(" ");
    document.querySelector("#date").innerHTML = date[1] + " "+ date[2] + " " + date[3];
}

window.onload = function(){
    displayDate()
    displayTasks()
}