
// =========================
// Random Recommendation
// =========================

const randomBtn = document.getElementById("randomBtn");

if (randomBtn) {
    randomBtn.addEventListener("click", async function () {
        try {
            const response = await fetch("/api/random");

            if (!response.ok) {
                throw new Error("無法取得影集資料");
            }

            const data = await response.json();
            const selectedSeries = data.series;

            alert("今天推薦你觀看：" + selectedSeries.title);

        } catch (error) {
            console.error(error);
            alert("目前無法取得推薦，請稍後再試。");
        }
    });
}


// =========================
// Quiz Recommendation
// =========================

const quizForm = document.getElementById("quizForm");

if (quizForm) {
    quizForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const formData = new FormData(quizForm);

        const preferences = {
            mood: formData.getAll("mood"),
            genre: formData.getAll("genre"),
            duration: formData.get("duration"),
            audience: formData.get("audience")
        };

        const loadingMessage = document.getElementById("loadingMessage");
        const resultSection = document.getElementById("resultSection");
        const recommendationList = document.getElementById("recommendationList");
        const errorMessage = document.getElementById("errorMessage");

        loadingMessage.hidden = false;
        resultSection.hidden = true;
        errorMessage.textContent = "";

        try {
            const response = await fetch("/api/recommend", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(preferences)
            });

            if (!response.ok) {
                throw new Error("無法取得推薦結果");
            }

            const results = await response.json();

            recommendationList.innerHTML = "";

            if (!results.length) {
                errorMessage.textContent = "目前沒有符合條件的影集。";
                return;
            }

            results.forEach((series, index) => {

                const reasons = Array.isArray(series.reason)
                    ? series.reason.join("、")
                    : "";

                const card = document.createElement("div");
                card.className = "recommendation-card";

                const poster = series.poster_url
                    ? `<img src="${escapeHTML(series.poster_url)}"
                            alt="${escapeHTML(series.title)} 海報"
                            onerror="this.style.display='none'">`
                    : "";

                card.innerHTML = `
                    <div class="row g-4 align-items-center">

                        <div class="col-md-3">
                            ${poster}
                        </div>

                        <div class="col-md-9">
                            <h3>
                                ${index + 1}. ${escapeHTML(series.title)}
                            </h3>

                            <p class="recommendation-score">
                                推薦分數：${Number(series.score).toFixed(2)} / 100
                            </p>

                            <p>
                                ${escapeHTML(series.synopsis || "暫無簡介")}
                            </p>

                            <p class="recommendation-reason">
                                推薦原因：${escapeHTML(reasons || "符合部分選擇條件")}
                            </p>

                            <div class="platform-section">
                                <p class="platform-title">觀看平台</p>
                                <div class="platform-links">
                                    ${createPlatformLinks(series.platform)}
                                </div>
                            </div>
                        </div>

                    </div>
                `;

                recommendationList.appendChild(card);
            });

            resultSection.hidden = false;

            resultSection.scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {
            console.error(error);

            errorMessage.textContent =
                "目前無法取得推薦結果，請稍後再試。";

        } finally {
            loadingMessage.hidden = true;
        }
    });
}


// =========================
// HTML Escape
// =========================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


// =========================
// Streaming Platform Links
// =========================

function createPlatformLinks(platformText) {

    if (!platformText) {
        return '<span class="text-secondary">尚未提供觀看平台</span>';
    }

    const regex = /(Netflix|Disney\+|Apple\s+TV)\s+(https?:\/\/\S+)/gi;

    const matches = [...platformText.matchAll(regex)];

    if (matches.length === 0) {
        return `<span>${escapeHTML(platformText)}</span>`;
    }

    return matches.map(match => {

        const name = match[1].replace(/\s+/g, " ");
        const url = match[2].replace(/[.,;，；、]+$/, "");

        return `
            <a href="${escapeHTML(url)}"
               class="platform-link"
               target="_blank"
               rel="noopener noreferrer">
                ${escapeHTML(name)}
            </a>
        `;

    }).join("");
}

