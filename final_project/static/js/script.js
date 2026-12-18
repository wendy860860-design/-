
// =========================
// Random Recommendation
// =========================

const randomBtn = document.getElementById("randomBtn");

if (randomBtn) {
    randomBtn.addEventListener("click", async function () {
        try {
            randomBtn.disabled = true;
            randomBtn.textContent = "推薦中...";

            const response = await fetch("/api/random");

            if (!response.ok) {
                throw new Error("無法取得影集資料");
            }

            const data = await response.json();
            const selectedSeries = data.series;

            showRandomRecommendation(selectedSeries);

        } catch (error) {
            console.error(error);
            alert("目前無法取得推薦，請稍後再試。");
        } finally {
            randomBtn.disabled = false;
            randomBtn.textContent = "🎲 隨機推薦";
        }
    });
}

// =========================
// Random Recommendation Modal
// =========================

function showRandomRecommendation(series) {

    // 如果已經有舊視窗，先移除
    const oldModal = document.getElementById("randomResultModal");
    if (oldModal) {
        oldModal.remove();
    }

    const modalHTML = `
        <div class="modal fade" id="randomResultModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content random-modal-content">

                    <div class="random-modal-topline">
                        ✦ TONIGHT'S PICK ✦
                    </div>

                    <div class="random-modal-icon">🎬</div>

                    <p class="random-eyebrow">今天的命定影集是...</p>

                    <h2 class="random-title">
                        ${escapeHTML(series.title || "神秘影集")}
                    </h2>

                    <div class="random-tags">
                        ${series.genre ? `<span>${escapeHTML(series.genre)}</span>` : ""}
                        ${series.duration ? `<span>${escapeHTML(series.duration)}</span>` : ""}
                    </div>

                    <p class="random-synopsis">
                        ${escapeHTML(series.synopsis || "今天就來看看這部作品吧！")}
                    </p>

                    <div class="random-modal-footer">
                        A little story for your tonight ♡
                    </div>

                    <div class="random-modal-buttons">
                        <button type="button"
                            class="btn random-close-btn"
                            data-bs-dismiss="modal">
                            關閉
                        </button>

                        <button type="button"
                            class="btn random-again-btn"
                            id="randomAgainBtn">
                            🎲 再抽一次
                        </button>
                    </div>

                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);

    const modalElement = document.getElementById("randomResultModal");
    const modal = new bootstrap.Modal(modalElement);

    modalElement.querySelector("#randomAgainBtn")
        .addEventListener("click", function () {
            modal.hide();
            randomBtn.click();
        });

    modalElement.addEventListener("hidden.bs.modal", function () {
        modalElement.remove();
    });

    modal.show();
}

// =========================
// HTML Escape
// =========================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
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

