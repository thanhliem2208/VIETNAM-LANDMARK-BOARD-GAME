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
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{REQUEST_FILENAME} !-d',
  'RewriteRule . index.php [L]',
  '<FilesMatch "^heritage-config\\.php$">',
  '  Require all denied',
  '</FilesMatch>',
].join(String.fromCharCode(10)) + String.fromCharCode(10));
const html = await readFile(new URL('../index.html', out), 'utf8');
const php = "<?php header('Cache-Control: no-cache, must-revalidate'); ?>" + String.fromCharCode(10)
  + html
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
