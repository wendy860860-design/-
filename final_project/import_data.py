
import pandas as pd
import sqlite3
from pathlib import Path
import re

# =========================
# 1. 設定檔案路徑
# =========================

BASE_DIR = Path(__file__).resolve().parent

csv_path = BASE_DIR / "database" / "series.csv"

# 先建立新的資料庫，不覆蓋舊資料庫
db_path = BASE_DIR / "database" / "series_new.db"


# =========================
# 2. 讀取 CSV
# =========================

df = pd.read_csv(
    csv_path,
    encoding="utf-8-sig",
    skiprows=1
)

df.columns = df.columns.str.strip()

print("原始 CSV 欄位：")
print(df.columns.tolist())


# =========================
# 3. 中文欄位轉換成英文
# =========================

column_mapping = {
    "電影、影集名稱": "title",
    "當下心情": "mood",
    "電影、影集類型": "genre",
    "期望觀看時長": "duration",
    "總集數": "episodes",
    "單集平均長度": "episode_length",
    "電影、影集簡介": "synopsis",
    "電影、影集海報": "poster_url",
    "共同觀影對象": "audience",
    "可觀賞的串流平台": "platform"
}

df = df.rename(columns=column_mapping)


# =========================
# 4. 檢查必要欄位
# =========================

required_columns = [
    "title",
    "mood",
    "genre",
    "duration",
    "audience"
]

for column in required_columns:
    if column not in df.columns:
        raise ValueError(f"CSV 缺少必要欄位：{column}")


# =========================
# 5. 清理海報網址
# =========================

def clean_url(value):

    if pd.isna(value):
        return ""

    value = str(value).strip()

    # 從文字中找出網址
    match = re.search(r"https?://\S+", value)

    if match:
        return match.group(0).rstrip(")]}")

    return ""


if "poster_url" in df.columns:
    df["poster_url"] = df["poster_url"].apply(clean_url)


# =========================
# 6. 清理空值
# =========================

df = df.fillna("")


# =========================
# 7. 建立全新的 SQLite
# =========================

db_path.parent.mkdir(parents=True, exist_ok=True)

# 建立新資料庫
conn = sqlite3.connect(db_path)

df.to_sql(
    "series",
    conn,
    if_exists="replace",
    index=False
)

# 檢查資料表是否建立成功
count = conn.execute(
    "SELECT COUNT(*) FROM series"
).fetchone()[0]

integrity = conn.execute(
    "PRAGMA integrity_check"
).fetchone()[0]

conn.close()


# =========================
# 8. 顯示匯入結果
# =========================

print("\nCSV 成功匯入新 SQLite！")
print("影集總數：", count)
print("資料欄位：", df.columns.tolist())
print("資料庫完整性檢查：", integrity)
print("新資料庫位置：", db_path)
