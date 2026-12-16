
from flask import Flask, render_template, jsonify, request
import sqlite3
from pathlib import Path
from recommender import recommend_series

app = Flask(__name__)

# Database path
db_path = Path(__file__).resolve().parent / "database" / "series.db"


# =========================
# Home Page
# =========================

@app.route("/")
def home():
    return render_template("index.html")


# =========================
# Quiz Page
# =========================

@app.route("/quiz")
def quiz():
    return render_template("quiz.html")


# =========================
# Quiz Recommendation
# =========================

@app.route("/api/recommend", methods=["POST"])
def get_recommendations():

    data = request.get_json()

    preferences = {
        "mood": data.get("mood", []),
        "genre": data.get("genre", []),
        "duration": data.get("duration", ""),
        "audience": data.get("audience", "")
    }

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM series")
    rows = cursor.fetchall()

    series_list = [dict(row) for row in rows]

    conn.close()

    results = recommend_series(series_list, preferences)

    return jsonify(results)


# =========================
# Random Recommendation
# =========================

@app.route("/api/random", methods=["GET"])
def get_random_series():

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM series ORDER BY RANDOM() LIMIT 1")

    row = cursor.fetchone()

    conn.close()

    if row is None:
        return jsonify({"error": "目前沒有影集資料"}), 404

    return jsonify({"series": dict(row)})


# =========================
# Run Flask
# =========================

if __name__ == "__main__":
    app.run(debug=True)
