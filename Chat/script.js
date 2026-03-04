function addBox() {
    const textInput = document.getElementById("text-input").value;
    if (textInput.trim() === "") {
        alert("テキストを入力してください");
        return;
    }

    const elm = document.getElementById('box-container');
    var num = elm.getElementsByClassName('box').length + 1;

    const boxContainer = document.getElementById("box-container");

    const newBox = document.createElement("div");
    newBox.classList.add("box");

    const paragraph = document.createElement("p");
    paragraph.textContent = '投稿' + num + ':　　' + textInput;

    // const img = document.createElement("img");
    // img.src = "https://via.placeholder.com/150";
    // img.alt = "サンプル画像 新規";

    newBox.appendChild(paragraph);
    // newBox.appendChild(img);
    boxContainer.appendChild(newBox);

    document.getElementById("text-input").value = ""; // テキストボックスをクリア
}
