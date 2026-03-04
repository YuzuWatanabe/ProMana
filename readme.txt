# ステップ1
node.jsのインストール

#Step 2: Node.jsサーバーのセットアップ
次に、Node.jsでExpressを使ってサーバーをセットアップし、MySQLとの接続を行います。
npm init -y
npm install express mysql body-parser cors

#Step 3: Vue.jsでAPIを呼び出す
Vue.jsアプリケーションで、作成したAPIを呼び出してデータを取得・保存します。ここでは、axiosを使用します。
npm install axios

# サーバーの起動
PS C:\itou_housing\CanttChart> node server.js
または、VS Code 内でF5

タスク機能


## mysql
xamppを使用
アクセス方法：
 > mysql -h localhost -u root -p
 > 365dfh5HI#nefobe


### データベースとテーブルの作成 ###
CREATE DATABASE gantt_chart_db;

USE gantt_chart_db;

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  collapsed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE tasks (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  incharge_user VARCHAR(255) NOT NULL,
  percentage INT NOT NULL,
  category_id INT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

+---------------+--------------+------+-----+---------+----------------+
| Field         | Type         | Null | Key | Default | Extra          |
+---------------+--------------+------+-----+---------+----------------+
| id            | int          | NO   | PRI | NULL    | auto_increment |
| name          | varchar(255) | NO   |     | NULL    |                |
| start_date    | date         | NO   |     | NULL    |                |
| end_date      | date         | NO   |     | NULL    |                |
| incharge_user | varchar(255) | NO   |     | NULL    |                |
| percentage    | int          | NO   |     | NULL    |                |
| category_id   | int          | YES  | MUL | NULL    |                |
+---------------+--------------+------+-----+---------+----------------+


+-----------+--------------+------+-----+---------+----------------+
| Field     | Type         | Null | Key | Default | Extra          |
+-----------+--------------+------+-----+---------+----------------+
| id        | int          | NO   | PRI | NULL    | auto_increment |
| name      | varchar(255) | NO   |     | NULL    |                |
| collapsed | tinyint(1)   | NO   |     | 0       |                |
+-----------+--------------+------+-----+---------+----------------+


### カテゴリ―削除に伴うタスクの削除 ###
タスクがある状態でカテゴリ―を削除しようとすると、エラーを吐いていた。
そこで、親テーブルのレコードが削除されたときに、参照している子テーブルのレコードも自動的に削除されるように
"ON DELETE CASCADE"を利用する。

1.既存の外部キーの削除
ALTER TABLE tasks DROP FOREIGN KEY tasks_ibfk_1;

2.新しい外部キーの制約を追加
ALTER TABLE tasks ADD CONSTRAINT tasks_ibfk_1 FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE;

3.テーブル構造の確認
SHOW CREATE TABLE tasks;

※データベースがうまく作動しないときは、上述したテーブルを作り直せばよい。

※CASCADEを適用したtasksテーブルの新規作成方法
CREATE TABLE tasks (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  incharge_user VARCHAR(255) NOT NULL,
  percentage INT NOT NULL,
  category_id INT,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);
