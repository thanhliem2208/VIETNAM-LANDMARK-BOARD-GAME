export const ranks = ['D', 'C', 'B', 'A', 'S', 'SS', 'SS+', 'SSS', 'SSS+'] as const;

export const customBuildingRank = 4;

const dieWeightsByRank: readonly (readonly [number, number, number, number, number, number])[] = [
  [1, 1, 1, 1, 1, 1],
  [1, 1, 1.05, 1.1, 1.15, 1.15],
  [1, 1, 1.1, 1.2, 1.3, 1.3],
  [0.95, 1, 1.1, 1.25, 1.4, 1.45],
  [0.85, 0.95, 1.1, 1.35, 1.6, 1.7],
  [0.75, 0.9, 1.05, 1.4, 1.75, 1.9],
  [0.68, 0.82, 1, 1.45, 1.9, 2.1],
  [0.58, 0.72, 0.95, 1.5, 2.1, 2.35],
  [0.48, 0.62, 0.9, 1.5, 2.3, 2.7],
];

export function rollDieByRank(rank: number, sample: () => number) {
  const weights = dieWeightsByRank[Math.max(0, Math.min(dieWeightsByRank.length - 1, Math.round(rank)))];
  const total = weights.reduce((sum, value) => sum + value, 0);
  const target = sample() * total;
  let acc = 0;
  for (let face = 0; face < 6; face++) {
    acc += weights[face];
    if (target < acc) return face + 1;
  }
  return 6;
}

export function highRollChance(rank: number) {
  const weights = dieWeightsByRank[Math.max(0, Math.min(dieWeightsByRank.length - 1, Math.round(rank)))];
  const total = weights.reduce((sum, value) => sum + value, 0);
  return Math.round(((weights[4] + weights[5]) / total) * 100);
}

