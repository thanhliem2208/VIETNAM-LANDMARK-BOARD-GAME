import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { board, budgetTiers, budgets, cards, characters, coastTiles, comboMultiplier, durationTiers, hotelLevel, jailTile, levels, modes, routes, routeTiles, sideLength, stationTiles, utilityTiles, wonderLevel } from '../../src/data.ts';
import { achievements, dailyCoins, equipment, starterItems, wagerTiers, welcomeCoins } from '../../src/equipment.ts';
import { playerCounts } from '../../src/game.ts';

const target = process.argv[2] ?? 'dist-byethost';
const out = new URL('../../' + target.replace(/^[/\\]+|[/\\]+$/g, '') + '/api/', import.meta.url);
await mkdir(out, { recursive: true });
await Promise.all(['index.php', 'rooms.php', 'game.php', 'accounts.php', 'config.php'].map(file =>
  copyFile(new URL(file, import.meta.url), new URL(file, out)),
));
await copyFile(new URL('schema.sql', import.meta.url), new URL('../schema.sql', out));
await writeFile(new URL('../.htaccess', out), [
  'DirectoryIndex index.php index.html',
  'RewriteEngine On',
  'RewriteRule ^sitemap\\.xml$ sitemap.php [L]',
  'RewriteRule ^robots\\.txt$ robots.php [L]',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{REQUEST_FILENAME} !-d',
  'RewriteRule . index.php [L]',
  '<FilesMatch "^heritage-config\\.php$">',
  '  Require all denied',
  '</FilesMatch>',
].join(String.fromCharCode(10)) + String.fromCharCode(10));
await writeFile(new URL('../sitemap.php', out), [
  '<?php',
  "header('Content-Type: application/xml; charset=UTF-8');",
  "$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';",
  "$host = $_SERVER['HTTP_HOST'] ?? 'localhost';",
  "$dir = rtrim(str_replace('\\\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');",
  "$base = $scheme . '://' . $host . $dir;",
  "$lastmod = date('Y-m-d', @filemtime(__DIR__ . '/index.php') ?: time());",
  "echo '<?xml version=\"1.0\" encoding=\"UTF-8\"?>' . \"\\n\";",
  '?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  '  <url>',
  '    <loc><?= htmlspecialchars($base . \'/\', ENT_XML1 | ENT_QUOTES, \'UTF-8\') ?></loc>',
  '    <lastmod><?= $lastmod ?></lastmod>',
  '    <changefreq>weekly</changefreq>',
  '    <priority>1.0</priority>',
  '  </url>',
  '</urlset>',
].join(String.fromCharCode(10)) + String.fromCharCode(10));
await writeFile(new URL('../robots.php', out), [
  '<?php',
  "header('Content-Type: text/plain; charset=UTF-8');",
  "$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';",
  "$host = $_SERVER['HTTP_HOST'] ?? 'localhost';",
  "$dir = rtrim(str_replace('\\\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');",
  "$base = $scheme . '://' . $host . $dir;",
  "echo \"User-agent: *\\n\";",
  "echo \"Allow: /\\n\";",
  "echo \"Disallow: /api/\\n\";",
  "echo \"Disallow: /schema.sql\\n\";",
  "echo \"Sitemap: \" . $base . \"/sitemap.xml\\n\";",
].join(String.fromCharCode(10)) + String.fromCharCode(10));
const html = await readFile(new URL('../index.html', out), 'utf8');
const php = "<?php header('Cache-Control: no-cache, must-revalidate'); $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http'; $host = $_SERVER['HTTP_HOST'] ?? ''; $baseUrl = $host !== '' ? $scheme . '://' . $host . rtrim(str_replace('\\\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/') : ''; ?>" + String.fromCharCode(10)
  + html
    .replace('content="./heritage-board.webp"', `content="<?= htmlspecialchars(($baseUrl !== '' ? $baseUrl : '.') . '/heritage-board.webp', ENT_QUOTES, 'UTF-8') ?>"`)
    .replace('content="./heritage-board.webp"', `content="<?= htmlspecialchars(($baseUrl !== '' ? $baseUrl : '.') . '/heritage-board.webp', ENT_QUOTES, 'UTF-8') ?>"`)
    .replace('<title class="game-page__title">', `<?php if ($baseUrl !== ''): ?><link class="game-page__canonical" rel="canonical" href="<?= htmlspecialchars($baseUrl . '/', ENT_QUOTES, 'UTF-8') ?>"><meta class="game-page__metadata" property="og:url" content="<?= htmlspecialchars($baseUrl . '/', ENT_QUOTES, 'UTF-8') ?>"><?php endif; ?>` + String.fromCharCode(10) + '    <title class="game-page__title">')
    .replace('src="./assets/index.js"', `src="./assets/index.js?v=<?= @filemtime(__DIR__ . '/assets/index.js') ?: time() ?>"`)
    .replace('href="./assets/index.css"', `href="./assets/index.css?v=<?= @filemtime(__DIR__ . '/assets/index.css') ?: time() ?>"`);
await writeFile(new URL('../index.php', out), php);
await writeFile(new URL('../INSTALL.txt', out), [
  '1. Import schema.sql into the MySQL database.',
  '2. Edit api/config.php with the MySQL host, database, username and password.',
  '3. Upload every file and folder in this directory into htdocs/.',
  '4. Open index.html through the domain. No Node.js or build command is required on the host.',
].join(String.fromCharCode(10)) + String.fromCharCode(10));
const tiles = board.map(tile => tile.kind === 'fee' ? { ...tile, feeLabel: tile.name.toLowerCase() } : tile);
const lineTiles = [0, 1, 2, 3].map(side => board.flatMap((tile, index) => tile.kind === 'landmark' && Math.floor(index / sideLength) === side ? [index] : []));
const catalog = { board: tiles, budgetTiers, budgets, cards, characters, coastTiles, comboMultiplier, durationTiers, hotelLevel, jailTile, levels, modes, routes, routeTiles, lineTiles, stationTiles, utilityTiles, wonderLevel, achievements, dailyCoins, equipment, starterItems, wagerTiers, welcomeCoins, playerCounts };
const encoded = Buffer.from(JSON.stringify(catalog)).toString('base64');
await writeFile(new URL('catalog.php', out), ["<?php", "return json_decode(base64_decode('" + encoded + "'), true, 512, JSON_THROW_ON_ERROR);", ''].join(String.fromCharCode(10)));
