/*
|--------------------------------------------------------------------------
| index.js
|--------------------------------------------------------------------------
*/

// =========================================================================
// ELEMEN & VARIABEL UTAMA
// =========================================================================
const quizList = document.getElementById("quiz-container");
const comicsContainer = document.getElementById("comics-container");
const ttsContainer = document.getElementById("tts-container");
const caseContainer = document.getElementById("case-container");
const ebookContainer = document.getElementById("ebook-container");
const legoContainer = document.getElementById("lego-container");
const gamesContainer = document.getElementById("games-container");

const featuredHero = document.getElementById("featured-hero");
const cardTemplate = document.getElementById("content-card-template");

const latestContainer = document.getElementById("latest-container");
const latestCardTemplate = document.getElementById("latest-card-template");

/* -------------------------------------------------------------------------- */
/* PENANGANAN SEARCH FORM DI HEADER BERANDA                                   */
/* -------------------------------------------------------------------------- */
const searchForm = document.getElementById("siteSearchForm");
const searchInput = document.getElementById("siteSearchInput");

if (searchForm && searchInput) {
    searchForm.onsubmit = (e) => {
        e.preventDefault();
        const value = searchInput.value.trim();
        if (!value) return;
        location.href = `explore.html?q=${encodeURIComponent(value)}`;
    };
}

/* -------------------------------------------------------------------------- */
/* HELPER UNTUK LABEL TOMBOL AKSI BERDASARKAN TIPE KONTEN                     */
/* -------------------------------------------------------------------------- */
function getActionText(type) {
    switch (type) {
        case "quiz":
            return "Mulai →";
        case "comic":
            return "Baca →";
        case "tts":
            return "Main →";
        case "case":
            return "Lihat →";
        case "ebook":
            return "Detail →";
        default:
            return "Buka →";
    }
}

/* -------------------------------------------------------------------------- */
/* HELPER UNTUK CEK APAKAH KONTEN PREMIUM & BELUM DIBELI                      */
/* -------------------------------------------------------------------------- */
function isPremiumLocked(item) {
    if (!item || !item.premium) return false;
    const unlocked = typeof Storage !== "undefined" && typeof Storage.isUnlocked === "function" && Storage.isUnlocked(item.productId);
    return !unlocked;
}

/* -------------------------------------------------------------------------- */
/* MODAL KONFIRMASI BELI                                                      */
/* -------------------------------------------------------------------------- */
function showBuyModal(item) {
    const overlay = document.getElementById("buyModal");
    if (!overlay || !item) return;

    const priceEl = document.getElementById("buyModalPrice");
    if (priceEl) priceEl.textContent = item.price ? `Rp ${item.price.toLocaleString("id-ID")}` : "";

    const buyBtn = document.getElementById("buyModalBuy");
    if (buyBtn) buyBtn.href = item.mayarUrl || "#";

    overlay.classList.add("show");
}

const buyModalOverlay = document.getElementById("buyModal");
const buyModalCancel = document.getElementById("buyModalCancel");
if (buyModalCancel && buyModalOverlay) {
    buyModalCancel.onclick = () => buyModalOverlay.classList.remove("show");
}
if (buyModalOverlay) {
    buyModalOverlay.onclick = (e) => {
        if (e.target === buyModalOverlay) buyModalOverlay.classList.remove("show");
    };
}

const checkoutModal = document.getElementById("checkoutModal");
const checkoutModalFrame = document.getElementById("checkoutModalFrame");
const checkoutModalClose = document.getElementById("checkoutModalClose");

function openCheckoutModal(url) {
    if (!checkoutModal || !checkoutModalFrame || !url) return;
    checkoutModalFrame.src = url;
    checkoutModal.classList.add("show");
}

function closeCheckoutModal() {
    if (!checkoutModal || !checkoutModalFrame) return;
    checkoutModal.classList.remove("show");
    checkoutModalFrame.src = "";
}

if (checkoutModalClose) checkoutModalClose.onclick = closeCheckoutModal;
if (checkoutModal) {
    checkoutModal.onclick = (e) => {
        if (e.target === checkoutModal) closeCheckoutModal();
    };
}