export const avatars = [
  { id: 'scout', name: 'Nam thám hiểm', theme: 'Cơ bản', rank: 0, price: 0, color: '#5bb68e', form: 'scout' },
  { id: 'guide', name: 'Nữ hướng dẫn', theme: 'Cơ bản', rank: 1, price: 0, color: '#ed8973', form: 'guide' },
  { id: 'fox', name: 'Cáo đỏ', theme: 'Cơ bản', rank: 1, price: 0, color: '#ed9060', form: 'fox' },
  { id: 'rabbit', name: 'Thỏ tuyết', theme: 'Cơ bản', rank: 2, price: 0, color: '#d1c5fb', form: 'rabbit' },
  { id: 'diver', name: 'Thợ lặn', theme: 'Viễn tưởng', rank: 3, price: 300, color: '#50a8b5', form: 'diver' },
  { id: 'pilot', name: 'Phi công Sao Mai', theme: 'Tương lai', rank: 3, price: 450, color: '#fa9858', form: 'pilot' },
  { id: 'automaton', name: 'Robot Neon', theme: 'Tương lai', rank: 3, price: 800, color: '#42d7eb', form: 'robot' },
  { id: 'guardian', name: 'Hộ vệ Ngọc', theme: 'Huyền ảo', rank: 4, price: 1450, color: '#5bd29b', form: 'guardian' },
  { id: 'mage', name: 'Pháp sư Nguyệt', theme: 'Huyền ảo', rank: 4, price: 1550, color: '#a88df9', form: 'mage' },
  { id: 'astronaut', name: 'Du hành Tinh Vân', theme: 'Viễn tưởng', rank: 5, price: 2400, color: '#81a6f5', form: 'astronaut' },
  { id: 'dragon', name: 'Rồng Hỏa Vân', theme: 'Huyền ảo', rank: 8, price: 5600, color: '#f16b59', form: 'dragon' },
  { id: 'oracle', name: 'Kỵ sĩ Hoàng Kim', theme: 'Huyền ảo', rank: 7, price: 4200, color: '#f2c662', form: 'oracle' },
  { id: 'shinobi', name: 'Naruto', theme: 'Anime', rank: 2, price: 550, color: '#f28b3c', form: 'shinobi' },
  { id: 'kunoichi', name: 'Sakura', theme: 'Anime', rank: 1, price: 320, color: '#ef7296', form: 'kunoichi' },
  { id: 'shadow_blade', name: 'Sasuke', theme: 'Anime', rank: 2, price: 580, color: '#6b75d6', form: 'shadow_blade' },
  { id: 'nine_tail', name: 'Naruto Cửu Vĩ', theme: 'Anime', rank: 5, price: 2650, color: '#ff9638', form: 'nine_tail' },
  { id: 'straw_cap', name: 'Luffy', theme: 'Anime', rank: 2, price: 560, color: '#e64c42', form: 'straw_cap' },
  { id: 'cook_kick', name: 'Sanji', theme: 'Anime', rank: 3, price: 880, color: '#f2c652', form: 'cook_kick' },
  { id: 'swordsman', name: 'Zoro', theme: 'Anime', rank: 3, price: 920, color: '#45b877', form: 'swordsman' },
  { id: 'gear_king', name: 'Luffy Gear 5', theme: 'Anime', rank: 6, price: 3400, color: '#d7a8ff', form: 'gear_king' },
  { id: 'ki_fighter', name: 'Son Goku', theme: 'Anime', rank: 3, price: 900, color: '#ff7d3b', form: 'ki_fighter' },
  { id: 'prince_pride', name: 'Vegeta', theme: 'Anime', rank: 3, price: 940, color: '#6380f2', form: 'prince_pride' },
  { id: 'golden_aura', name: 'Son Goku Super Saiyan', theme: 'Anime', rank: 7, price: 4500, color: '#ffe066', form: 'golden_aura' },
  { id: 'goku_kid', name: 'Son Goku Nhỏ', theme: 'Anime', rank: 1, price: 320, color: '#ff9642', form: 'goku_kid' },
  { id: 'namek_sage', name: 'Piccolo', theme: 'Anime', rank: 2, price: 540, color: '#52c77d', form: 'namek_sage' },
  { id: 'ssj_blue', name: 'Son Goku SSJ Blue', theme: 'Anime', rank: 5, price: 2700, color: '#3ec7ff', form: 'ssj_blue' },
  { id: 'ultra_instinct', name: 'Son Goku Ultra Instinct', theme: 'Anime', rank: 8, price: 6800, color: '#dce8ff', form: 'ultra_instinct' },
  { id: 'trunks', name: 'Future Trunks', theme: 'Anime', rank: 3, price: 960, color: '#6c5cd6', form: 'trunks' },
  { id: 'gohan', name: 'Gohan', theme: 'Anime', rank: 2, price: 520, color: '#6b57c4', form: 'gohan' },
  { id: 'gohan_ssj2', name: 'Gohan SSJ2', theme: 'Anime', rank: 5, price: 2600, color: '#ffd954', form: 'gohan_ssj2' },
  { id: 'goten', name: 'Goten', theme: 'Anime', rank: 1, price: 300, color: '#f28038', form: 'goten' },
  { id: 'gotenks', name: 'Gotenks SSJ3', theme: 'Anime', rank: 4, price: 1750, color: '#ffcb47', form: 'gotenks' },
  { id: 'majin_buu', name: 'Majin Buu', theme: 'Anime', rank: 2, price: 560, color: '#f59dc4', form: 'majin_buu' },
  { id: 'frieza', name: 'Frieza', theme: 'Anime', rank: 4, price: 1850, color: '#d8b5f5', form: 'frieza' },
  { id: 'vegeta_blue', name: 'Vegeta SSJ Blue', theme: 'Anime', rank: 5, price: 2650, color: '#39b8ff', form: 'vegeta_blue' },
  { id: 'broly', name: 'Broly', theme: 'Anime', rank: 6, price: 3350, color: '#6ee868', form: 'broly' },
  { id: 'vegito', name: 'Vegito Blue', theme: 'Anime', rank: 8, price: 6500, color: '#45d4ff', form: 'vegito' },
  { id: 'block_miner', name: 'Steve', theme: 'Game', rank: 1, price: 300, color: '#50b5c4', form: 'block_miner' },
  { id: 'plumber_hero', name: 'Mario', theme: 'Game', rank: 2, price: 500, color: '#e34b42', form: 'plumber_hero' },
  { id: 'speed_hog', name: 'Sonic', theme: 'Game', rank: 2, price: 540, color: '#4a88f2', form: 'speed_hog' },
  { id: 'elf_link', name: 'Link', theme: 'Game', rank: 3, price: 920, color: '#4fbf78', form: 'elf_link' },
  { id: 'cyber_hunter', name: 'Cyber Hunter', theme: 'Game', rank: 5, price: 2500, color: '#3ae3d5', form: 'cyber_hunter' },
  { id: 'yuji', name: 'Yuji Itadori', theme: 'Anime', rank: 3, price: 880, color: '#f27885', form: 'yuji' },
  { id: 'gojo', name: 'Satoru Gojo', theme: 'Anime', rank: 6, price: 3200, color: '#78d5ff', form: 'gojo' },
  { id: 'sukuna', name: 'Ryomen Sukuna', theme: 'Anime', rank: 7, price: 4600, color: '#e63e4a', form: 'sukuna' },
  { id: 'tanjiro', name: 'Tanjiro Kamado', theme: 'Anime', rank: 2, price: 560, color: '#45b884', form: 'tanjiro' },
  { id: 'nezuko', name: 'Nezuko Kamado', theme: 'Anime', rank: 3, price: 920, color: '#f59ab8', form: 'nezuko' },
  { id: 'rengoku', name: 'Kyojuro Rengoku', theme: 'Anime', rank: 5, price: 2600, color: '#ff8a38', form: 'rengoku' },
  { id: 'denji', name: 'Denji', theme: 'Anime', rank: 3, price: 940, color: '#ff6f38', form: 'denji' },
  { id: 'makima', name: 'Makima', theme: 'Anime', rank: 5, price: 2650, color: '#e0584c', form: 'makima' },
  { id: 'cloud_ff', name: 'Cloud Strife', theme: 'Game', rank: 3, price: 960, color: '#6b9be8', form: 'cloud_ff' },
  { id: 'kratos', name: 'Kratos', theme: 'Game', rank: 5, price: 2700, color: '#c93838', form: 'kratos' },
  { id: 'wukong', name: 'Tôn Ngộ Không', theme: 'Game', rank: 7, price: 4800, color: '#f2be42', form: 'wukong' },
] as const;

