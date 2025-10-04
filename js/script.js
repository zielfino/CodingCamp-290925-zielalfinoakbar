document.addEventListener('DOMContentLoaded', () => {
    
    // DOM
    const taskInput = document.getElementById('taskInput');
    const dueDateInput = document.getElementById('dueDateInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const noTasksMessage = document.getElementById('noTasksMessage');
    const filterStatusSelect = document.getElementById('filterStatus');
    const deleteAllBtn = document.getElementById('deleteAllBtn');
    const sortByNameBtn = document.getElementById('sortByName');
    const sortByDateBtn = document.getElementById('sortByDate');

    
    // SORT & FILTER STATE
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentSort = { key: 'date', order: 'asc' }; // default sort


    // FUNCTIONS

            // Date Default
            const setDefaultDate = () => {
                if (!dueDateInput) return;
                const today = new Date();
                dueDateInput.value = today.toISOString().split('T')[0];
            };

            // Local Storage
            const saveTasks = () => {
                localStorage.setItem('tasks', JSON.stringify(tasks));
            };

            // Format Date
            const formatDate = (dateString) => {
                if (!dateString || dateString === 'No Date') return 'No Date';
                const date = new Date(dateString);
                const userTimezoneOffset = date.getTimezoneOffset() * 60000;
                const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
                
                return adjustedDate.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                });
            };
            
            // Status Badge
            const getStatusBadge = (status) => {
                const statusStyles = {
                    'not-started': 'bg-gray-500',
                    'in-progress': 'bg-yellow-500',
                    'done': 'bg-green-500'
                };
                return statusStyles[status] || 'bg-gray-500';
            };

            // Render Tasks
            const renderTasks = () => {
                taskList.innerHTML = '';

                // Filter tasks
                const filterValue = filterStatusSelect.value;
                let processedTasks = tasks.filter(task => filterValue === 'all' || task.status === filterValue);

                // Sort tasks
                processedTasks.sort((a, b) => {
                    let valA, valB;
                    if (currentSort.key === 'name') {
                        valA = a.text.toLowerCase();
                        valB = b.text.toLowerCase();
                    } else { // sort by date
                        valA = new Date(a.dueDate);
                        valB = new Date(b.dueDate);
                    }

                    if (valA < valB) return currentSort.order === 'asc' ? -1 : 1;
                    if (valA > valB) return currentSort.order === 'asc' ? 1 : -1;
                    return 0;
                });

                // Toggle visibility
                noTasksMessage.classList.toggle('hidden', processedTasks.length > 0);
                taskList.classList.toggle('hidden', processedTasks.length === 0);

                // Render each task
                processedTasks.forEach((task, index) => {
                    const row = document.createElement('tr');
                    const originalIndex = tasks.findIndex(t => t.id === task.id);
                    row.className = `border-b-2 border-zinc-300 dark:border-zinc-800 ${task.status === 'done' ? 'opacity-50' : ''}`;
                    
                    row.innerHTML = `
                        <td class="py-3 px-4 text-center">${task.text}</td>
                        <td class="py-3 px-4 text-center">${formatDate(task.dueDate)}</td>
                        <td class="py-3 px-4 text-center text-zinc-900 font-normal dark:text-white">
                            <select class="status-select bg-transparent" data-index="${originalIndex}">
                                <option class="bg-white text-zinc-900" value="not-started" ${task.status === 'not-started' ? 'selected' : ''}>Not Started</option>
                                <option class="bg-white text-zinc-900" value="in-progress" ${task.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                                <option class="bg-white text-zinc-900" value="done" ${task.status === 'done' ? 'selected' : ''}>Done</option>
                            </select>
                        </td>
                        <td class="py-3 px-4 text-center flex justify-center items-center">
                            <button class="delete-task-btn bg-red-400 text-white rounded-md w-8 aspect-square flex justify-center items-center" data-index="${originalIndex}">
                                <iconify-icon icon="material-symbols-light:delete-forever" class="text-2xl pointer-events-none"></iconify-icon>
                            </button>
                        </td>
                    `;
                    
                    // Update status badge style
                    const selectElement = row.querySelector('.status-select');
                    selectElement.className = `status-select p-1 rounded-full appearance-none focus:outline-none text-center text-sm px-4 font-semibold ${getStatusBadge(task.status)}`;
                    taskList.appendChild(row);
                });
            };





    // EVENT LISTENERS

            // Add Task
            addTaskBtn.addEventListener('click', () => {
                const taskText = taskInput.value.trim();
                if (!taskText) return;

                tasks.push({
                    id: Date.now(),
                    text: taskText,
                    dueDate: dueDateInput.value || 'No Date',
                    status: 'not-started'
                });
                
                taskInput.value = '';
                setDefaultDate();
                saveTasks();
                renderTasks();
            });

            // Update Status & Delete Task
            taskList.addEventListener('change', (e) => {
                if (e.target.classList.contains('status-select')) {
                    const index = e.target.dataset.index;
                    tasks[index].status = e.target.value;
                    saveTasks();
                    renderTasks();
                }
            });
            
            // Delete Task
            taskList.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-task-btn')) {
                    const index = e.target.dataset.index;
                    tasks.splice(index, 1);
                    saveTasks();
                    renderTasks();
                }
            });

            // Select Filter
            filterStatusSelect.addEventListener('change', () => {
                renderTasks();
            });
            
            // Sort by Name
            sortByNameBtn.addEventListener('click', () => {
                currentSort.order = (currentSort.key === 'name' && currentSort.order === 'asc') ? 'desc' : 'asc';
                currentSort.key = 'name';
                renderTasks();
            });
            
            // Sort by Date
            sortByDateBtn.addEventListener('click', () => {
                currentSort.order = (currentSort.key === 'date' && currentSort.order === 'asc') ? 'desc' : 'asc';
                currentSort.key = 'date';
                renderTasks();
            });

            // Delete All Tasks
            deleteAllBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete all tasks?')) {
                    tasks = [];
                    saveTasks();
                    renderTasks();
                }
            });


    // INITIALIZE
    setDefaultDate();
    renderTasks();

});







// Theme Toggle
document.addEventListener('DOMContentLoaded', () => {
    // DOM
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const savedTheme = localStorage.getItem('theme');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Icons
    const sunIcon = `<iconify-icon icon="line-md:moon-filled-alt-to-sunny-filled-loop-transition" class="text-2xl"></iconify-icon>`;
    const moonIcon = `<iconify-icon icon="line-md:sunny-filled-loop-to-moon-filled-alt-loop-transition" class="text-2xl"></iconify-icon>`;

    // Update Icon Function
    const updateIcon = () => {
        if (htmlElement.classList.contains('dark')) {
            themeToggleBtn.innerHTML = moonIcon;
        } else {
            themeToggleBtn.innerHTML = sunIcon;
        }
    };

    // Save and Apply Theme
    if (savedTheme === 'dark') {
        htmlElement.classList.add('dark');
    }  else if (!savedTheme && prefersDarkScheme) {
        htmlElement.classList.add('dark');
    }
    
    // Set initial icon
    updateIcon(); 

    // Toggle Theme Button 
    themeToggleBtn.addEventListener('click', () => {
        htmlElement.classList.toggle('dark');

        // Save theme preference
        if (htmlElement.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
        
        // Update icon
        updateIcon();
    });
});