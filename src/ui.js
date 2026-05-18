import { createProjectManager, loadProjects, saveProjects } from "./app.js"
import "./styles.css"
import { format, isPast, isToday, isThisWeek, isThisMonth } from 'date-fns'

const container = document.getElementById("container");
const projectContainer = document.createElement("div");
projectContainer.id = "projectContainer";

const projectManager = createProjectManager();
const projects = projectManager.getProjects();

loadProjects(projectManager);

const createDefaultSampleProjects = () => {
  const inbox = projectManager.addProject('Inbox');
  inbox.addTodo('Task 1');

  saveProjects(projects);
};

if (projects.length === 0) {
  createDefaultSampleProjects();
}

const displayUI = () => {
    const addNewProjectButton = document.createElement('button');
    addNewProjectButton.dataset.action = 'addProject';
    addNewProjectButton.id = "addProjectButton"
    addNewProjectButton.setAttribute("title", "Add new project")


    container.appendChild(addNewProjectButton);
    container.appendChild(projectContainer);

}

const displayProjects = () => {    
    projectContainer.innerHTML = '';
    const projects = projectManager.getProjects();
    projects.forEach((project) => {
        //create project column for each project
        const projectDiv = document.createElement('div');
        projectDiv.classList.add('project');
        const projectHeader = document.createElement('h1');
        projectHeader.classList.add('projectHeader');
        projectHeader.innerHTML = `${project.name}<button class="removeProjectBtn" data-action="removeProject" data-project="${project.name}"></button>`;

        projectDiv.appendChild(projectHeader);
        
        // Create add task button for each project
        const addNewTaskButton = document.createElement('button');
        addNewTaskButton.classList.add('newTaskBtn');
        addNewTaskButton.dataset.action = 'addTask';
        addNewTaskButton.dataset.project = project.name;
        addNewTaskButton.id = "newTaskButton";
        addNewTaskButton.setAttribute("title", "Add new task")
        projectDiv.appendChild(addNewTaskButton);

        //create cards for each pending task
        const pendingTasks = project.getPending();
        pendingTasks.forEach((task) => {
            const pendingCard = createCard(task, false);
            projectDiv.appendChild(pendingCard);
        })

        const completedTasks = project.getCompleted();
        completedTasks.forEach((task) => {
            projectDiv.appendChild(createCard(task, true));
        })
        projectContainer.appendChild(projectDiv);
    });


}

const createCard = (task, isCompleted) => {
    const cardDiv = document.createElement('div');
    const cardClass = isCompleted ? 'completedCard' : 'pendingCard';
    cardDiv.classList.add('card', 'compactCard', cardClass);
    cardDiv.id = task.id;
    cardDiv.dataset.project = task.project;
    const cardHeader = document.createElement('div');
    cardHeader.classList.add('cardHeader');
    cardHeader.dataset.action = "expandCard";
    const cardTaskName = document.createElement('h5');
    cardTaskName.textContent = task.title;
    const dueDate = document.createElement('p');
    dueDate.textContent = task.dueDate ? format(task.dueDate, "MM/dd/yyyy") : '';
    if (task.dueDate && !isCompleted) {
        if (isPast(task.dueDate) && !isToday(task.dueDate)) {
            cardDiv.classList.add('pastDueTask');
        }
        else if (isToday(task.dueDate)) {
            cardDiv.classList.add('dueTodayTask');
        }
        else if (isThisWeek(task.dueDate, { weekStartsOn: 1 })) {
            cardDiv.classList.add('dueThisWeekTask');
        }
        else if (isThisMonth(task.dueDate)) {
            cardDiv.classList.add('dueThisMonthTask');
        }
    }
    cardHeader.appendChild(cardTaskName);
    cardHeader.appendChild(dueDate);
    cardDiv.appendChild(cardHeader);

    // Add expanded details, hidden by default
    const expandedDetails = document.createElement('div');
    expandedDetails.classList.add('expandedDetails');
    const description = document.createElement('p');
    description.textContent = task.description;
    expandedDetails.appendChild(description);
    const subtaskList = document.createElement('ul');
    if (task.subtasks && task.subtasks.length > 0) {
        for (let subtask of task.subtasks) {
            const subtaskItem = document.createElement('li');
            subtaskItem.innerHTML=`<button data-action="toggleSubTask" data-task-id="${task.id}" data-subtask-id="${subtask.id}"></button>${subtask.title}<button class="hover-removeSubtask" data-action="removeSubtask" data-task-id="${task.id}" data-subtask-id="${subtask.id}"></button>`
            subtaskList.appendChild(subtaskItem);
            if (subtask.completion) {
                subtaskItem.classList.add('completedSubtask');
            }
            else {
                subtaskItem.classList.add('pendingSubtask');
            }
        }
    }
    const addSubtaskBtn = document.createElement('li');
    addSubtaskBtn.innerHTML=`<button data-action="addSubtask" data-task-id="${task.id}"></button>Add subtask`;
    addSubtaskBtn.classList.add('addSubtaskBtn');
    subtaskList.appendChild(addSubtaskBtn);

    const cardControls = document.createElement('div');
    cardControls.classList.add('cardControls');
    const toggleCompletionButton = document.createElement('button');
    toggleCompletionButton.dataset.action = 'toggleCompletion';
    toggleCompletionButton.classList.add('toggleCompletion'); 
    const editTaskButton = document.createElement('button');
    editTaskButton.dataset.action = 'editTask';
    editTaskButton.classList.add('editButton'); 
    const deleteTaskButton = document.createElement('button');
    deleteTaskButton.dataset.action = 'deleteTask';
    deleteTaskButton.classList.add('deleteTask');

    cardControls.appendChild(toggleCompletionButton);
    cardControls.appendChild(editTaskButton);
    cardControls.appendChild(deleteTaskButton);

    expandedDetails.appendChild(subtaskList);
    expandedDetails.appendChild(cardControls);
    cardDiv.appendChild(expandedDetails);

    return cardDiv;
}