export const diceSkins = [
  { id: 'ivory', name: 'Ngà cổ điển', theme: 'Cơ bản', rank: 0, price: 0, color: '#fff0c9', ink: '#51412b', trim: '#d8b575' },
  { id: 'lacquer', name: 'Sơn mài', theme: 'Cơ bản', rank: 1, price: 250, color: '#772830', ink: '#ffe3a5', trim: '#edb65c' },
  { id: 'jade', name: 'Ngọc lục bảo', theme: 'Huyền ảo', rank: 2, price: 400, color: '#1f7b5f', ink: '#e7ffcb', trim: '#99e2a0' },
  { id: 'arcade', name: 'Pixel Cổ Điển', theme: 'Game', rank: 3, price: 620, color: '#2b325c', ink: '#ffea75', trim: '#ff5e8a' },
  { id: 'circuit', name: 'Mạch lượng tử', theme: 'Tương lai', rank: 3, price: 650, color: '#16334d', ink: '#91f9ff', trim: '#32c8e6' },
  { id: 'nova', name: 'Tân tinh', theme: 'Viễn tưởng', rank: 3, price: 850, color: '#483988', ink: '#f1eaff', trim: '#c9a6ff' },
  { id: 'chakra', name: 'Xúc xắc Chakra', theme: 'Anime', rank: 2, price: 520, color: '#b54a1f', ink: '#ffe994', trim: '#ffad42' },
  { id: 'frost', name: 'Băng vĩnh cửu', theme: 'Huyền ảo', rank: 3, price: 900, color: '#387fa9', ink: '#f4ffff', trim: '#a3f1ff' },
  { id: 'compass_sea', name: 'Log Pose Hải Tặc', theme: 'Anime', rank: 3, price: 950, color: '#1d4d73', ink: '#ffea94', trim: '#e65545' },
  { id: 'sun', name: 'Ấn Mặt Trời', theme: 'Huyền ảo', rank: 5, price: 2200, color: '#c78336', ink: '#fff4b5', trim: '#ffe088' },
  { id: 'dragon_orb', name: 'Ngọc Rồng 7 Sao', theme: 'Anime', rank: 6, price: 3200, color: '#db741f', ink: '#fff2a6', trim: '#ff4f38' },
  { id: 'shenron_gold', name: 'Thần Long Shenron', theme: 'Anime', rank: 8, price: 4800, color: '#1b6b3e', ink: '#fff19c', trim: '#ffbd45' },
  { id: 'sakura_bloom', name: 'Hoa Anh Đào', theme: 'Anime', rank: 1, price: 320, color: '#f5c6d6', ink: '#8f2e52', trim: '#ffe8f0' },
  { id: 'storm_volt', name: 'Lôi Thần', theme: 'Anime', rank: 4, price: 1450, color: '#223a66', ink: '#fff066', trim: '#59c2ff' },
  { id: 'phoenix_ember', name: 'Hỏa Phượng', theme: 'Huyền ảo', rank: 5, price: 2350, color: '#8f211c', ink: '#ffef94', trim: '#ff7d38' },
  { id: 'galaxy_crown', name: 'Thiên Hà Vương Miện', theme: 'Viễn tưởng', rank: 7, price: 4200, color: '#1c1a40', ink: '#d8c2ff', trim: '#ffd875' },
  { id: 'cursed_energy', name: 'Xúc xắc Chú Thuật', theme: 'Anime', rank: 4, price: 1500, color: '#241a38', ink: '#6ef2ff', trim: '#a86bff' },
  { id: 'haori_lacquer', name: 'Xúc xắc Haori', theme: 'Anime', rank: 2, price: 480, color: '#1d4d3e', ink: '#f5b8e2', trim: '#70e0b2' },
  { id: 'chainsaw_blood', name: 'Xúc xắc Răng Cưa', theme: 'Anime', rank: 3, price: 780, color: '#9e2620', ink: '#ffcf59', trim: '#d9dfe6' },
  { id: 'materia_crystal', name: 'Xúc xắc Materia', theme: 'Game', rank: 4, price: 1550, color: '#1b6b59', ink: '#b8ffdf', trim: '#70d9b8' },
  { id: 'void', name: 'Chân trời đen', theme: 'Viễn tưởng', rank: 8, price: 1750, color: '#241e42', ink: '#ffc0ef', trim: '#da72ff' },
] as const;

