export const routes = [
  { name: 'Nhóm Nâu', color: '#c98a63', material: 0x8a5738 },
  { name: 'Nhóm Lam nhạt', color: '#7dd7f5', material: 0x3b8ea8 },
  { name: 'Nhóm Hồng', color: '#eb93d2', material: 0x9f4f88 },
  { name: 'Nhóm Cam', color: '#f6ad63', material: 0xb86d2a },
  { name: 'Nhóm Đỏ', color: '#f47b7b', material: 0xa63f3f },
  { name: 'Nhóm Vàng', color: '#f7d86c', material: 0xb39128 },
  { name: 'Nhóm Lục', color: '#6fd89c', material: 0x33865b },
  { name: 'Nhóm Lam đậm', color: '#7ca2f8', material: 0x3b5ba8 },
] as const;
export const stationGroup = { name: 'Ga & Bến xe', color: '#b7c7d1', material: 0x566a78 };
export const utilityGroup = { name: 'Tiện ích', color: '#9ee09e', material: 0x4f8a6e };
export const coast = { name: 'Bộ 4 điểm biển', color: '#83e5ff', material: 0x3c9eb5 };
export const comboMultiplier = 2;

export type PropertyCategory = 'property' | 'station' | 'utility';

export type Landmark = {
  id: string;
  name: string;
  category?: PropertyCategory;
  group?: number;
  coast?: true;
  description: string;
  assetKey: 'bay' | 'beach' | 'citadel' | 'highland' | 'market';
  price: number;
  upgrades: readonly [number, number, number, number];
  tolls: readonly [number, number, number, number, number];
};

export const landmarks = {
  halong: { id: 'halong', name: 'Vịnh Hạ Long', group: 1, coast: true, description: 'Thuyền lướt giữa những đảo đá vôi nhô lên trên mặt vịnh xanh.', assetKey: 'bay', price: 200, upgrades: [35, 50, 65, 90], tolls: [28, 56, 105, 165, 250] },
  hue: { id: 'hue', name: 'Cố đô Huế', group: 4, description: 'Thành quách, mái ngói và những khu vườn gợi lại dấu ấn kinh đô xưa.', assetKey: 'citadel', price: 320, upgrades: [55, 80, 100, 145], tolls: [45, 90, 165, 260, 400] },
  dalat: { id: 'dalat', name: 'Đà Lạt', group: 3, description: 'Hồ nước, rừng thông và những ngôi nhà mái dốc giữa cao nguyên.', assetKey: 'highland', price: 260, upgrades: [45, 65, 85, 120], tolls: [36, 72, 135, 215, 325] },
  cairang: { id: 'cairang', name: 'Chợ nổi Cái Răng', group: 0, description: 'Các ghe chở nông sản tụ họp trên sông vào buổi sớm.', assetKey: 'market', price: 120, upgrades: [20, 30, 40, 55], tolls: [18, 35, 62, 98, 150] },
} satisfies Record<string, Landmark>;

export type TileKind = 'start' | 'jail' | 'festival' | 'airport' | 'chance' | 'chest' | 'fee';
export type Tile = { kind: 'landmark'; landmark: Landmark } | {
  kind: TileKind;
  name: string;
  amount: number;
  description: string;
};

function property(id: string, name: string, group: number, description: string, assetKey: Landmark['assetKey'], price: number, coastal?: true): Tile {
  return {
    kind: 'landmark',
    landmark: {
      id,
      name,
      category: 'property',
      group,
      description,
      assetKey,
      price,
      coast: coastal,
      upgrades: [Math.round(price * .18), Math.round(price * .25), Math.round(price * .32), Math.round(price * .45)],
      tolls: [Math.round(price * .14), Math.round(price * .28), Math.round(price * .52), Math.round(price * .82), Math.round(price * 1.25)],
    },
  };
}