/* -------------------------------------------------------------------------- */
/* INIT                                                                       */
/* -------------------------------------------------------------------------- */
function initializeHome() {
    renderFeaturedHero();
        loadLatest();
    loadQuiz();
    loadComics();
    loadTTS();
    loadCases();
    loadEbooks();
    loadLego();
    loadGames();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeHome);
} else {
    initializeHome();
}

/* -------------------------------------------------------------------------- */
/* CARD CREATOR                                                               */
/* -------------------------------------------------------------------------- */
function createContentCard({
    container,
    thumbnail,
    title,
    description,
    buttonText,
    disabled = false,
    extraClass = "",
    item,
    onClick
}) {
    if (!cardTemplate || !container) return;

    const clone = cardTemplate.content.cloneNode(true);
    const card = clone.querySelector(".content-card");

    if (extraClass) {
        card.classList.add(extraClass);
    }

    const isEbook = item?.type === "ebook" || extraClass.includes("ebook-card");

    const badge = clone.querySelector(".featured-badge");
    if (badge) {
        if (isEbook || item?.premium) {
            badge.textContent = "👑 Premium";
        } else {
            badge.remove();
        }
    }

    const thumbEl = clone.querySelector(".content-thumb");
    if (thumbEl) {
        thumbEl.src = thumbnail || "";
        thumbEl.alt = title || "";
        thumbEl.loading = "eager";
    }

    const titleEl = clone.querySelector(".content-title");
    if (titleEl) titleEl.textContent = title;

    const descEl = clone.querySelector(".content-description");
    if (descEl) descEl.textContent = description;

    const button = clone.querySelector(".content-btn");
    if (button) {
        button.textContent = buttonText;
        button.disabled = disabled;

        if (!disabled && onClick) {
            button.onclick = onClick;
        }
    }

    container.appendChild(clone);
}

/* -------------------------------------------------------------------------- */
/* LOADERS                                                                    */
/* -------------------------------------------------------------------------- */

function loadQuiz() {
    if (!quizList || typeof quizzes === "undefined") return;
    quizList.innerHTML = "";

    quizzes.slice(0, 4).forEach(quiz => {
        const finished = typeof Storage !== "undefined" && Storage.isFinished && Storage.isFinished(quiz.productId);
        const locked = isPremiumLocked(quiz);

        createContentCard({
            container: quizList,
            item: quiz,
            thumbnail: quiz.thumbnail,
            title: quiz.title,
            description: quiz.description,
            buttonText: locked ? "Beli" : (finished ? "Selesai" : getActionText("quiz")),
            disabled: finished,
            onClick() {
                if (locked) {
                    showBuyModal(quiz);
                    return;
                }
                location.href = `quiz.html?id=${quiz.file}`;
            }
        });
    });

    //appendSeeAllCard(quizList, "Lihat semua", "explore.html?tab=quiz");
}

function loadComics() {
    if (!comicsContainer || typeof comics === "undefined") return;
    comicsContainer.innerHTML = "";

    comics.slice(0, 4).forEach(comic => {
        const locked = isPremiumLocked(comic);

        createContentCard({
            container: comicsContainer,
            item: comic,
            thumbnail: comic.thumbnail,
            title: comic.title,
            description: comic.description,
            extraClass: "comic-card",
            buttonText: locked ? "Beli" : getActionText("comic"),
            onClick() {
                if (locked) {
                    showBuyModal(comic);
                    return;
                }
                location.href = `comic.html?id=${comic.id}`;
            }
        });
    });

    //appendSeeAllCard(comicsContainer, "Lihat semua", "explore.html?tab=comic");
}

function loadTTS() {
    if (!ttsContainer || typeof ttsList === "undefined") return;
    ttsContainer.innerHTML = "";

    ttsList.slice(0, 4).forEach(tts => {
        const locked = isPremiumLocked(tts);

        createContentCard({
            container: ttsContainer,
            item: tts,
            thumbnail: tts.thumbnail,
            title: tts.title,
            description: tts.description,
            buttonText: locked ? "Beli" : getActionText("tts"),
            extraClass: "tts-card",
            onClick() {
                if (locked) {
                    showBuyModal(tts);
                    return;
                }
                location.href = `tts.html?puzzle=tts${tts.id}`;
            }
        });
    });

    //appendSeeAllCard(ttsContainer, "Lihat semua", "explore.html?tab=tts");
}