export const collectionSets = [
  {
    id: 'heritage',
    name: 'Khởi hành Di sản',
    title: 'Nhà Lữ Hành',
    color: '#78dfb3',
    avatars: ['scout', 'guide', 'fox', 'rabbit'],
    dice: ['ivory', 'lacquer'],
    pets: ['pet_pup', 'pet_cat', 'pet_bunny_cloud'],
  },
  {
    id: 'anime_ninja',
    name: 'Naruto',
    title: 'Bậc Thầy Nhẫn Thuật',
    color: '#ff9c42',
    avatars: ['shinobi', 'kunoichi', 'shadow_blade', 'nine_tail'],
    dice: ['chakra', 'sakura_bloom'],
    pets: ['pet_kitsune'],
  },
  {
    id: 'anime_pirate',
    name: 'One Piece',
    title: 'Vua Hải Tặc',
    color: '#f26b5c',
    avatars: ['straw_cap', 'cook_kick', 'swordsman', 'gear_king'],
    dice: ['compass_sea', 'storm_volt'],
    pets: ['pet_corgi'],
  },
  {
    id: 'anime_saiyan',
    name: 'Dragon Ball',
    title: 'Thần Vũ Trụ',
    color: '#ffde6b',
    avatars: [
      'goku_kid', 'ki_fighter', 'namek_sage', 'prince_pride', 'ssj_blue', 'golden_aura', 'ultra_instinct',
      'trunks', 'gohan', 'gohan_ssj2', 'goten', 'gotenks', 'majin_buu', 'frieza', 'vegeta_blue', 'broly', 'vegito',
    ],
    dice: ['dragon_orb', 'shenron_gold'],
    pets: ['pet_thunder', 'pet_shenlong'],
  },
  {
    id: 'game_arena',
    name: 'Game Legends',
    title: 'Huyền Thoại Game',
    color: '#5ec7ff',
    avatars: ['block_miner', 'plumber_hero', 'speed_hog', 'elf_link', 'cyber_hunter'],
    dice: ['arcade', 'circuit'],
    pets: ['pet_slime', 'pet_capybara'],
  },
  {
    id: 'mythic_realm',
    name: 'Thánh Điện Huyền Ảo',
    title: 'Chúa Tể Đa Vũ Trụ',
    color: '#c9a6ff',
    avatars: ['diver', 'pilot', 'automaton', 'guardian', 'mage', 'astronaut', 'dragon', 'oracle'],
    dice: ['jade', 'nova', 'frost', 'sun', 'void', 'phoenix_ember', 'galaxy_crown'],
    pets: ['pet_owl', 'pet_phoenix', 'pet_pegasus', 'pet_bearbrick'],
  },
  {
    id: 'jujutsu_kaisen',
    name: 'Jujutsu Kaisen',
    title: 'Chú Thuật Sư Đặc Cấp',
    color: '#78d5ff',
    avatars: ['yuji', 'gojo', 'sukuna'],
    dice: ['cursed_energy'],
    pets: ['pet_gojo_cat'],
  },
  {
    id: 'demon_slayer',
    name: 'Demon Slayer',
    title: 'Trụ Cột Diệt Quỷ',
    color: '#45b884',
    avatars: ['tanjiro', 'nezuko', 'rengoku'],
    dice: ['haori_lacquer'],
    pets: ['pet_chuntaro'],
  },
  {
    id: 'chainsaw_man',
    name: 'Chainsaw Man',
    title: 'Thợ Săn Quỷ',
    color: '#ff6f38',
    avatars: ['denji', 'makima'],
    dice: ['chainsaw_blood'],
    pets: ['pet_pochita'],
  },
  {
    id: 'wukong_ff',
    name: 'Wukong & Game Icons',
    title: 'Thiên Mệnh Nhân',
    color: '#f2be42',
    avatars: ['cloud_ff', 'kratos', 'wukong'],
    dice: ['materia_crystal'],
    pets: ['pet_chocobo'],
  },
] as const;