function station(id: string, name: string, description: string): Tile {
  return {
    kind: 'landmark',
    landmark: {
      id,
      name,
      category: 'station',
      description,
      assetKey: 'market',
      price: 200,
      upgrades: [0, 0, 0, 0],
      tolls: [50, 100, 200, 400, 400],
    },
  };
}

function utility(id: string, name: string, description: string): Tile {
  return {
    kind: 'landmark',
    landmark: {
      id,
      name,
      category: 'utility',
      description,
      assetKey: 'citadel',
      price: 150,
      upgrades: [0, 0, 0, 0],
      tolls: [40, 100, 100, 100, 100],
    },
  };
}

const chanceTile: Tile = { kind: 'chance', name: 'Cơ hội', amount: 0, description: 'Rút một thẻ Cơ hội.' };
const chestTile: Tile = { kind: 'chest', name: 'Khí vận', amount: 0, description: 'Rút một thẻ Khí vận.' };

export const board: readonly Tile[] = [
  { kind: 'start', name: 'Bắt đầu (GO)', amount: 200, description: 'Nhận 200 vàng mỗi khi đi qua hoặc dừng tại ô này.' },
  { kind: 'landmark', landmark: landmarks.cairang },
  chestTile,
  property('battrang', 'Làng gốm Bát Tràng', 0, 'Làng nghề gốm sứ lâu đời bên sông Hồng.', 'market', 140),
  { kind: 'fee', name: 'Thuế thu nhập', amount: 200, description: 'Đóng 200 vàng thuế thu nhập.' },
  station('gahanoi', 'Ga Hà Nội', 'Đầu mối đường sắt Bắc – Nam tại thủ đô.'),
  { kind: 'landmark', landmark: landmarks.halong },
  chanceTile,
  property('trangan', 'Tràng An', 1, 'Dòng nước quanh co giữa các dãy núi đá vôi.', 'bay', 200),
  property('sapa', 'Sa Pa', 1, 'Thung lũng và ruộng bậc thang dưới dãy Hoàng Liên Sơn.', 'highland', 220),

  { kind: 'jail', name: 'Thăm / Nhà tù', amount: 0, description: 'Chỉ ghé thăm nếu đi tới bình thường. Nếu vào tù, trả 100 vàng hoặc nghỉ 1 lượt để ra.' },
  property('hoian', 'Phố cổ Hội An', 2, 'Những mái ngói, đèn lồng và dãy phố bên sông Hoài.', 'market', 240),
  utility('dien', 'Nhà máy Điện', 'Thu phí tiện ích theo điểm xúc xắc (×10, sở hữu đủ 2 ô ×20).'),
  property('myson', 'Thánh địa Mỹ Sơn', 2, 'Cụm đền tháp gạch nằm giữa thung lũng.', 'citadel', 240),
  property('mykhe', 'Biển Mỹ Khê', 2, 'Bãi cát dài nhìn về bán đảo Sơn Trà.', 'beach', 260, true),
  station('gadanang', 'Ga Đà Nẵng', 'Nhà ga trung tâm của dải đất miền Trung.'),
  property('buonmathuot', 'Buôn Ma Thuột', 3, 'Những vườn cà phê và ngôi nhà dài trên cao nguyên.', 'highland', 260),
  chestTile,
  { kind: 'landmark', landmark: landmarks.dalat },
  property('tayninh', 'Núi Bà Đen', 3, 'Ngọn núi nổi bật giữa đồng bằng Tây Ninh.', 'highland', 280),

  { kind: 'festival', name: 'Lễ hội', amount: 120, description: 'Nhận 120 vàng và 1 danh tiếng. Chọn địa danh của bạn để tổ chức miễn phí. Game tự tính hệ số phí ghé thăm tối đa ×6 đến lượt tiếp theo của bạn.' },
  property('hoguom', 'Hồ Gươm', 4, 'Mặt hồ và Tháp Rùa giữa lòng Hà Nội.', 'citadel', 300),
  chanceTile,
  property('vanmieu', 'Văn Miếu', 4, 'Di tích quốc tử giám cổ kính giữa thủ đô.', 'citadel', 300),
  { kind: 'landmark', landmark: landmarks.hue },
  station('ganhatrang', 'Ga Nha Trang', 'Nhà ga ven biển nhộn nhịp du khách.'),
  property('nhatrang', 'Vịnh Nha Trang', 5, 'Những đảo nhỏ nằm ngoài bờ vịnh xanh.', 'beach', 340, true),
  property('muine', 'Mũi Né', 5, 'Đồi cát bay và bờ biển nắng gió.', 'beach', 340),
  utility('nuoc', 'Nhà máy Nước', 'Thu phí tiện ích theo điểm xúc xắc (×10, sở hữu đủ 2 ô ×20).'),
  property('quynhon', 'Quy Nhơn', 5, 'Thành phố biển yên bình với Eo Gió nổi tiếng.', 'beach', 360),

  { kind: 'airport', name: 'Sân bay', amount: 0, description: 'Bay miễn phí đến một địa danh. Đáp vào ô đối thủ thì trả phí ghé thăm theo luật ô đó. Bay qua Bắt đầu không nhận thưởng.' },
  property('phongnha', 'Phong Nha', 6, 'Kỳ quan hang động giữa rừng núi Quảng Bình.', 'bay', 380),
  property('bana', 'Bà Nà', 6, 'Khu du lịch trên đỉnh núi với Cầu Vàng.', 'highland', 380),
  chestTile,
  property('saigon', 'Bến Nhà Rồng', 6, 'Công trình bên sông Sài Gòn với mái ngói và đầu rồng.', 'citadel', 400),
  station('benxemiendong', 'Bến xe Miền Đông', 'Đầu mối giao thông lớn của khu vực phía Nam.'),
  chanceTile,
  property('condao', 'Côn Đảo', 7, 'Quần đảo hoang sơ với làn nước xanh ngọc.', 'beach', 420),
  { kind: 'fee', name: 'Thuế xa xỉ phẩm', amount: 100, description: 'Đóng 100 vàng thuế xa xỉ phẩm.' },
  property('phuquoc', 'Đảo Phú Quốc', 7, 'Bãi cát, hàng dừa và làng chài trên đảo.', 'beach', 450, true),
];