function loadCases() {
    if (!caseContainer || typeof cases === "undefined") return;
    caseContainer.innerHTML = "";

    cases.slice(0, 4).forEach(caseData => {
        const locked = isPremiumLocked(caseData);

        createContentCard({
            container: caseContainer,
            item: caseData,
            thumbnail: caseData.thumbnail,
            title: caseData.title,
            description: caseData.description,
            buttonText: "Lihat →",
            onClick() {
    location.href = `case.html?case=${caseData.file}`;
}

        });
    });

    //appendSeeAllCard(caseContainer, "Lihat semua", "explore.html?tab=case");
}

function loadEbooks() {
    if (!ebookContainer || typeof ebooks === "undefined") return;
    ebookContainer.innerHTML = "";

    ebooks
        .slice()
        .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
        .slice(0, 6)
        .forEach(ebook => {
            createContentCard({
                container: ebookContainer,
                item: { ...ebook, type: "ebook" },
                thumbnail: ebook.thumbnail,
                title: ebook.title,
                description: ebook.description,
                buttonText: "Detail →",
                extraClass: "ebook-card",
                onClick() {
                    location.href = `ebook.html?ebook=${ebook.file}`;
                }
            });
        });

    // Panggil helper dengan parameter isExternal = true
    //appendSeeAllCard(ebookContainer, "Katalog lengkap", "https://gigital.myr.id", true);
}

function loadLego() {
    if (!legoContainer || typeof legoSets === "undefined") return;
    legoContainer.innerHTML = "";

    legoSets.slice(0, 3).forEach(lego => {
        createContentCard({
            container: legoContainer,
            item: lego,
            thumbnail: lego.thumbnail,
            title: lego.title,
            description: lego.description,
            buttonText: "Beli",
            extraClass: "lego-card",
            onClick() {
                location.href = `lego.html?lego=${lego.file}`;
            }
        });
    });
}

function loadGames() {
    if (!gamesContainer || typeof games === "undefined") return;
    gamesContainer.innerHTML = "";

    games.forEach(game => {
        const locked = isPremiumLocked(game);

        createContentCard({
            container: gamesContainer,
            item: game,
            thumbnail: game.thumbnail,
            title: game.title,
            description: "",
            extraClass: "game-card",
            buttonText: locked ? "Beli →" : "Mainkan →",
            onClick() {
                if (locked) {
                    showBuyModal(game);
                    return;
                }
                location.href = `games/${game.file}.html`;
            }
        });
    });
}

/* -------------------------------------------------------------------------- */
/* LATEST CONTENT                                                             */
/* -------------------------------------------------------------------------- */
function goToDetail(item) {
    switch (item.type) {
        case "quiz":
            location.href = `quiz.html?id=${item.file}`;
            break;
        case "comic":
            location.href = `comic.html?id=${item.id}`;
            break;
        case "tts":
            location.href = `tts.html?puzzle=tts${item.id}`;
            break;
        case "case":
            location.href = `case.html?case=${item.file}`;
            break;
    }
}
let latestItemsAll = [];
let latestActiveFilter = "all";

function loadLatest() {
    if (!latestContainer || !latestCardTemplate) return;

    const quizzesArr = typeof quizzes !== "undefined" ? quizzes.map(x => ({ ...x, type: "quiz" })) : [];
    const comicsArr = typeof comics !== "undefined" ? comics.map(x => ({ ...x, type: "comic" })) : [];
    const ttsArr = typeof ttsList !== "undefined" ? ttsList.map(x => ({ ...x, type: "tts" })) : [];
    const casesArr = typeof cases !== "undefined" ? cases.map(x => ({ ...x, type: "case" })) : [];

    latestItemsAll = [...quizzesArr, ...comicsArr, ...ttsArr, ...casesArr]
        .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));

    renderLatest();
}

