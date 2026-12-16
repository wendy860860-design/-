import sqlite3
from pathlib import Path

# 找到資料庫位置
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "database" / "series.db"

# 連接資料庫
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# 計算作品總數
cursor.execute("SELECT COUNT(*) FROM series")
total = cursor.fetchone()[0]

print("資料庫目前共有", total, "部作品！")

# 取得前五部作品
cursor.execute("SELECT title FROM series LIMIT 5")
results = cursor.fetchall()

print("\n前五部作品：")

for row in results:
    print(row[0])

# 關閉資料庫
conn.close()