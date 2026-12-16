
import sqlite3
from pathlib import Path

# 匯入我們寫好的推薦函式
from recommender import recommend_series

# 找到資料庫位置
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "database" / "series.db"

# 連接 SQLite
conn = sqlite3.connect(DB_PATH)

# 讓查詢結果可以用欄位名稱取得資料
conn.row_factory = sqlite3.Row

cursor = conn.cursor()

# 取得所有作品
cursor.execute("SELECT * FROM series")
rows = cursor.fetchall()

# 將資料轉換成 Python 字典
series_list = [dict(row) for row in rows]

conn.close()


# =========================
# 模擬使用者的選擇
# =========================

preferences = {
    "mood": ["疲憊", "想放鬆"],
    "genre": ["喜劇"],
    "duration": "中",
    "audience": "自己"
}


# =========================
# 執行推薦
# =========================

results = recommend_series(series_list, preferences)


# =========================
# 顯示推薦結果
# =========================

print("===== 今日推薦影集 =====")

for i, series in enumerate(results, start=1):

    print("\n第", i, "名：", series["title"])
    print("推薦分數：", series["score"], "分")

    print("推薦原因：")

    for reason in series["reason"]:
        print("-", reason)
