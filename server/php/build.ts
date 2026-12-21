import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { board, budgetTiers, budgets, cards, characters, coastTiles, comboMultiplier, durationTiers, hotelLevel, jailTile, levels, modes, routes, routeTiles, sideLength, stationTiles, utilityTiles, wonderLevel } from '../../src/data.ts';
import { achievements, dailyCoins, equipment, starterItems, wagerTiers, welcomeCoins } from '../../src/equipment.ts';
import { playerCounts } from '../../src/game.ts';

const out = new URL('../../dist-byethost/api/', import.meta.url);
await mkdir(out, { recursive: true });
await Promise.all(['index.php', 'rooms.php', 'game.php', 'accounts.php', 'config.php'].map(file =>
  copyFile(new URL(file, import.meta.url), new URL(file, out)),
));
const tiles = board.map(tile => tile.kind === 'fee' ? { ...tile, feeLabel: tile.name.toLowerCase() } : tile);
const lineTiles = [0, 1, 2, 3].map(side => board.flatMap((tile, index) => tile.kind === 'landmark' && Math.floor(index / sideLength) === side ? [index] : []));
const catalog = { board: tiles, budgetTiers, budgets, cards, characters, coastTiles, comboMultiplier, durationTiers, hotelLevel, jailTile, levels, modes, routes, routeTiles, lineTiles, stationTiles, utilityTiles, wonderLevel, achievements, dailyCoins, equipment, starterItems, wagerTiers, welcomeCoins, playerCounts };
const encoded = Buffer.from(JSON.stringify(catalog)).toString('base64');
await writeFile(new URL('catalog.php', out), ["<?php", "return json_decode(base64_decode('" + encoded + "'), true, 512, JSON_THROW_ON_ERROR);", ''].join(String.fromCharCode(10)));