export const sideLength = board.length / 4;
export const jailTile = board.findIndex(tile => tile.kind === 'jail');
export const coastTiles = board.flatMap((tile, index) => tile.kind === 'landmark' && tile.landmark.coast ? [index] : []);
export const stationTiles = board.flatMap((tile, index) => tile.kind === 'landmark' && tile.landmark.category === 'station' ? [index] : []);
export const utilityTiles = board.flatMap((tile, index) => tile.kind === 'landmark' && tile.landmark.category === 'utility' ? [index] : []);
export const routeTiles = routes.map((_, group) => board.flatMap((tile, index) =>
  tile.kind === 'landmark' && tile.landmark.group === group ? [index] : []));
export const landmarkGroups = [
  ...routes.map((route, index) => ({ ...route, tiles: routeTiles[index] })),
  { ...stationGroup, tiles: stationTiles },
  { ...utilityGroup, tiles: utilityTiles },
];

export function propertyGroupOf(index: number) {
  const tile = board[index];
  if (tile?.kind !== 'landmark') return null;
  if (tile.landmark.category === 'station') return stationGroup;
  if (tile.landmark.category === 'utility') return utilityGroup;
  return tile.landmark.group !== undefined ? routes[tile.landmark.group] : null;
}

export function boardPosition(index: number) {
  const offset = index % sideLength;
  switch (Math.floor(index / sideLength)) {
    case 0: return [sideLength - offset, sideLength];
    case 1: return [0, sideLength - offset];
    case 2: return [offset, 0];
    default: return [sideLength, offset];
  }
}

