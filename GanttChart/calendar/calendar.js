// 日付を YYYY-MM-DD 形式にフォーマット
const formatDate = (date) =>{
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
}

const app = Vue.createApp({
    data() {
        return {
            start_month: moment(),
            end_month: moment().add(5, 'M'),
            block_size: 30,
            block_number: 0,
            calendars: [],
            inner_width: '',
            inner_height: '',
            task_width: '',
            task_height: '',
            today: moment(),
            dragging: false,
            pageX: '',
            element: '',
            left: '',
            task_id: '',
            width: '',
            leftResizing: false,
            rightResizing: false,
            task: '',
            category: '',
            task_show: false,
            category_show: false,
            update_mode: false,
            form: {
                category_id: '',
                id: '',
                name: '',
                start_date: '',
                end_date: '',
                incharge_user: '',
                percentage: ''
            },
            categoryform: {
              id: '',
              name:'',
              collapsed: false,
            },
            categories: [],
            tasks: [],
            position_id: 0,
            next_category_id: 1,
            next_task_id: 1
        }
    },
    methods: {
        getDays(year, month, block_number) {
            const dayOfWeek = ['日', '月', '火', '水', '木', '金', '土'];
            let days = [];
            let date = moment(`${year}-${month}-01`);
            let num = date.daysInMonth();
            for (let i = 0; i < num; i++) {
                days.push({
                    day: date.date(),
                    dayOfWeek: dayOfWeek[date.day()],
                    block_number
                });
                date.add(1, 'day');
                block_number++;
            }
            return days;
        },
  
        getCalendar() {
            let block_number = 0;
            let days;
            let start_month = moment(this.start_month)
            let end_month = moment(this.end_month)
            let between_month = end_month.diff(start_month, 'months')
            for (let i = 0; i <= between_month; i++) {
                days = this.getDays(start_month.year(), start_month.format('MM'), block_number);
                this.calendars.push({
                    date: start_month.format('YYYY年MM月'),
                    year: start_month.year(),
                    month: start_month.month(),
                    start_block_number: block_number,
                    calendar: days.length,
                    days: days
                })
                start_month.add(1, 'months')
                block_number = days[days.length - 1].block_number
                block_number++;
            }
            return block_number;
        },
  
        getWindowSize() {
            this.inner_width = window.innerWidth;
            this.inner_height = window.innerHeight;
            this.task_width = this.$refs.task.offsetWidth;
            this.task_height = this.$refs.task.offsetHeight;
        },
  
        scrollDistance() {
            let start_date = moment(this.start_month);
            let between_days = this.today.diff(start_date, 'days');
            return (between_days * this.block_size) - (this.calendarViewWidth / 2);
        },
  
        todayPosition() {
            this.$refs.calendar.scrollLeft = this.scrollDistance();
        },
  
        windowSizeCheck(event) {
            let height = this.lists.length - this.position_id;
            if (event.deltaY > 0 && height * 40 > this.calendarViewHeight) {
                this.position_id++;
            } else if (event.deltaY < 0 && this.position_id !== 0) {
                this.position_id--;
            }
        },
  
        mouseDownMove(task) {
            this.dragging = true;
            this.pageX = event.pageX;
            this.element = event.target;
            this.left = event.target.style.left;
            this.task_id = task.id
        },
  
        mouseMove() {
            if (this.dragging) {
                let diff = this.pageX - event.pageX;
                
                this.element.style.left = `${parseInt(this.left.replace('px', '')) - diff}px`;
            }
        },

        
        mouseDownResize(task, direction) {
            direction === 'left' ? this.leftResizing = true : this.rightResizing = true;
            this.pageX = event.pageX;
            this.width = event.target.parentElement.style.width;
            this.left = event.target.parentElement.style.left;
            this.element = event.target.parentElement;
            this.task_id = task.id
        },

        mouseResize() {
            if (this.leftResizing) {
                let diff = this.pageX - event.pageX
                if (parseInt(this.width.replace('px', '')) + diff > this.block_size) {
                    this.element.style.width = `${parseInt(this.width.replace('px', '')) + diff}px`
                    this.element.style.left = `${this.left.replace('px', '') - diff}px`;
                }
            }
  
            if (this.rightResizing) {
                let diff = this.pageX - event.pageX;
                if (parseInt(this.width.replace('px', '')) - diff > this.block_size) {
                    this.element.style.width = `${parseInt(this.width.replace('px', '')) - diff}px`
                }
            }
        },
  
        stopDrag(event) {
            if (this.dragging) {
                let diff = this.pageX - event.pageX;
                let days = Math.ceil(diff / this.block_size);
                if (days !== 0) {
                    let task = this.tasks.find(task => task.id === this.task_id);
                    let originalStartDate = moment(task.start_date);
                    let originalEndDate = moment(task.end_date);
                    let start_date = originalStartDate.subtract(days, 'days');
                    let end_date = originalEndDate.subtract(days, 'days');
                    task.start_date = start_date.format('YYYY-MM-DD');
                    task.end_date = end_date.format('YYYY-MM-DD');
                    console.log("元の開始日: " + originalStartDate.format('YYYY-MM-DD') + " 元の完了期限日: " + originalEndDate.format('YYYY-MM-DD'));
                    console.log("更新後の開始日: " + task.start_date + " 更新後の完了期限日: " + task.end_date);
                } else {
                    this.element.style.width = this.width;
                    this.element.style.left = `${this.left.replace('px', '')}px`;
                }
            }
            if (this.leftResizing) {
                let diff = this.pageX - event.pageX;
                let days = Math.ceil(diff / this.block_size);
                if (days !== 0) {
                    let task = this.tasks.find(task => task.id === this.task_id);
                    let originalStartDate = moment(task.start_date);
                    let start_date = originalStartDate.subtract(days, 'days');
                    let end_date = moment(task.end_date);
                    if (end_date.diff(start_date, 'days') <= 0) {
                        task.start_date = end_date.format('YYYY-MM-DD');
                    } else {
                        task.start_date = start_date.format('YYYY-MM-DD');
                    }
                    console.log("元の開始日: " + originalStartDate.format('YYYY-MM-DD') + " 元の完了期限日: " + end_date.format('YYYY-MM-DD'));
                    console.log("更新後の開始日: " + task.start_date + " 更新後の完了期限日: " + task.end_date);
                    this.updateTask(task);
                } else {
                    this.element.style.width = this.width;
                    this.element.style.left = `${this.left.replace('px', '')}px`;
                }
            }
            
            if (this.rightResizing) {
                let diff = event.pageX - this.pageX;
                let days = Math.round(diff / this.block_size);
            
                if (days !== 0) {
                    let task = this.tasks.find(task => task.id === this.task_id);
                    let originalEndDate = moment(task.end_date);
                    let start_date = moment(task.start_date);
                    
                    let end_date;
                    if (days > 0) {
                        end_date = originalEndDate.add(days, 'days');
                    } else {
                        end_date = originalEndDate.subtract(Math.abs(days), 'days');
                    }
            
                    if (end_date.diff(start_date, 'days') <= 0) {
                        task.end_date = start_date.format('YYYY-MM-DD');
                    } else {
                        task.end_date = end_date.format('YYYY-MM-DD');
                    }
            
                    console.log("元の開始日: " + start_date.format('YYYY-MM-DD') + " 元の完了期限日: " + originalEndDate.format('YYYY-MM-DD'));
                    console.log("更新後の開始日: " + task.start_date + " 更新後の完了期限日: " + task.end_date);
            
                    this.updateTask(task);
                } else {
                    this.element.style.width = this.width;
                    this.element.style.left = `${this.left.replace('px', '')}px`;
                }
            }
            
            this.dragging = false;
            this.leftResizing = false;
            this.rightResizing = false;
        },
    
        toggleCategory(category_id) {
            let category = this.categories.find(category => category.id === category_id)
            if (category) {
                category.collapsed = !category.collapsed;
                console.log(`Category ${category_id} collapsed: ${category.collapsed}`);
                console.log('Categories:', this.categories);
            } else {
                console.error(`Category with ID ${category_id} not found`);
            }
        },
  
        initForm() {
            this.form.category_id = '';
            this.form.id = '';
            this.form.name = '';
            this.form.start_date = '';
            this.form.end_date = '';
            this.form.incharge_user = '';
            this.form.percentage = '';
            this.update_mode = false;
        },
  
        saveTask() {
            console.log(this.form)
            if (this.form.name) {
                console.log("saveTask called");
                let task = {
                    id: this.form_id,
                    category_id: this.form.category_id,
                    name: this.form.name,
                    start_date: formatDate(this.form.start_date),
                    end_date: formatDate(this.form.end_date),
                    incharge_user: this.form.incharge_user,
                    percentage: this.form.percentage
                };

                if (this.update_mode) {
                    this.updateTask(task);
                } else {
                    this.addTask(task);
                }
                this.task_show = false;
                this.initForm();
            } else {
                console.log("Form name is empty or undefined");
            }
        },

        //　タスクの追加
        addTask(task) {  
            console.log('addTask called');
            const newTask = {
                category_id: task.category_id,
                name: task.name,
                start_date: task.start_date,
                end_date: task.end_date,
                incharge_user: task.incharge_user,
                percentage: task.percentage
            };

            fetch('http://localhost:3000/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newTask)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Task added:', data);
                this.fetchTasks(); // タスク追加後にリストを再取得
                this.initForm();  // タスク追加後にフォームをリセット
            })
            .catch(error => {
                console.error('Error adding task:', error.message);
            });
        },
       
        //　タスクの編集
        editTask(task) {
            this.update_mode = true;
            this.task_show = true;
            Object.assign(this.form, task);
            console.log(`編集するカテゴリ:`, this.form);
        }, 

        updateTask(task) {
            let updatedTask = {
                category_id: task.category_id,
                name: task.name,
                start_date: task.start_date,
                end_date: task.end_date,
                incharge_user: task.incharge_user,
                percentage: task.percentage,
            };

            // task.id
            fetch(`http://localhost:3000/tasks/${task.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedTask)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Task updated:', data);
                return this.fetchTasks(); // 更新後にタスクを再取得
            })
            .catch(error => {
                console.error('Error updating task:', error);
            });
            this.task_show = false;
            this.update_mode = false;
            this.initForm(); // 更新後にフォームをリセット
        },
        
       // タスクの削除
       deleteTask(id) {
            console.log(`Deleting task with id: ${id}`);
            fetch(`http://localhost:3000/tasks/${id}`, {
                method: 'DELETE'
            })
            .then(response => {response.json()})
            .then(data => {
                console.log('Tasks deleted:', data);
                return this.fetchTasks(); // 削除後にタスクを再取得
            })
            .catch(error => {
                console.error('Error deleting task:', error);
            });

            this.task_show = false;
            this.update_mode = false;
        },
  
        initCategoryForm() {
            this.categoryform = {
                id: '',
                name: '',
                collapsed: false,
            };
            this.update_mode = false; // 編集モードを解除
        },
        
        // カテゴリの保存
        saveCategory() {
            if (this.categoryform.name) {
                let category = {
                    id: this.categoryform.id,
                    name: this.categoryform.name,
                    collapsed: this.categoryform.collapsed
                };

                if (this.update_mode) {
                    this.updateCategory(category.id);
                } else {
                    this.addCategory(category);
                }

                this.category_show = false;
                this.initCategoryForm();
            }
        },

        //　カテゴリの追加
        addCategory() {  
            this.update_mode = false;
            
            const newCategory = {
                name: this.categoryform.name,
                collapsed: this.categoryform.collapsed
            };

            fetch('http://localhost:3000/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newCategory)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Category added:', data);
                this.fetchCategories(); // カテゴリ追加後にリストを再取得
                this.initCategoryForm();  // カテゴリ追加後にフォームをリセット
            })
            .catch(error => {
                console.error('Error adding category:', error.message);
            });
        },
        
        // カテゴリの編集
        editCategory(category) {
            this.update_mode = true;
            this.category_show = true;
            Object.assign(this.categoryform, category);
            console.log(`編集するカテゴリ:`, this.categoryform);
        },

        // カテゴリの更新
        updateCategory() {
            let updatedCategory = {
                type: 'category',
                name: this.categoryform.name,
                collapsed: false, // 必要に応じてデフォルトの値を設定
            };

            fetch(`http://localhost:3000/categories/${this.categoryform.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedCategory)
            })
            .then(response => response.json())
            .then(data => {
                console.log('Category updated:', data);
                return this.fetchCategories(); // 更新後にカテゴリを再取得
            })
            .catch(error => {
                console.error('Error updating category:', error);
            });
            this.category_show = false;
            this.update_mode = false;
            this.initCategoryForm; // 更新後にフォームをリセット
        },

        // カテゴリの削除
        // taskある状態でカテゴリを削除しようとするとエラーが発生
        deleteCategory(id) {
            console.log(`Deleting category with id: ${id}`);
            fetch(`http://localhost:3000/categories/${id}`, {
                method: 'DELETE'
            })
            .then(response => {response.json()})
            .then(data => {
                console.log('Category deleted:', data);
                return this.fetchCategories(); // 削除後にカテゴリを再取得
            })
            .catch(error => {
                console.error('Error deleting category:', error);
            });

            this.category_show = false;
            this.update_mode = false;
            this.initCategoryForm; // 更新後にフォームをリセット
        },

  
        fetchCategories() {
            fetch('http://localhost:3000/categories')
            .then(response => response.json())
            .then(data => {
                console.log('Categories fetched:', data);
                this.categories = []; // 以前のデータをクリア
                this.categories = data;
                this.next_category_id = data.length ? Math.max(...data.map(cat => cat.id)) + 1 : 1;
            })
            .catch(error => {
                console.error('Error fetching categories:', error);
            });
        },
  
        fetchTasks() {
            fetch('http://localhost:3000/tasks')
            .then(response => response.json())
            .then(data => {
                this.tasks = []; // 以前のデータをクリア
                this.tasks = data.map(task => {
                    return {
                        ...task,
                        start_date: formatDate(task.start_date),
                        end_date: formatDate(task.end_date)
                    };
                });
                this.next_task_id = data.length ? Math.max(...data.map(task => task.id)) + 1 : 1;
            })
            .catch(error => {
                console.error('Error fetching tasks:', error);
            });
        },
  
        init() {
            this.getWindowSize();
            this.block_number = this.getCalendar();
            this.fetchCategories();
            this.fetchTasks();
        },

        showAddCategory() {
            this.category_show = true; // 入力フォームを表示
            this.initCategoryForm();
        },

        showAddTask(){
            this.task_show = true; // 入力フォームを表示
            this.initForm();
        },

        goToLogin() {
            window.location.href = '../../index.php'; // 遷移先のパス
        },

        goToCalendar() {
            window.location.href = '../Calendar/index.html'; // 遷移先のパス
        }
    },

    computed: {
        lists() {
            let lists = [];
            this.categories.forEach(category => {
                lists.push({ cat: 'category', ...category });
                if (!category.collapsed) {
                    this.tasks.forEach(task => {
                        if (task.category_id === category.id) {
                            lists.push({ cat: 'task', ...task });
                        }
                    });
                }
            });
            console.log('Lists:', lists);
            return lists;
        },

  
        calendarViewWidth() {
            return this.inner_width - this.task_width - 40;
        },
  
        calendarViewHeight() {
            return this.inner_height - this.task_height - 40;
        },

        taskBars() {
            let start_date = moment(this.start_month);
            let top = 10;
            let left;
            let between;
            let start;
            let style;
            return this.displayTasks.map(task => {
                style = {}
                if (task.cat === 'task') {
                    let date_from = moment(task.start_date);
                    let date_to = moment(task.end_date);
                    between = date_to.diff(date_from, 'days');
                    between++;
                    start = date_from.diff(start_date, 'days');
                    left = start * this.block_size;
                    style = {
                        top: `${top}px`,
                        left: `${left}px`,
                        width: `${this.block_size * between}px`,
                    }
                }
                top = top + 40;
                return {
                    style,
                    task
                }
            })
        },
  
        displayTasks() {
            let display_task_number = Math.floor(this.calendarViewHeight / 40);
            return this.lists.slice(this.position_id, this.position_id + display_task_number);
        },

        combinedItems() {
            let items = [];
            this.categories.forEach(category => {
              items.push({
                type: 'category',
                id: category.id,
                name: category.name,
                collapsed: category.collapsed
              });
              if (!category.collapsed) {
                const tasks = this.tasks.filter(task => task.category_id === category.id);
                tasks.forEach(task => {
                  items.push({
                    type: 'task',
                    id: task.id,
                    name: task.name,
                    start_date: task.start_date,
                    end_date: task.end_date,
                    incharge_user: task.incharge_user,
                    percentage: task.percentage
                  });
                });
              }
            });
            return items;
          }
    },

    mounted() {
        this.init();
        this.fetchCategories();
        this.start_month = moment().startOf('month'); // 現在の月の初日を設定
        this.end_month = moment(this.start_month).add(5, 'months'); // 現在の月の5か月後を設定
        this.getCalendar();
        this.getWindowSize();
        this.$nextTick(() => {
            this.todayPosition();
        });
        // リサイズ時にサイズの取得
        window.addEventListener('resize', this.getWindowSize);
        window.addEventListener('wheel', this.windowSizeCheck);
        window.addEventListener('mousemove', this.mouseMove);
        window.addEventListener('mouseup', this.stopDrag);
        window.addEventListener('mousemove', this.mouseResize);
    }, 

  });
  
  app.mount('#app');
  