function renderLatest() {
    if (!latestContainer || !latestCardTemplate) return;
    latestContainer.innerHTML = "";

    let filtered = latestItemsAll;
    if (latestActiveFilter === "free") {
        filtered = latestItemsAll.filter(item => !item.premium);
    } else if (latestActiveFilter === "premium") {
        filtered = latestItemsAll.filter(item => item.premium);
    }

    filtered.slice(0, 4).forEach(item => {
        const locked = isPremiumLocked(item);
        const clone = latestCardTemplate.content.cloneNode(true);

        const thumb = clone.querySelector(".latest-thumb");
        if (thumb) {
            thumb.src = item.thumbnail || "";
            thumb.alt = item.title || "";
        }

        const badge = clone.querySelector(".latest-badge");
        if (badge) {
            if (item.premium) {
                badge.textContent = "👑 Premium";
                badge.classList.add("premium");
            } else {
                badge.textContent = "Gratis";
            }
        }

        const title = clone.querySelector(".latest-title");
        if (title) title.textContent = item.title;

        const desc = clone.querySelector(".latest-description");
        if (desc) desc.textContent = item.description;

        const card = clone.querySelector(".latest-card");
        if (card) {
            card.onclick = () => {
                if (locked) {
                    showBuyModal(item);
                    return;
                }
                goToDetail(item);
            };
        }

        latestContainer.appendChild(clone);
    });
}

document.querySelectorAll(".latest-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".latest-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        latestActiveFilter = tab.dataset.filter;
        renderLatest();
    });
});
/* -------------------------------------------------------------------------- */
/* FEATURED HERO                                                              */
/* -------------------------------------------------------------------------- */

function renderFeaturedHero() {
    if (!featuredHero) return;

    const quizzesArr = typeof quizzes !== "undefined" ? quizzes : [];
    const comicsArr = typeof comics !== "undefined" ? comics : [];
    const ttsArr = typeof ttsList !== "undefined" ? ttsList : [];
    const casesArr = typeof cases !== "undefined" ? cases : [];

    const latestItems = [
        ...quizzesArr,
        ...comicsArr,
        ...ttsArr,
        ...casesArr
    ].sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));

    const heroItem = latestItems[0];
    if (!heroItem) return;

//    const urlBg = "https://doktergigigaul.wordpress.com/wp-content/uploads/2026/09/oral-cancer.webp";
    const urlBg = "";

//    featuredHero.style.backgroundImage = `url(${urlBg})`;
    
// Menggunakan thumbnail dari konten terbaru yang ditemukan
//    const urlBg = heroItem.thumbnail || "assets/images/premium-bg.jpeg";
    featuredHero.style.backgroundImage = `url('${urlBg}')`;
    
    const badge = featuredHero.querySelector(".featured-badge");
    const title = featuredHero.querySelector(".featured-title");
    const description = featuredHero.querySelector(".featured-description");
    const button = featuredHero.querySelector(".featured-btn");
    const catalogButton = featuredHero.querySelector(".featured-catalog-btn");

    //if (badge) badge.remove();
    // LOGIKA BADGE: Jika badge ada di HTML, tampilkan teks berdasarkan status premium/terbaru
    if (badge) {
        badge.textContent = "Kedokteran Gigi era Digital";
        badge.style.display = "inline-block";
    }

    if (title) title.textContent = heroItem.title;
    if (description) description.textContent = heroItem.description;

    if (button) {
        const locked = isPremiumLocked(heroItem);
        button.textContent = locked ? "Beli" : getActionText(heroItem.type);

        button.onclick = () => {
    if (locked && heroItem.type !== "case") {
        showBuyModal(heroItem);
        return;
    }
    switch (heroItem.type) {

                case "quiz":
                    location.href = `quiz.html?id=${heroItem.file}`;
                    break;
                case "comic":
                    location.href = `comic.html?id=${heroItem.id}`;
                    break;
                case "tts":
                    location.href = `tts.html?puzzle=tts${heroItem.id}`;
                    break;
                case "case":
                    location.href = `case.html?case=${heroItem.file}`;
                    break;
            }
        };
    }

    if (catalogButton) {
        catalogButton.remove();
    }
}

