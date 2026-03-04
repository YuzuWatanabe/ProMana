<?php
// ユーザー情報を配列で定義
$users = [
    'admin' => 'password123', // ユーザーID => パスワード
    'user1' => 'user1pass',
    'user2' => 'user2pass',
];

// エラーメッセージの初期化
$errorMessage = "";

// ログインボタンが押された時の処理
if (isset($_POST["login"])) {
    // 入力チェック
    if (empty($_POST["userid"])) {
        $errorMessage = 'ユーザーIDが未入力です。';
    } else if (empty($_POST["password"])) {
        $errorMessage = 'パスワードが未入力です。';
    }

    // 入力がある場合
    if (!empty($_POST["userid"]) && !empty($_POST["password"])) {
        $userid = $_POST["userid"];
        $password = $_POST["password"];

        // 配列を使った認証処理
        if (array_key_exists($userid, $users) && $users[$userid] === $password) {
            // 認証成功
            header("Location: Calendar/index.html");
            exit();
        } else {
            // 認証失敗
            $errorMessage = 'ユーザーIDまたはパスワードが正しくありません。';
        }
    }
}
?>

<!doctype html>
<html>
<link rel="stylesheet" href="index.css">
<head>
    <meta charset="UTF-8">
    <title>ログイン</title>
</head>
<body>
    <h1>プロジェクト管理ページ</h1>
    <form id="loginForm" name="loginForm" action="" method="POST">
        <font color="#ff0000"><?php echo htmlspecialchars($errorMessage, ENT_QUOTES); ?></font>
        <label for="userid">ユーザーID</label>
        <input type="text" id="userid" name="userid" placeholder="ユーザーIDを入力" 
               value="<?php if (!empty($_POST["userid"])) { echo htmlspecialchars($_POST["userid"], ENT_QUOTES); } ?>">
        <label for="password">パスワード</label>
        <input type="password" id="password" name="password" value="" placeholder="パスワードを入力">
        <input class="submit" type="submit" id="login" name="login" value="ログイン">
    </form>

    <nav>
        <ul>
            <li><a href="GanttChart/index.html"></a></li>
            <li><a href="Chat/chat.html"></a></li>
            <li><a href="Diary/index.html"></a></li>
        </ul>
    </nav>

</body>
</html>

