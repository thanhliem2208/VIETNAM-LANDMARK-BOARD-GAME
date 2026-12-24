<?php header('Cache-Control: no-cache, must-revalidate'); $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http'; $host = $_SERVER['HTTP_HOST'] ?? ''; $baseUrl = $host !== '' ? $scheme . '://' . $host . rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/') : ''; ?>
<!doctype html>
<html class="game-page" lang="vi">
  <head class="game-page__head">
    <meta class="game-page__metadata" charset="UTF-8">
    <meta class="game-page__metadata" name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta class="game-page__metadata" name="theme-color" content="#101a17">
    <meta class="game-page__metadata" name="description" content="Hành Trình Di Sản Việt Nam là game cờ tỷ phú 3D online lấy cảm hứng từ các danh lam thắng cảnh ba miền. Chơi solo với máy hoặc phòng LAN/Online 2–4 người ngay trên trình duyệt.">
    <meta class="game-page__metadata" name="keywords" content="hành trình di sản, cờ tỷ phú 3D, board game việt nam, game cờ tỷ phú online, chơi cờ tỷ phú với bạn bè, game du lịch việt nam">
    <meta class="game-page__metadata" name="author" content="Hành Trình Di Sản Việt Nam">
    <meta class="game-page__metadata" name="robots" content="index, follow, max-image-preview:large">
    <meta class="game-page__metadata" name="application-name" content="Hành Trình Di Sản">
    <meta class="game-page__metadata" name="apple-mobile-web-app-capable" content="yes">
    <meta class="game-page__metadata" name="apple-mobile-web-app-title" content="Hành Trình Di Sản">
    <meta class="game-page__metadata" property="og:type" content="website">
    <meta class="game-page__metadata" property="og:locale" content="vi_VN">
    <meta class="game-page__metadata" property="og:site_name" content="Hành Trình Di Sản Việt Nam">
    <meta class="game-page__metadata" property="og:title" content="Hành Trình Di Sản Việt Nam — Game Cờ Tỷ Phú 3D Online">
    <meta class="game-page__metadata" property="og:description" content="Từ vịnh Hạ Long đến đảo Phú Quốc, tung 2 xúc xắc, xây dựng địa danh và tranh tài cùng bạn bè 2–4 người ngay trên trình duyệt.">
    <meta class="game-page__metadata" property="og:image" content="<?= htmlspecialchars(($baseUrl !== '' ? $baseUrl : '.') . '/heritage-board.webp', ENT_QUOTES, 'UTF-8') ?>">
    <meta class="game-page__metadata" property="og:image:alt" content="Bàn cờ 3D Hành Trình Di Sản Việt Nam">
    <meta class="game-page__metadata" name="twitter:card" content="summary_large_image">
    <meta class="game-page__metadata" name="twitter:title" content="Hành Trình Di Sản Việt Nam — Game Cờ Tỷ Phú 3D Online">
    <meta class="game-page__metadata" name="twitter:description" content="Tung 2 xúc xắc, sở hữu các danh lam thắng cảnh Việt Nam và chơi cùng bạn bè 2–4 người online.">
    <meta class="game-page__metadata" name="twitter:image" content="<?= htmlspecialchars(($baseUrl !== '' ? $baseUrl : '.') . '/heritage-board.webp', ENT_QUOTES, 'UTF-8') ?>">
    <link class="game-page__favicon" rel="icon" href="./favicon.svg" type="image/svg+xml">
    <link class="game-page__icon" rel="apple-touch-icon" href="./favicon.svg">
    <?php if ($baseUrl !== ''): ?><link class="game-page__canonical" rel="canonical" href="<?= htmlspecialchars($baseUrl . '/', ENT_QUOTES, 'UTF-8') ?>"><meta class="game-page__metadata" property="og:url" content="<?= htmlspecialchars($baseUrl . '/', ENT_QUOTES, 'UTF-8') ?>"><?php endif; ?>
    <title class="game-page__title">Hành Trình Di Sản Việt Nam — Game Cờ Tỷ Phú 3D Online</title>
    <script class="game-page__schema" type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "VideoGame",
        "name": "Hành Trình Di Sản Việt Nam",
        "description": "Game cờ tỷ phú 3D online lấy cảm hứng từ các danh lam thắng cảnh khắp ba miền Việt Nam, hỗ trợ chơi với máy và phòng 2–4 người.",
        "genre": ["Board game", "Strategy"],
        "inLanguage": "vi",
        "playMode": ["SinglePlayer", "MultiPlayer"],
        "applicationCategory": "Game",
        "operatingSystem": "Web Browser"
      }
    </script>
    <script type="module" crossorigin src="./assets/index.js?v=<?= @filemtime(__DIR__ . '/assets/index.js') ?: time() ?>"></script>
    <link rel="stylesheet" crossorigin href="./assets/index.css?v=<?= @filemtime(__DIR__ . '/assets/index.css') ?: time() ?>">
  </head>
  <body class="game-page__body">
    <header class="site-header" id="site-header" hidden>
      <div class="site-header__brand">
        <span class="site-header__mark" aria-hidden="true"><i class="icon" data-lucide="compass"></i></span>
        <div class="site-header__identity">
          <h1 class="site-header__title">Hành Trình Di Sản</h1>
        </div>
      </div>
      <div class="site-header__match">
        <i class="icon site-header__match-icon" data-lucide="flag" aria-hidden="true"></i>
        <span class="site-header__round" id="round"></span>
        <span class="site-header__sep" aria-hidden="true">·</span>
        <span class="site-header__mode" id="mode-label"></span>
        <span class="site-header__sep" id="timer-sep" aria-hidden="true">·</span>
        <span class="site-header__timer" id="match-timer"></span>
      </div>
      <nav class="site-header__tools" aria-label="Công cụ ván chơi">
        <a class="button button--icon" id="game-home" href="#home" aria-label="Trang chủ"><i class="icon" data-lucide="compass" aria-hidden="true"></i></a>
        <button class="button button--header" id="new-game" type="button" aria-label="Ván mới"><i class="icon" data-lucide="plus" aria-hidden="true"></i><span class="button__label">Ván mới</span></button>
        <button class="button button--icon" id="room-open" type="button" aria-label="Phòng LAN / Online" title="Phòng LAN / Online"><i class="icon" data-lucide="users" aria-hidden="true"></i></button>
        <button class="button button--icon" id="settings" type="button" aria-label="Cài đặt" title="Cài đặt"><i class="icon" data-lucide="settings" aria-hidden="true"></i></button>
      </nav>
    </header>
    <main class="portal" id="portal">
      <header class="portal-nav">
        <a class="portal-nav__brand" href="#home"><i class="icon" data-lucide="compass" aria-hidden="true"></i> Hành Trình Di Sản</a>
        <nav class="portal-nav__links" id="portal-links" aria-label="Điều hướng" hidden>
          <a class="portal-nav__link" href="#equipment">Trang bị</a>
          <a class="button" id="portal-account" href="#login">Đăng nhập</a>
        </nav>
      </header>
      <div class="portal-home" id="portal-home" hidden>
      <section class="portal-hero" aria-labelledby="portal-title">
        <div class="portal-hero__copy">
          <p class="portal-hero__eyebrow">Board game Việt Nam</p>
          <h1 class="portal-hero__title" id="portal-title">Hành Trình<br class="portal-hero__break"> <span class="portal-hero__accent">Di Sản</span></h1>
          <p class="portal-hero__text">Từ vịnh Hạ Long đến đảo Phú Quốc, tung xúc xắc và xây bộ sưu tập địa danh của riêng bạn.</p>
          <div class="portal-hero__actions">
            <a class="button button--primary" id="portal-normal" href="#setup"><i class="icon" data-lucide="play" aria-hidden="true"></i> Chơi thường</a>
            <a class="button" id="portal-room" href="#play?room"><i class="icon" data-lucide="users" aria-hidden="true"></i> LAN / Online</a>
            <a class="button" id="portal-resume" href="#play" hidden>Tiếp tục ván</a>
          </div>
        </div>
      </section>
      <section class="portal-explore" aria-label="Hoạt động khác">
        <a class="portal-explore__link" id="portal-wager" href="#wager"><i class="icon portal-explore__icon" data-lucide="coins" aria-hidden="true"></i><span class="portal-explore__label">Cược xu</span><i class="icon portal-explore__arrow" data-lucide="chevron-right" aria-hidden="true"></i></a>
        <a class="portal-explore__link" href="#equipment"><i class="icon portal-explore__icon" data-lucide="dice-5" aria-hidden="true"></i><span class="portal-explore__label">Tủ trang bị</span><i class="icon portal-explore__arrow" data-lucide="chevron-right" aria-hidden="true"></i></a>
      </section>
      </div>
      <p class="portal-auth portal-auth__intro" id="auth-loading" role="status">Đang kiểm tra tài khoản…</p>
      <section class="portal-auth" id="portal-auth" hidden aria-labelledby="auth-title">
        <div class="portal-auth__card">
          <h1 class="portal__title" id="auth-title">Đăng nhập</h1>
          <p class="portal-auth__intro" id="auth-intro"></p>
          <form class="portal-auth__form" id="auth-form">
            <label class="portal-auth__field" id="auth-display-field">Tên hiển thị trong game<input class="portal-auth__input" id="auth-display" name="displayName" required maxlength="32" pattern=".*\S.*" title="Nhập tên hiển thị của bạn" placeholder="Ví dụ: Minh Anh" autocomplete="nickname"></label>
            <label class="portal-auth__field">Tên tài khoản<input class="portal-auth__input" id="auth-name" name="name" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" title="Từ 3 đến 24 chữ không dấu, số hoặc dấu gạch dưới" autocomplete="username"></label>
            <label class="portal-auth__field">Mật khẩu<input class="portal-auth__input" id="auth-password" name="password" type="password" required minlength="8" maxlength="128" autocomplete="current-password"></label>
            <button class="button button--primary" id="auth-submit" type="submit">Đăng nhập</button>
          </form>
          <a class="portal-auth__switch" id="auth-switch" href="#register">Tạo tài khoản</a>
        </div>
      </section>
      <section class="wardrobe" id="portal-equipment" hidden aria-labelledby="equipment-title">
        <header class="wardrobe__header">
          <div class="wardrobe__intro">
            <p class="wardrobe__eyebrow">BỘ SƯU TẬP 3D</p>
            <h1 class="portal__title" id="equipment-title">Tủ trang bị</h1>
            <p class="wardrobe__description" id="wardrobe-description">Nhấn vào từng mô hình để xoay xem 360° và chọn phong cách cho nhân vật, xúc xắc của bạn.</p>
          </div>
          <div class="wardrobe__wallet" id="wardrobe-wallet"></div>
        </header>
        <div class="wardrobe__filters">
          <div class="wardrobe__types" aria-label="Loại trang bị">
            <button class="button wardrobe__type" type="button" id="show-avatars" aria-pressed="true"><i class="icon wardrobe__type-icon" data-lucide="sparkles" aria-hidden="true"></i><span class="wardrobe__type-label">Nhân vật</span><span class="wardrobe__type-count" id="avatar-count">42</span></button>
            <button class="button wardrobe__type" type="button" id="show-dice" aria-pressed="false"><i class="icon wardrobe__type-icon" data-lucide="dice-5" aria-hidden="true"></i><span class="wardrobe__type-label">Xúc xắc</span><span class="wardrobe__type-count" id="dice-count">13</span></button>
            <button class="button wardrobe__type" type="button" id="show-pets" aria-pressed="false"><i class="icon wardrobe__type-icon" data-lucide="star" aria-hidden="true"></i><span class="wardrobe__type-label">Linh thú</span><span class="wardrobe__type-count" id="pet-count">8</span></button>
          </div>
          <div class="wardrobe__themes" id="equipment-themes" role="group" aria-label="Lọc theo chủ đề">
            <button class="wardrobe__theme" type="button" data-theme="" aria-pressed="true">Tất cả</button>
            <button class="wardrobe__theme" type="button" data-theme="Anime" aria-pressed="false">Anime</button>
            <button class="wardrobe__theme" type="button" data-theme="Game" aria-pressed="false">Game</button>
            <button class="wardrobe__theme" type="button" data-theme="Cơ bản" aria-pressed="false">Cơ bản</button>
            <button class="wardrobe__theme" type="button" data-theme="Tương lai" aria-pressed="false">Tương lai</button>
            <button class="wardrobe__theme" type="button" data-theme="Huyền ảo" aria-pressed="false">Huyền ảo</button>
            <button class="wardrobe__theme" type="button" data-theme="Viễn tưởng" aria-pressed="false">Viễn tưởng</button>
          </div>
        </div>
        <section class="wardrobe__sets" aria-labelledby="sets-title">
          <div class="wardrobe__sets-header">
            <h2 class="wardrobe__sets-title" id="sets-title">Thành tựu bộ sưu tập</h2>
            <span class="wardrobe__sets-count" id="sets-count"></span>
          </div>
          <div class="wardrobe__sets-grid" id="collection-sets"></div>
        </section>
        <section class="wardrobe__sets" aria-labelledby="achievements-title">
          <div class="wardrobe__sets-header">
            <h2 class="wardrobe__sets-title" id="achievements-title">Nhiệm vụ thành tựu</h2>
            <span class="wardrobe__sets-count" id="achievements-count"></span>
          </div>
          <div class="wardrobe__sets-grid" id="achievement-list"></div>
        </section>
        <div class="wardrobe__items" id="wardrobe-items"></div>
      </section>
      <dialog class="game-dialog showcase-dialog" id="showcase-dialog" aria-labelledby="showcase-title">
        <div class="showcase-dialog__header">
          <div class="showcase-dialog__badges">
            <span class="showcase-dialog__rank" id="showcase-rank"></span>
            <span class="showcase-dialog__theme" id="showcase-theme"></span>
          </div>
          <button class="button button--icon showcase-dialog__close" type="button" id="showcase-close" aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button>
        </div>
        <div class="showcase-dialog__stage">
          <canvas class="showcase-dialog__canvas" id="showcase-canvas"></canvas>
          <span class="showcase-dialog__hint" id="showcase-hint">Kéo để xoay 360°</span>
        </div>
        <div class="showcase-dialog__footer">
          <h2 class="showcase-dialog__title" id="showcase-title"></h2>
          <div class="showcase-dialog__actions">
            <button class="button showcase-dialog__roll" id="showcase-roll" type="button" hidden><i class="icon showcase-dialog__roll-icon" data-lucide="dice-5" aria-hidden="true"></i><span class="showcase-dialog__roll-label">Tung thử</span></button>
            <button class="button showcase-dialog__action" id="showcase-action" type="button"></button>
          </div>
        </div>
      </dialog>
      <p class="portal__notice" id="portal-notice" role="status"></p>
    </main>
    <main class="game-layout" id="game-layout" hidden>
      <section class="board-view" id="board-view" aria-label="Bàn cờ di sản">
        <div class="board-view__scene" id="scene">
          <canvas class="board-view__canvas" id="board-canvas" aria-hidden="true"></canvas>
          <div class="board-view__markers" id="markers" aria-label="Các ô bàn cờ">
            <div class="board-map">
              <i class="icon board-map__compass" data-lucide="compass" aria-hidden="true"></i>
              <p class="board-map__label">Hành Trình Di Sản</p>
              <p class="board-map__location" id="board-location"></p>
              <p class="board-map__turn" id="board-turn"></p>
            </div>
          </div>
          <div class="board-view__loading" id="scene-status" role="status">Đang dựng bàn cờ…</div>
        </div>
        <p class="board-toast" id="roll-outcome" role="status" aria-live="polite"></p>
        <div class="player-corners" id="players" aria-label="Người chơi"></div>
        <aside class="wallet-3d" id="player-wallet" aria-label="Ví tiền của bạn"></aside>
        <section class="action-dock" aria-label="Hành động lượt chơi">
          <div class="action-dock__info" aria-live="polite" aria-atomic="true">
            <div class="action-dock__status-row">
              <span class="turn-panel__dice" id="dice-score" hidden></span>
              <p class="action-dock__status" id="turn-status"></p>
            </div>
            <p class="action-dock__hint" id="turn-hint"></p>
          </div>
          <div class="action-dock__actions" id="turn-actions"></div>
        </section>
        <div class="camera-controls" id="camera-controls" aria-label="Góc nhìn bàn cờ">
          <button class="button button--icon camera-controls__button" type="button" data-camera="angle" title="Đổi góc nhìn xéo / trên xuống" aria-label="Đổi góc nhìn"><i class="icon" data-lucide="compass" aria-hidden="true"></i></button>
          <button class="button button--icon camera-controls__button" type="button" data-camera="in" title="Phóng to" aria-label="Phóng to"><i class="icon" data-lucide="plus" aria-hidden="true"></i></button>
          <button class="button button--icon camera-controls__button" type="button" data-camera="out" title="Thu nhỏ" aria-label="Thu nhỏ"><i class="icon" data-lucide="minus" aria-hidden="true"></i></button>
          <button class="button button--icon camera-controls__button" type="button" data-camera="reset" title="Đặt lại góc nhìn" aria-label="Đặt lại góc nhìn"><i class="icon" data-lucide="scan" aria-hidden="true"></i></button>
        </div>
      </section>
    </main>
    <dialog class="game-dialog" id="goals-dialog" aria-labelledby="goals-dialog-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="goals-dialog-title">Mục tiêu</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <div class="game-dialog__content">
        <div class="goal-row">
          <div class="goal-row__header">
            <i class="icon goal-row__icon" data-lucide="mountain" aria-hidden="true"></i>
            <span class="goal-row__label">Ghé 3 địa danh</span>
            <span class="goal-row__value" id="mission-count"></span>
          </div>
          <progress class="goal-row__bar" id="mission-progress" max="3" value="0" aria-label="Tiến độ ghé 3 địa danh"></progress>
        </div>
        <div class="goal-row" id="coast-mission">
          <div class="goal-row__header">
            <i class="icon goal-row__icon" data-lucide="compass" aria-hidden="true"></i>
            <span class="goal-row__label" id="coast-name">4 điểm biển</span>
            <span class="goal-row__value" id="coast-count"></span>
          </div>
          <div class="mission__coast" id="coast-tiles"></div>
        </div>
        <div class="goal-tour" id="tour-goals" hidden>
          <p class="goal-tour__text" id="tour-routes"></p>
          <p class="goal-tour__text" id="tour-line"></p>
        </div>
      </div>
    </dialog>
    <dialog class="game-dialog" id="log-dialog" aria-labelledby="log-dialog-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="log-dialog-title">Nhật ký</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <div class="game-dialog__content">
        <ol class="journey-log__list" id="log"></ol>
      </div>
    </dialog>
    <dialog class="game-dialog" id="setup-dialog" aria-labelledby="setup-title">
      <form class="game-dialog__form" id="setup-form">
        <div class="game-dialog__header"><h2 class="game-dialog__title" id="setup-title">Ván mới</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
        <label class="game-dialog__field">Người chơi<select class="game-dialog__select" name="opponent" id="opponent-options"><option class="game-dialog__option" value="bot">Chơi với máy</option></select></label>
        <label class="game-dialog__field" id="difficulty-field">Độ khó của máy<select class="game-dialog__select" name="difficulty" id="difficulty-options"></select></label>
        <label class="game-dialog__field">Luật kết thúc<select class="game-dialog__select" name="mode" id="mode-options"></select></label>
        <label class="game-dialog__field">Tiền trợ cấp ban đầu<select class="game-dialog__select" name="budget" id="budget-options"></select></label>
        <label class="game-dialog__field">Thời gian trận đấu<select class="game-dialog__select" name="duration" id="duration-options"></select></label>
        <label class="game-dialog__field">Chế độ cược coin<select class="game-dialog__select" name="wager" id="wager-options"></select></label>
        <label class="game-dialog__field">Nhân vật của Người chơi 1<select class="game-dialog__select" name="character" id="character-options"></select></label>
        <p class="game-dialog__detail" id="character-skill"></p>
        <label class="game-dialog__check"><input class="game-dialog__checkbox" type="checkbox" name="tour" id="tour-options" checked> Luật Tour · Mua lại và thắng sớm</label>
        <p class="game-dialog__detail" id="replace-save">Bắt đầu ván mới sẽ thay thế ván lưu hiện tại.</p>
        <button class="button button--primary" type="submit"><i class="icon" data-lucide="play" aria-hidden="true"></i> Bắt đầu</button>
      </form>
    </dialog>
    <dialog class="game-dialog room-dialog" id="room-dialog" aria-labelledby="room-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="room-title">Phòng LAN / Online</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <div class="room-dialog__body" id="room-entry">
        <form class="room-dialog__form" id="room-join">
          <label class="game-dialog__field">Mã phòng<input class="game-dialog__select room-dialog__code" id="room-code" required minlength="8" maxlength="8" pattern="[0-9A-Fa-f]{8}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
          <button class="button button--primary" type="submit">Vào phòng</button>
        </form>
        <form class="room-dialog__form" id="room-create">
          <label class="game-dialog__field">Số người<select class="game-dialog__select" name="capacity" id="room-capacity"></select></label>
          <label class="game-dialog__field">Chế độ<select class="game-dialog__select" name="mode" id="room-mode"></select></label>
          <label class="game-dialog__field">Vốn ban đầu<select class="game-dialog__select" name="budget" id="room-budget"></select></label>
          <label class="game-dialog__field">Thời lượng<select class="game-dialog__select" name="duration" id="room-duration"></select></label>
          <label class="game-dialog__check"><input class="game-dialog__checkbox" type="checkbox" name="tour" checked> Luật Tour</label>
          <button class="button" type="submit">Tạo phòng</button>
        </form>
      </div>
      <div class="room-dialog__body" id="room-lobby" hidden>
        <p class="game-dialog__detail" id="room-label"></p>
        <label class="game-dialog__field">Link mời<input class="game-dialog__select" id="room-invite" readonly></label>
        <ul class="room-dialog__seats" id="room-seats"></ul>
        <div class="room-dialog__actions">
          <button class="button" id="room-copy" type="button"><i class="icon" data-lucide="copy" aria-hidden="true"></i> Sao chép link</button>
          <button class="button button--primary" id="room-start" type="button">Bắt đầu</button>
          <button class="button" id="room-leave" type="button">Rời phòng</button>
        </div>
      </div>
      <p class="game-dialog__detail" id="room-status" role="status"></p>
    </dialog>
    <dialog class="game-dialog" id="settings-dialog" aria-labelledby="settings-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="settings-title">Cài đặt</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <label class="game-dialog__field">Âm lượng <input class="game-dialog__range" type="range" id="volume" min="0" max="1" step="0.05"></label>
      <label class="game-dialog__field">Chất lượng 3D<select class="game-dialog__select" id="quality"><option class="game-dialog__option" value="low">Thấp</option><option class="game-dialog__option" value="medium">Trung bình</option><option class="game-dialog__option" value="high">Cao</option></select></label>
      <label class="game-dialog__check"><input class="game-dialog__checkbox" type="checkbox" id="reduced-motion"> Giảm chuyển động</label>
      <label class="game-dialog__check"><input class="game-dialog__checkbox" type="checkbox" id="flat-board"> Dùng bàn cờ 2D</label>
    </dialog>
    <dialog class="game-dialog" id="guide-dialog" aria-labelledby="guide-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="guide-title">Luật chơi</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <ol class="game-dialog__rules">
        <li class="game-dialog__rule">Tung hai xúc xắc, đi theo tổng số nút và nhận 200 vàng khi đi qua Xuất phát.</li>
        <li class="game-dialog__rule">Khi ở trong Nhà tù, bạn có thể dùng Thẻ ra tù (nhận từ ô Cơ hội), đóng tiền bảo lãnh (tính theo vốn đầu vào) hoặc tung 2 xúc xắc: nếu ra đôi giống nhau sẽ được ra tù ngay.</li>
        <li class="game-dialog__rule">Mua địa danh chưa có chủ hoặc bỏ qua. Nếu địa danh của đối thủ, bạn trả phí theo cấp của địa danh.</li>
        <li class="game-dialog__rule">Mua địa danh để cắm cờ cấp 0. Mỗi lượt được nâng cấp một địa danh lên quầy đón khách, nhà nghỉ, khu nghỉ dưỡng rồi khách sạn cấp 4. Các điểm biển chỉ cắm cờ.</li>
        <li class="game-dialog__rule">Sở hữu đủ Vịnh Hạ Long, Biển Mỹ Khê, Vịnh Nha Trang và Đảo Phú Quốc để thắng ngay.</li>
        <li class="game-dialog__rule">Sở hữu trọn một dãy địa danh cùng màu sẽ nhân đôi phí ghé thăm tại các ô trong dãy.</li>
        <li class="game-dialog__rule">Khi bật luật Tour, bạn cũng thắng ngay nếu sở hữu toàn bộ địa danh trên một cạnh bàn cờ (kể cả điểm biển), hoặc sở hữu trọn 3 dãy cùng màu.</li>
        <li class="game-dialog__rule">Trong luật Tour, sau khi trả phí ghé thăm, bạn có thể mua lại địa danh của đối thủ với giá gấp đôi tổng tiền mua và nâng cấp. Địa danh giữ nguyên cấp. Khách sạn cấp 4 được bảo vệ khỏi phá hủy và mua lại.</li>
        <li class="game-dialog__rule">Thẻ hành trình có thể cộng vàng, trừ vàng, tăng danh tiếng hoặc chuyển bạn sang ô khác.</li>
        <li class="game-dialog__rule">Khi hết vòng, điểm bằng vàng trừ nợ, cộng giá trị tài sản và 75 điểm cho mỗi danh tiếng. Ở chế độ loại trực tiếp, người không đủ vàng trả phí sẽ bị loại. Ván kết thúc sớm khi chỉ còn một người.</li>
      </ol>
      <button class="button button--primary game-dialog__practice" id="start-practice" type="button"><i class="icon" data-lucide="play" aria-hidden="true"></i>Chơi thử một lượt</button>
    </dialog>
    <dialog class="game-dialog game-dialog--landmarks" id="landmark-dialog" aria-labelledby="landmark-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="landmark-title">Sổ địa danh</h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <label class="game-dialog__field">Hiển thị<select class="game-dialog__select" id="landmark-filter" autofocus>
        <option class="game-dialog__option" value="all">Tất cả địa danh</option>
        <option class="game-dialog__option" value="mine">Tài sản của người đang lượt</option>
        <option class="game-dialog__option" value="available">Chưa có chủ</option>
      </select></label>
      <p class="landmark-list__progress" id="landmark-progress"></p>
      <div class="game-dialog__content landmark-list" id="landmark-list"></div>
    </dialog>
    <dialog class="game-dialog build-dialog" id="build-dialog" aria-labelledby="build-title">
      <div class="game-dialog__header">
        <div>
          <h2 class="game-dialog__title" id="build-title"></h2>
          <p class="build-dialog__sub" id="build-sub"></p>
        </div>
        <button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button>
      </div>
      <div class="build-grid" id="build-grid"></div>
      <div class="build-dialog__footer">
        <span class="build-dialog__total" id="build-total"></span>
        <button class="button button--primary" type="button" id="build-confirm">Xác nhận</button>
        <button class="button" type="button" id="build-pass" data-action="pass">Bỏ qua</button>
      </div>
    </dialog>
    <dialog class="game-dialog" id="tile-dialog" aria-labelledby="tile-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="tile-title"></h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <div class="game-dialog__content" id="tile-detail"></div>
      <button class="button" id="back-to-landmarks" type="button" hidden><i class="icon" data-lucide="map" aria-hidden="true"></i> Về Sổ địa danh</button>
    </dialog>
    <dialog class="game-dialog" id="result-dialog" aria-labelledby="result-title">
      <div class="game-dialog__header"><h2 class="game-dialog__title" id="result-title"></h2><button class="button button--icon" type="button" data-close aria-label="Đóng" title="Đóng"><i class="icon" data-lucide="x" aria-hidden="true"></i></button></div>
      <div class="game-dialog__content" id="result-detail"></div>
      <button class="button button--primary" id="replay" type="button"><i class="icon" data-lucide="rotate-ccw" aria-hidden="true"></i> Chơi lại</button>
    </dialog>
  </body>
</html>