const expandCard = (id) => {
    const selectedCard = document.getElementById(id);
    selectedCard.classList.toggle('expandedCard');
    selectedCard.classList.toggle('compactCard');
}

function createNewTaskModal() {
    const modal = document.createElement('dialog');
    modal.id = "addTaskModal";
    const options = () => {
        const select = document.createElement("select");
        select.setAttribute("name", "project");
        select.id = "projectSelect";

        projects.forEach(p => {
        const option = document.createElement('option')
        option.setAttribute("name", p.name);
        option.textContent = p.name;
        select.appendChild(option);
        })
        return select.outerHTML;
    }
    modal.innerHTML = `
    <form method="dialog" id="addTaskForm">
        <input name="title" type="text" placeholder="Title" required>
        ${options()}
        <input name="dueDate" type ="date">
        <button data-action="submitTask" type="submit" required>Add task</button>
        <button type="button" onclick="this.closest('dialog').close()">Cancel</button>
    </form>
    `
    return modal;
}

function createAddSubTaskModal(task) {
    const modal = document.createElement('dialog');
    modal.id = 'addSubtaskModal';
    modal.innerHTML = `
    <form method="dialog" id="addSubtaskForm" data-task="${task.id}" data-project="${task.project}">
        <input name="title" type="text" required>
        <button data-action="submitSubtask" type="submit" required>Add subtask</button>
        <button type="button" onclick="this.closest('dialog').close()">Cancel</button>
    </form>`   
    return modal;
}
function createUpdateTaskModal(task) {
    const modal = document.createElement('dialog');
    modal.id = 'updateTaskModal';
    const options = () => {
        const select = document.createElement("select");
        select.setAttribute("name", "project");
        select.id = "projectSelect";

        projects.forEach(p => {
        const option = document.createElement('option')
        option.setAttribute("name", p.name);
        option.textContent = p.name;
        select.appendChild(option);
        })
        return select.outerHTML;
    }
    modal.innerHTML = `
    <form method="dialog" id="updateTaskForm" data-task="${task.id}" data-project="${task.project}">
        <input name="title" type="text" value="${task.title}" required>
        ${options()}
        <input name="dueDate" type ="date" value="${task.dueDate ? format(task.dueDate, 'yyyy-MM-dd') : ''}">
        <input name="description" type="text" value="${task.description}">
        <button data-action="updateTask" type="submit" required>Update task</button>
        <button type="button" onclick="this.closest('dialog').close()">Cancel</button>
    </form>`
    return modal;
}

function createNewProjectModal() {
    const modal = document.createElement('dialog');

    modal.innerHTML = `
    <form method="dialog">
        <input name="name" type="text" placeholder="Name" required>
        <button data-action="submitProject" type="submit" required>Add project</button>
        <button type="button" onclick="this.closest('dialog').close()">Cancel</button>
    </form>
    `
    return modal;
}


// let taskModal = createNewTaskModal();
const projectModal = createNewProjectModal();
// container.appendChild(taskModal);
container.appendChild(projectModal);