export const pets = [
  { id: 'pet_pup', name: 'Cún Bông', theme: 'Cơ bản', rank: 0, price: 0, color: '#e6be8a', petForm: 'pup' },
  { id: 'pet_cat', name: 'Mèo Thần Tài', theme: 'Cơ bản', rank: 1, price: 280, color: '#f7f0df', petForm: 'cat' },
  { id: 'pet_slime', name: 'Slime Ngọc', theme: 'Game', rank: 2, price: 520, color: '#5ce0c6', petForm: 'slime' },
  { id: 'pet_owl', name: 'Cú Ánh Trăng', theme: 'Huyền ảo', rank: 3, price: 880, color: '#a8b8e8', petForm: 'owl' },
  { id: 'pet_kitsune', name: 'Tiểu Hồ Ly', theme: 'Anime', rank: 2, price: 520, color: '#ff9642', petForm: 'kitsune' },
  { id: 'pet_thunder', name: 'Chuột Sấm', theme: 'Anime', rank: 3, price: 880, color: '#ffde59', petForm: 'thunder' },
  { id: 'pet_phoenix', name: 'Phượng Hoàng Lửa', theme: 'Huyền ảo', rank: 5, price: 2450, color: '#ff6842', petForm: 'phoenix' },
  { id: 'pet_shenlong', name: 'Tiểu Thần Long', theme: 'Anime', rank: 7, price: 4200, color: '#45e085', petForm: 'shenlong' },
  { id: 'pet_bearbrick', name: 'Bearbrick Tulip', theme: 'Huyền ảo', rank: 8, price: 4900, color: '#e6dfff', petForm: 'bearbrick' },
  { id: 'pet_bunny_cloud', name: 'Thỏ Mây', theme: 'Cơ bản', rank: 1, price: 320, color: '#f5f2ff', petForm: 'bunny_cloud' },
  { id: 'pet_corgi', name: 'Corgi Hoàng Gia', theme: 'Cơ bản', rank: 2, price: 560, color: '#f0a659', petForm: 'corgi' },
  { id: 'pet_capybara', name: 'Capybara Cam', theme: 'Game', rank: 2, price: 540, color: '#b8885c', petForm: 'capybara' },
  { id: 'pet_pegasus', name: 'Tiểu Kỳ Lân', theme: 'Huyền ảo', rank: 5, price: 2550, color: '#f5f0ff', petForm: 'pegasus' },
  { id: 'pet_gojo_cat', name: 'Mèo Trắng Bịt Mắt', theme: 'Anime', rank: 3, price: 860, color: '#eef4ff', petForm: 'gojo_cat' },
  { id: 'pet_chuntaro', name: 'Chuntaro', theme: 'Anime', rank: 1, price: 300, color: '#ffd954', petForm: 'chuntaro' },
  { id: 'pet_pochita', name: 'Pochita', theme: 'Anime', rank: 2, price: 540, color: '#ff8a38', petForm: 'pochita' },
  { id: 'pet_chocobo', name: 'Chibi Chocobo', theme: 'Game', rank: 2, price: 520, color: '#ffd942', petForm: 'chocobo' },
] as const;

