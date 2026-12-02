//local storage
const tasksArray = localStorage.getItem("tasks") ? JSON.parse(localStorage.getItem("tasks")) : [];
console.log(tasksArray);
document.querySelector("#add").addEventListener("click", () =>{
    const task = document.getElementById("tasks");
    createTask(task);
})


function createTask(task){
    tasksArray.push(task.value)
    localStorage.setItem("tasks" , JSON.stringify(tasksArray))
    location.reload()
}

//date function
function displayDate(){
    let date = new Date();
    date = date.toString().split(" ");
    document.querySelector("#date").innerHTML = date[1] + " "+ date[2] + " " + date[3];
}

window.onload = function(){
    displayDate()
}