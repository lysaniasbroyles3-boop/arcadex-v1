
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#090713">
    <title>ARCADE X | Play. Explore. Level Up.</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <div id="loading-screen">
        <div class="loader-logo">AX</div>
        <h1>ARCADE X</h1>
        <p>PREPARING YOUR ARCADE...</p>
        <div class="loading-bar">
            <div id="loading-progress"></div>
        </div>
    </div>

    <div class="app" id="app">

        <header class="topbar">
            <a class="brand" href="#">
                <span class="brand-icon">AX</span>
                <span>ARCADE <strong>X</strong></span>
            </a>

            <nav class="main-nav">
                <a href="#home" class="nav-link active">Home</a>
                <a href="#featured" class="nav-link">Featured</a>
                <a href="#games" class="nav-link">Games</a>
            </nav>

            <div class="top-actions">
                <div class="online-status">
                    <span></span> ONLINE
                </div>
                <button class="profile-button" id="profile-button">GUEST</button>
            </div>
        </header>

        <main id="home">

            <section class="hero">
                <div class="hero-content">
                    <div class="eyebrow">
                        <span class="live-dot"></span>
                        YOUR NEXT ADVENTURE STARTS HERE
                    </div>

                    <h1>
                        ENTER THE<br>
                        <span>ARCADE.</span>
                    </h1>

                    <p>
                        Discover games, beat high scores, unlock achievements,
                        and explore a whole new world of gaming.
                    </p>

                    <div class="hero-buttons">
                        <a href="#games" class="primary-button">
                            EXPLORE GAMES <span>→</span>
                        </a>
                        <a href="#featured" class="secondary-button">
                            DISCOVER MORE
                        </a>
                    </div>

                    <div class="hero-stats">
                        <div>
                            <strong>∞</strong>
                            <span>ADVENTURES</span>
                        </div>
                        <div>
                            <strong>01</strong>
                            <span>ARCADE HUB</span>
                        </div>
                        <div>
                            <strong>100%</strong>
                            <span>FUN</span>
                        </div>
                    </div>
                </div>

                <div class="hero-visual">
                    <div class="orbit orbit-one"></div>
                    <div class="orbit orbit-two"></div>
                    <div class="hero-symbol">
                        <span>AX</span>
                    </div>
                    <div class="floating-card card-one">✦ LEVEL UP</div>
                    <div class="floating-card card-two">▶ GAME ON</div>
                    <div class="floating-card card-three">★ EXPLORE</div>
                </div>
            </section>

            <section class="section" id="featured">
                <div class="section-heading">
                    <div>
                        <span class="section-label">HANDPICKED FOR YOU</span>
                        <h2>Featured <span>Games</span></h2>
                    </div>
                    <a href="#games" class="view-all">VIEW ALL →</a>
                </div>

                <div class="featured-grid">
                    <article class="feature-card feature-main">
                        <div class="game-art space-art">
                            <span class="art-icon">🚀</span>
                            <span class="art-tag">COMING SOON</span>
                        </div>
                        <div class="game-info">
                            <div>
                                <h3>Space Explorer</h3>
                                <p>Explore the galaxy and beyond.</p>
                            </div>
                            <span class="game-category">ADVENTURE</span>
                        </div>
                    </article>

                    <article class="feature-card">
                        <div class="game-art neon-art">
                            <span class="art-icon">⚡</span>
                            <span class="art-tag">COMING SOON</span>
                        </div>
                        <div class="game-info">
                            <div>
                                <h3>Neon Rush</h3>
                                <p>Test your speed and reflexes.</p>
                            </div>
                            <span class="game-category">ARCADE</span>
                        </div>
                    </article>
                </div>
            </section>

            <section class="section" id="games">
                <div class="section-heading">
                    <div>
                        <span class="section-label">FIND YOUR NEXT GAME</span>
                        <h2>Game <span>Library</span></h2>
                    </div>
                    <span class="library-count" id="game-count">3 GAMES</span>
                </div>

                <div class="library-toolbar">
                    <div class="search-box">
                        <span>⌕</span>
                        <input id="game-search" type="search"
                            placeholder="Search games...">
                    </div>

                    <select id="category-filter">
                        <option value="all">All Categories</option>
                        <option value="arcade">Arcade</option>
                        <option value="puzzle">Puzzle</option>
                        <option value="adventure">Adventure</option>
                    </select>
                </div>

                <div class="game-grid" id="game-grid">

                    <article class="library-card" data-name="neon rush"
                        data-category="arcade">
                        <div class="library-art neon-art">
                            <span>⚡</span>
                            <small>ARCADE</small>
                        </div>
                        <div class="library-info">
                            <h3>Neon Rush</h3>
                            <p>COMING SOON</p>
                            <button class="play-button" disabled>COMING SOON</button>
                        </div>
                    </article>

                    <article class="library-card" data-name="space explorer"
                        data-category="adventure">
                        <div class="library-art space-art">
                            <span>🚀</span>
                            <small>ADVENTURE</small>
                        </div>
                        <div class="library-info">
                            <h3>Space Explorer</h3>
                            <p>COMING SOON</p>
                            <button class="play-button" disabled>COMING SOON</button>
                        </div>
                    </article>

                    <article class="library-card" data-name="brain blocks"
                        data-category="puzzle">
                        <div class="library-art puzzle-art">
                            <span>🧩</span>
                            <small>PUZZLE</small>
                        </div>
                        <div class="library-info">
                            <h3>Brain Blocks</h3>
                            <p>COMING SOON</p>
                            <button class="play-button" disabled>COMING SOON</button>
                        </div>
                    </article>

                </div>

                <div id="no-results" class="no-results hidden">
                    No games found. Try another search!
                </div>
            </section>

            <section class="bottom-banner">
                <div>
                    <span class="section-label">THE FUTURE OF PLAY</span>
                    <h2>READY TO <span>LEVEL UP?</span></h2>
                    <p>Your gaming journey starts at ARCADE X.</p>
                </div>
                <a href="#games" class="primary-button">FIND A GAME →</a>
            </section>

        </main>

        <footer>
            <div class="brand footer-brand">
                <span class="brand-icon">AX</span>
                <span>ARCADE <strong>X</strong></span>
            </div>
            <p>PLAY. EXPLORE. LEVEL UP.</p>
            <span>© 2026 ARCADE X</span>
        </footer>

    </div>

    <script src="script.js"></script>
</body>
</html>
