from flask import Flask, render_template, jsonify, request
import sqlite3
from pathlib import Path
from recommendation.recommender import recommend_series

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/recommend", methods=["POST"])
def get_recommendations():
    data = request.get_json()

    preferences = {
        "mood": data.get("mood", []),
        "genre": data.get("genre", []),
        "duration": data.get("duration", ""),
        "audience": data.get("audience", "")
    }

    db_path = Path(__file__).resolve().parent / "database" / "series.db"

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM series")
    rows = cursor.fetchall()

    series_list = [dict(row) for row in rows]
    conn.close()

    results = recommend_series(series_list, preferences)

    return jsonify(results)

if __name__ == "__main__":
    app.run(debug=True)