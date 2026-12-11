
# =========================
# 1. 拆解多重選項
# =========================

def split_tags(text):
    if not text:
        return []

    return [item.strip() for item in text.split("、") if item.strip()]


# =========================
# 2. 計算單部作品的推薦分數
# =========================

def calculate_score(series, preferences):

    score = 0
    reasons = []

    # 取得使用者選擇
    user_mood = preferences["mood"]
    user_genre = preferences["genre"]
    user_duration = preferences["duration"]
    user_audience = preferences["audience"]

    # 取得影集資料
    series_mood = split_tags(series["mood"])
    series_genre = split_tags(series["genre"])
    series_audience = split_tags(series["audience"])

    # 心情符合程度：30%
    mood_match = set(user_mood) & set(series_mood)

    if user_mood:
        mood_score = 30 * len(mood_match) / len(user_mood)
        score += mood_score

        if mood_match:
            reasons.append("符合你的心情：" + "、".join(mood_match))

    # 類型符合程度：35%
    genre_match = set(user_genre) & set(series_genre)

    if user_genre:
        genre_score = 35 * len(genre_match) / len(user_genre)
        score += genre_score

        if genre_match:
            reasons.append("符合你想看的類型：" + "、".join(genre_match))

    # 觀看時長符合程度：20%
    if user_duration == series["duration"]:
        score += 20
        reasons.append("符合你期待的觀看時長")

    # 觀看對象符合程度：15%
    if user_audience in series_audience:
        score += 15
        reasons.append("適合你的觀看對象")

    return round(score, 2), reasons


# =========================
# 3. 推薦排序
# =========================

def recommend_series(series_list, preferences):

    results = []

    for series in series_list:

        score, reasons = calculate_score(series, preferences)

        # 加入推薦分數及推薦原因
        result = dict(series)
        result["score"] = score
        result["reason"] = reasons

        results.append(result)

    # 依照分數由高至低排列
    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    # 回傳前五名
    return results[:5]
