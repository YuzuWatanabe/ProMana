const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '3658dfh5HI#nefobe',
    database: 'gantt_chart_db',
    //port:'1234'
});

db.connect((err) => {
    if (err) {
        throw err;
    }
    console.log('MySQL Connected...');
});

// カテゴリーの取得
app.get('/categories', (req, res) => {
    let sql = 'SELECT * FROM categories';
    db.query(sql, (err, results) => {
        if (err) throw err;
        res.send(results);
    });
});

// カテゴリーの追加
app.post('/categories', (req, res) => {
    let { name, collapsed } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Category name is required.' });
    }

    // SQL クエリを安全に作成
    const sql = 'INSERT INTO categories (name, collapsed) VALUES (?, ?)';
    db.query(sql, [name, collapsed], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database error.' });
        }
        res.status(201).json({ id: result.insertId, name, collapsed });
    });
});


// カテゴリーの更新
app.put('/categories/:id', (req, res) => {
    const id = req.params.id;
    const { name, collapsed } = req.body;

    let sql = 'UPDATE categories SET name = ?, collapsed = ? WHERE id = ?';
    db.query(sql, [name, collapsed, id], (err, result) => {
        if (err) {
            console.error('Error updating category:', err);
            return res.status(500).json({ error: err.message });
        }
        res.send(result);
    });
});

// カテゴリーの削除
app.delete('/categories/:id', (req, res) => {
    let sql = `DELETE FROM categories WHERE id = ${req.params.id}`;
    db.query(sql, (err, result) => {
        if (err) throw err;
        res.send(result);
    });
});

// タスクの取得
app.get('/tasks', (req, res) => {
    let sql = 'SELECT * FROM tasks';
    db.query(sql, (err, results) => {
        if (err) throw err;
        res.send(results);
    });
});

// タスクの追加
app.post('/tasks', (req, res) => {
    const { category_id, name, start_date, end_date, incharge_user, percentage } = req.body;
    // 日付が適切な形式かどうかを確認
    const sql = 'INSERT INTO tasks (category_id, name, start_date, end_date, incharge_user, percentage) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [category_id, name, start_date, end_date, incharge_user, percentage], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: result.insertId, category_id, name, start_date, end_date, incharge_user, percentage });
    });
});

// タスクの更新
app.put('/tasks/:id', (req, res) => {
    let updatedTask = req.body;
    let sql = `UPDATE tasks SET ? WHERE id = ${req.params.id}`;
    db.query(sql, updatedTask, (err, result) => {
        if (err) throw err;
        res.send(result);
    });
});

// タスクの削除
app.delete('/tasks/:id', (req, res) => {
    let sql = `DELETE FROM tasks WHERE id = ${req.params.id}`;
    db.query(sql, (err, result) => {
        if (err) throw err;
        res.send(result);
    });
});

app.listen(port, () => {
    console.log(`Server started on port ${port}`);
});