export const equipment = { avatar: avatars, dice: diceSkins, pet: pets };
export type EquipmentKind = keyof typeof equipment;
export type Avatar = typeof avatars[number];
export type DiceSkin = typeof diceSkins[number];
export type Pet = typeof pets[number];
export type CollectionSet = typeof collectionSets[number];
export type Profile = { name: string; displayName?: string; coins: number; daily: boolean; owned: string[]; avatar: string; dice: string; pet: string; wins: number; matches: number; claimedAchievements: string[] };
export const welcomeCoins = 300;
export const dailyCoins = 10;
export const wagerTiers = [0, 50, 100, 200] as const;
export type WagerTier = typeof wagerTiers[number];

export const achievements = [
  { id: 'first_match', name: 'Khởi hành đầu tiên', desc: 'Hoàn thành 1 trận đấu', reward: 20, target: 1, stat: 'matches' },
  { id: 'first_win', name: 'Chiến thắng đầu tay', desc: 'Chiến thắng 1 trận đấu', reward: 40, stat: 'wins', target: 1 },
  { id: 'matches_5', name: 'Lữ khách bền bỉ', desc: 'Hoàn thành 5 trận đấu', reward: 60, stat: 'matches', target: 5 },
  { id: 'win_3', name: 'Nhà vô địch trẻ', desc: 'Chiến thắng 3 trận đấu', reward: 100, stat: 'wins', target: 3 },
  { id: 'collector_8', name: 'Nhà sưu tầm', desc: 'Sở hữu 8 trang bị', reward: 80, stat: 'owned', target: 8 },
  { id: 'win_10', name: 'Vua Di Sản', desc: 'Chiến thắng 10 trận đấu', reward: 250, stat: 'wins', target: 10 },
] as const;
export type Achievement = typeof achievements[number];

export function achievementProgress(item: Achievement, stats: { wins: number; matches: number; owned: number }) {
  const value = item.stat === 'wins' ? stats.wins : item.stat === 'matches' ? stats.matches : stats.owned;
  return { current: Math.min(item.target, value), done: value >= item.target };
}

export const starterItems = [...avatars, ...diceSkins, ...pets].filter(item => !item.price).map(item => item.id);

export type RequirementCheck = { met: boolean; text: string };

export function purchaseRequirement(
  kind: EquipmentKind,
  rank: number,
  owned: readonly string[],
  stats: { wins: number; matches: number } = { wins: 0, matches: 0 },
) {
  if (rank < 5) return null;
  const kindLabel = kind === 'avatar' ? 'nhân vật' : kind === 'dice' ? 'xúc xắc' : 'linh thú';
  const list = equipment[kind];
  const ownedSet = new Set(owned);
  const countAtLeast = (minRank: number) => list.filter(entry => entry.rank >= minRank && ownedSet.has(entry.id)).length;
  const checks: RequirementCheck[] = [];
  if (rank === 5) {
    const have = countAtLeast(3);
    checks.push({ met: have >= 2, text: `2 ${kindLabel} bậc A+ (${Math.min(have, 2)}/2)` });
  } else if (rank === 6) {
    const have = countAtLeast(5);
    checks.push({ met: have >= 1, text: `1 ${kindLabel} bậc SS+ (${Math.min(have, 1)}/1)` });
  } else if (rank === 7) {
    const have = countAtLeast(5);
    checks.push({ met: have >= 2, text: `2 ${kindLabel} bậc SS+ (${Math.min(have, 2)}/2)` });
    checks.push({ met: stats.wins >= 5, text: `Thắng 5 trận (${Math.min(stats.wins, 5)}/5)` });
  } else {
    const have = countAtLeast(7);
    checks.push({ met: have >= 1, text: `1 ${kindLabel} bậc SSS+ (${Math.min(have, 1)}/1)` });
    checks.push({ met: stats.wins >= 15, text: `Thắng 15 trận (${Math.min(stats.wins, 15)}/15)` });
    checks.push({ met: stats.matches >= 25, text: `Chơi 25 trận (${Math.min(stats.matches, 25)}/25)` });
  }
  return {
    met: checks.every(check => check.met),
    checks,
    label: checks.map(check => check.text).join(' · '),
  };
}