/* -------------------------------------------------------------------------- */
/* CATEGORY NAVIGATION                                                        */
/* --------------------------------------------------------------------------

function goToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
        switch (card.dataset.category) {
            case "quiz":
                goToSection("quiz-section");
                break;
            case "case":
                goToSection("case-section");
                break;
            case "tts":
                goToSection("tts-section");
                break;
            case "comic":
                goToSection("comic-section");
                break;
            case "ebook":
                goToSection("ebook-section");
                break;
        }
    });
});
 */
function goToSection(sectionId) {
    //window.location.href = "indeks.html#" + sectionId;
    window.location.href = "explore.html?tab=" + sectionId;
}

document.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
        switch (card.dataset.category) {
            case "quiz":
                //goToSection("quiz-section");
                goToSection("quiz");
                break;
            case "tts":
                //goToSection("tts-section");
                goToSection("tts");
                break;
            case "case":
                //goToSection("case-section");
                goToSection("case");
                break;
            case "comic":
                //goToSection("comic-section");
                goToSection("comic");
                break;
            case "ebook":
                goToSection("ebook-section");
                break;
        }
    });
});

  const BLOG_SITE = "doktergigigaul.wordpress.com";
  const BLOG_API =
    "https://public-api.wordpress.com/rest/v1.1/sites/" + BLOG_SITE +
    "/posts/?number=5&fields=ID,title,excerpt,URL,date,featured_image";

  // Ubah HTML dari WordPress menjadi teks biasa (tanpa link "Continue reading")
  function teksBersih(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("a").forEach((a) => a.remove());
    return doc.body.textContent.trim();
  }

  function pesan(teks) {
    const list = document.getElementById("blog-list");
    list.innerHTML = "";
    const p = document.createElement("p");
    p.className = "blog-message";
    p.textContent = teks;
    list.appendChild(p);
  }

  fetch(BLOG_API)
    .then((res) => res.json())
    .then((data) => {
      if (!data.posts || data.posts.length === 0) {
        pesan("Belum ada artikel.");
        return;
      }

      const list = document.getElementById("blog-list");
      list.innerHTML = "";

      data.posts.forEach((post) => {
        const card = document.createElement("a");
        card.className = "latest-card blog-card";
        card.href = post.URL;
        card.target = "_blank";
        card.rel = "noopener";

        // Gambar utama (kalau tidak ada, tampil kotak abu-abu)
        let thumb;
        if (post.featured_image) {
          thumb = document.createElement("img");
          thumb.src = post.featured_image;
          thumb.alt = "";
          thumb.loading = "lazy";
        } else {
          thumb = document.createElement("div");
        }
        thumb.className = "latest-thumb";

        const info = document.createElement("div");
        info.className = "latest-info";

        const judul = document.createElement("h3");
        judul.className = "latest-title";
        judul.textContent = teksBersih(post.title);

        const tanggal = document.createElement("span");
        tanggal.className = "blog-date";
        tanggal.textContent = new Date(post.date).toLocaleDateString("id-ID", {
          day: "numeric", month: "long", year: "numeric",
        });

        const ringkasan = document.createElement("p");
        ringkasan.className = "latest-description";
        ringkasan.textContent = teksBersih(post.excerpt);

        info.append(judul, tanggal, ringkasan);

        const panah = document.createElement("div");
        panah.className = "latest-arrow";
        panah.textContent = "›";

        card.append(thumb, info, panah);
        list.appendChild(card);
      });
    })
    .catch(() => pesan("Artikel belum dapat dimuat. Silakan coba lagi nanti."));

/* -------------------------------------------------------------------------- */
/* HELPER UNTUK KARTU "LIHAT SEMUA" GLOBAL                                   */
/* -------------------------------------------------------------------------- 
function appendSeeAllCard(container, label, url, isExternal = false) {
    if (!container) return;

    const seeAllCard = document.createElement("article");
    seeAllCard.className = "content-card see-all-card";
    
    const targetAttr = isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
    
    seeAllCard.innerHTML = `
        <a href="${url}" class="see-all-link" ${targetAttr}>${label} →</a>
    `;
    
    seeAllCard.addEventListener("click", () => {
        if (isExternal) {
            window.open(url, "_blank", "noopener,noreferrer");
        } else {
            location.href = url;
        }
    });

    container.appendChild(seeAllCard);
}*/
