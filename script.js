
// =========================
// Random Recommendation
// =========================

// 暫時使用的測試影集資料
const seriesList = [
    "Wednesday",
    "Stranger Things",
    "Friends",
    "Sherlock",
    "The Good Place"
];


// 找到 HTML 中的隨機推薦按鈕
const randomBtn = document.getElementById("randomBtn");


// 監聽按鈕點擊事件
randomBtn.addEventListener("click", function () {

    // 隨機產生一個索引
    const randomIndex = Math.floor(
        Math.random() * seriesList.length
    );

    // 取得隨機影集名稱
    const selectedSeries = seriesList[randomIndex];

    // 顯示推薦結果
    alert("今天推薦你觀看：" + selectedSeries);

});
