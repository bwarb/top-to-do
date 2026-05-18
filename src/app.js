import { parse } from "date-fns";

class Project {
    constructor(name) {
        this.name = name;
        this.todos = [];
    }

    addTodo(title, completion = false, dueDate = null, description = null, subtasks = []) {
        const todo = new Todo(title, completion, this.name, dueDate, description, subtasks);
        this.todos.push(todo);
    }

    removeTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !=id);
    }

    getPending() {
        const pending = this.todos.filter(todo => todo.completion === false);
        return pending;
    }

    getCompleted() {
        const completed = this.todos.filter(todo => todo.completion === true);
        return completed;
    }

    updateName(name) {
        this.name = name;
    }
}

class Todo {
    constructor(title, completion = false, project, dueDate, description = '', subtasks = []) {
        this.title = title;
        this.completion = completion;
        this.project = project;
        this.dueDate = dueDate;
        this.description = description;
        this.subtasks = subtasks;
        this.id = `id-${Math.random().toString(36).slice(2,8)}`;
    }

    toggleCompletion() {
        this.completion = !this.completion;
    }
    
    updateDueDate(date) {
        this.dueDate = date;
    }
    
    updateTitle(title) {
        this.title = title;
    }
    
    updateProject(project) {
        this.project = project;
    }

    updateDescription(description) {
        this.description = description;
    }

    addSubtask(title) {
        this.subtasks.push({
            id: `sub-${Math.random().toString(36).slice(2,8)}`,
            title,
            completion: false,
        });
    }

    removeSubtask(subtaskId) {
        const index = this.subtasks.findIndex(subtask => subtask.id === subtaskId);
        if (index > -1) {
            this.subtasks.splice(index, 1);
        }
    }

    toggleSubtask(subtaskId) {
        console.log(subtaskId);
        const subtask = this.subtasks.find(subtask => subtask.id === subtaskId);
        subtask.completion = !subtask.completion;
    }

}

const createProjectManager = () => {
    //array to store all projects
    let projects = [];

    return {
        addProject: (name) => {
            const project = new Project(name);
            projects.push(project);
            return project;
        },
        getProjects: () => projects,
        removeProject: (name) => {
            const index = projects.findIndex(p => p.name === name);
            if (index > -1) {
                projects.splice(index, 1);
            }
        }
    };
};

const saveProjects = (projects) => {
    localStorage.setItem('projects', JSON.stringify(projects));
}

const loadProjects = (projectManager) => {
    const data = localStorage.getItem('projects');

    if (!data) return [];

    let parsed;
    try {
        parsed = JSON.parse(data);
    } catch (err) {
        console.error('Failed to parse saved projects:', err);
        return [];
    }

    parsed.forEach((project) => {
        const proj = projectManager.addProject(project.name);
        if (!project.todos || !Array.isArray(project.todos)) return;

        project.todos.forEach((todo) => {
            proj.addTodo(
                todo.title,
                todo.completion ?? false,
                todo.dueDate ? new Date(todo.dueDate) : null,
                todo.description || '',
                (todo.subtasks || []).map(st => ({ id: st.id, title: st.title, completion: st.completion ?? false }))
            );
        });
    });

    return projectManager.getProjects();
}

export { createProjectManager, saveProjects, loadProjects };