document.addEventListener('click', (event) => {
    const action = event.target.dataset.action;
    const parentCard = event.target.closest('.card');
    switch (action) {
        case 'addTask':
            const addTaskModal = createNewTaskModal();
            container.appendChild(addTaskModal);
            document.getElementById("projectSelect").value = event.target.dataset.project;
            addTaskModal.showModal();
            break;
        case 'submitTask':
            const taskForm = document.getElementById('addTaskForm');
            const taskData = new FormData(taskForm);
            const title = taskData.get('title'); 
            const project = taskData.get('project');
            const dueDate = taskData.get('dueDate');

            const selectedProject = projects.find(p => p.name === project);
            selectedProject.addTodo(title, false, dueDate ? new Date(dueDate + 'T00:00:00') : null, '', []);

            container.removeChild(document.getElementById('addTaskModal'));
            projectContainer.innerHTML = '';
            saveProjects(projects);
            displayProjects();
            break;
        case 'addProject':
            projectModal.showModal();
            break;
        case 'submitProject':
            const projectFormData = new FormData(projectModal.querySelector('form'));
            const name = projectFormData.get('name');
            projectManager.addProject(name);
            projectContainer.innerHTML = '';
            saveProjects(projects);
            displayProjects();
            break;
        case 'expandCard':
            const selectedCard = event.target.parentElement.id;
            expandCard(selectedCard);
            break;
        case 'toggleCompletion':
            console.log(parentCard.dataset.project);
            console.log(parentCard.id);
            projects.find(p => p.name === parentCard.dataset.project).todos.find(task => task.id === parentCard.id ).toggleCompletion();
            saveProjects(projects);
            displayProjects();
            break;
        case 'editTask':
            const task = projects.find(p => p.name === parentCard.dataset.project).todos.find(task => task.id === parentCard.id);
            const updateTaskModal = createUpdateTaskModal(task);
            container.appendChild(updateTaskModal);
            updateTaskModal.show();
            break;
        case 'deleteTask':
            projects.find(p => p.name === parentCard.dataset.project).removeTodo(parentCard.id);
            saveProjects(projects);
            displayProjects();
            break;
        case 'updateTask':
            const formElement = event.target.parentElement;
            const prevProject = projects.find(p => p.name === formElement.dataset.project);
            const selectedTask = prevProject.todos.find(task => task.id === formElement.dataset.task);
            const updatedTaskData = new FormData(document.getElementById('updateTaskForm'));

            const newProjectName = updatedTaskData.get('project');

            if(newProjectName != prevProject) {
                const newProject = projects.find(p => p.name === newProjectName);
                prevProject.removeTodo(selectedTask.id);
                newProject.todos.push(selectedTask);
            }
            selectedTask.updateTitle(updatedTaskData.get('title'));
            selectedTask.updateProject(updatedTaskData.get('project'));
            selectedTask.updateDescription(updatedTaskData.get('description'));
            selectedTask.updateDueDate(new Date (updatedTaskData.get('dueDate') + 'T00:00:00'));
            container.removeChild(document.getElementById('updateTaskModal'));
            saveProjects(projects);
            displayProjects();
            break;
        case 'toggleSubTask':
            const taskId = event.target.dataset.taskId;
            const subtaskId = event.target.dataset.subtaskId;
            const containingTask = projects.find(p=> p.name === parentCard.dataset.project).todos.find(task => task.id === taskId);
            containingTask.toggleSubtask(subtaskId);
            event.target.parentElement.classList.toggle('completedSubtask');
            event.target.parentElement.classList.toggle('pendingSubtask');
            saveProjects(projects);
            break;
        case 'addSubtask':
            const taskElement = projects.find(p => p.name === parentCard.dataset.project).todos.find(task => task.id === event.target.dataset.taskId);
            const addSubtaskModal = createAddSubTaskModal(taskElement);
            container.appendChild(addSubtaskModal);
            addSubtaskModal.show();
            break;
        case 'removeSubtask':
            const taskTarget = projects.find(p=> p.name === parentCard.dataset.project).todos.find(task => task.id === event.target.dataset.taskId);
            const subtaskTarget = taskTarget.subtasks.find(s => s.id === event.target.dataset.subtaskId).id;
            taskTarget.removeSubtask(subtaskTarget);
            saveProjects(projects);
            displayProjects();
            expandCard(taskTarget.id);
            break;
        case 'submitSubtask':
            const subtaskForm = document.getElementById('addSubtaskForm');
            const subtaskData = new FormData(subtaskForm);
            console.log(subtaskForm);
            const containingTodo = projects.find(p => p.name === subtaskForm.dataset.project).todos.find(task => task.id === subtaskForm.dataset.task);
            console.log(containingTodo);
            containingTodo.addSubtask(subtaskData.get("title"));
            container.removeChild(document.getElementById('addSubtaskModal'));
            saveProjects(projects);
            displayProjects();
            const taskCard = document.getElementById(subtaskForm.dataset.task);
            expandCard(taskCard.id);
            break;
        case 'removeProject':
            const userConfirm = confirm(`Delete ${event.target.dataset.project} project?`);
            if(userConfirm) {
                projectManager.removeProject(event.target.dataset.project);
                saveProjects(projects);
                displayProjects();
            }
            break;
}});

displayUI();

displayProjects();