export const tileName = (tile: Tile) => tile.kind === 'landmark' ? tile.landmark.name : tile.name;

export type CardEntry = { deck: 'chance' | 'chest'; name: string; description: string; gold?: number; fame?: number; goal?: number; jail?: true; jailCard?: true };

export const cards: readonly CardEntry[] = [
  { deck: 'chance', name: 'Cơ hội · Du lịch bội thu', description: 'Nhận 150 vàng.', gold: 150 },
  { deck: 'chance', name: 'Cơ hội · Tiến về Bắt đầu', description: 'Di chuyển đến Bắt đầu (GO) và nhận 200 vàng.', goal: 0 },
  { deck: 'chance', name: 'Cơ hội · Ra Vịnh Hạ Long', description: 'Tiến đến Vịnh Hạ Long và xử lý ô.', goal: 6 },
  { deck: 'chance', name: 'Cơ hội · Đêm hội cung đình', description: 'Tiến đến Cố đô Huế và xử lý ô.', goal: 24 },
  { deck: 'chance', name: 'Cơ hội · Vi phạm nội quy', description: 'Đi thẳng vào Nhà tù.', jail: true },
  { deck: 'chance', name: 'Cơ hội · Vé ưu đãi', description: 'Nhận 80 vàng.', gold: 80 },
  { deck: 'chance', name: 'Cơ hội · Thẻ ra tù miễn phí', description: 'Giữ lại để thoát khỏi Nhà tù bất cứ lúc nào.', jailCard: true },
  { deck: 'chest', name: 'Khí vận · Quỹ cộng đồng', description: 'Nhận 160 vàng.', gold: 160 },
  { deck: 'chest', name: 'Khí vận · Mưa lớn', description: 'Trả 90 vàng để sửa thiết bị.', gold: -90 },
  { deck: 'chest', name: 'Khí vận · Bảo trì tuyến đường', description: 'Đóng 110 vàng.', gold: -110 },
  { deck: 'chest', name: 'Khí vận · Hội chợ vùng', description: 'Nhận 130 vàng và 1 danh tiếng.', gold: 130, fame: 1 },
  { deck: 'chest', name: 'Khí vận · Đại sứ môi trường', description: 'Nhận 2 danh tiếng.', fame: 2 },
  { deck: 'chest', name: 'Khí vận · Thưởng lễ hội', description: 'Nhận 100 vàng.', gold: 100 },
];

export const modes = {
  quick: { name: 'Ván thường', rounds: 12 },
  classic: { name: 'Cổ điển', rounds: 20 },
  elimination: { name: 'Loại trực tiếp', rounds: 28 },
};

export const budgets = {
  2: { name: '2 triệu', start: 2_000_000, scale: 1_000 },
  5: { name: '5 triệu', start: 5_000_000, scale: 2_500 },
  10: { name: '10 triệu', start: 10_000_000, scale: 5_000 },
} as const;
export type BudgetTier = keyof typeof budgets;
export const budgetTiers = [2, 5, 10] as const;

export const matchDurations = {
  30: '30 phút',
  45: '45 phút',
  60: '1 tiếng',
} as const;
export type MatchDuration = keyof typeof matchDurations;
export const durationTiers = [30, 45, 60] as const;

export const characters = [
  { name: 'Nhà thám hiểm', color: '#b81224', description: 'Nhận thêm 60 vàng khi ghé địa danh đầu tiên.' },
  { name: 'Hướng dẫn viên', color: '#0d47a1', description: 'Giảm tối đa 45 vàng cho lần trả phí địa danh đầu tiên.' },
] as const;

export const levels = ['Cắm cờ', 'Quầy đón khách', 'Nhà nghỉ', 'Khu nghỉ dưỡng', 'Khách sạn', 'Kỳ quan'] as const;
export const hotelLevel = 4;
export const wonderLevel = 5;
export const number = new Intl.NumberFormat('vi-VN');
