
import csv
import sqlite3
from pathlib import Path

# 找到專題的最外層資料夾
BASE_DIR = Path(__file__).resolve().parent.parent

# CSV 檔案位置
CSV_PATH = BASE_DIR / "All_Personalized_TV_Recommendation.csv"

# SQLite 資料庫位置
DB_PATH = BASE_DIR / "database" / "series.db"


# 建立資料庫
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# 建立影集資料表
cursor.execute("""
CREATE TABLE IF NOT EXISTS series (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    mood TEXT,
    genre TEXT,
    duration TEXT,
    episodes INTEGER,
    episode_length INTEGER,
    synopsis TEXT,
    poster_url TEXT,
    audience TEXT,
    platforms TEXT
)
""")

# 讀取 CSV
with open(CSV_PATH, "r", encoding="utf-8-sig", newline="") as file:

    # 跳過第一列的標題
    next(file)

    reader = csv.DictReader(file)

    # 重新匯入時先清空舊資料
    cursor.execute("DELETE FROM series")

    for row in reader:

        cursor.execute("""
        INSERT INTO series (
            title, mood, genre, duration,
            episodes, episode_length,
            synopsis, poster_url, audience, platforms
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            row["電影、影集名稱"],
            row["當下心情"],
            row["電影、影集類型"],
            row["期望觀看時長"],
            int(row["總集數"]) if row["總集數"].strip() else None,
            int(row["單集平均長度"]) if row["單集平均長度"].strip() else None,
            row["電影、影集簡介"],
            row["電影、影集海報"],
            row["共同觀影對象"],
            row["可觀賞的串流平台"]
        ))

# 儲存資料
conn.commit()
conn.close()

print("影集資料匯入成功！")
