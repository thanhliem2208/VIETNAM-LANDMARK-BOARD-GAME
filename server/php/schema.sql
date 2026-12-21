CREATE TABLE IF NOT EXISTS heritage_accounts (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(24) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
    display_name VARCHAR(32) NOT NULL,
    password VARCHAR(255) NOT NULL,
    coins BIGINT UNSIGNED NOT NULL,
    avatar VARCHAR(64) NOT NULL DEFAULT 'scout',
    dice VARCHAR(64) NOT NULL DEFAULT 'ivory',
    pet VARCHAR(64) NOT NULL DEFAULT 'pet_pup',
    wins INT UNSIGNED NOT NULL DEFAULT 0,
    matches INT UNSIGNED NOT NULL DEFAULT 0,
    claimed DATE NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS heritage_sessions (
    token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    account_id INT UNSIGNED NOT NULL,
    expires BIGINT NOT NULL,
    INDEX (expires),
    INDEX (account_id, expires),
    FOREIGN KEY (account_id) REFERENCES heritage_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS heritage_unlocks (
    account_id INT UNSIGNED NOT NULL,
    kind ENUM('item','achievement') NOT NULL,
    item VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    PRIMARY KEY (account_id, kind, item),
    FOREIGN KEY (account_id) REFERENCES heritage_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS heritage_limits (
    bucket CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    window_id BIGINT NOT NULL,
    attempts INT UNSIGNED NOT NULL,
    PRIMARY KEY (bucket, window_id),
    INDEX (window_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS heritage_rooms (
    code CHAR(8) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    expires BIGINT NOT NULL,
    state MEDIUMTEXT NOT NULL,
    INDEX (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS heritage_wagers (
    token CHAR(32) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    account_id INT UNSIGNED NOT NULL,
    amount INT UNSIGNED NOT NULL,
    created BIGINT NOT NULL,
    settled TINYINT UNSIGNED NOT NULL DEFAULT 0,
    INDEX (created),
    FOREIGN KEY (account_id) REFERENCES heritage_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB;
