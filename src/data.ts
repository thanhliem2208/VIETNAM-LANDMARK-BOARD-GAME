export const routes = [
  { name: 'Dãy Ngọc', color: '#70dfae', material: 0x459e74 },
  { name: 'Dãy Hổ phách', color: '#f6bd70', material: 0xa06e3d },
  { name: 'Dãy Tím', color: '#d6b7ff', material: 0x896dac },
  { name: 'Dãy San hô', color: '#ff9f96', material: 0xaf6662 },
] as const;
export const coast = { name: 'Bộ 4 điểm biển', color: '#83e5ff', material: 0x3c9eb5 };
export const comboMultiplier = 2;

export type Landmark = {
  id: string;
  name: string;
  coast?: true;
  description: string;
  assetKey: 'bay' | 'beach' | 'citadel' | 'highland' | 'market';
  price: number;
  upgrades: readonly [number, number, number, number];
  tolls: readonly [number, number, number, number, number];
};

export const landmarks = {
  halong: { id: 'halong', name: 'Vịnh Hạ Long', coast: true, description: 'Thuyền lướt giữa những đảo đá vôi nhô lên trên mặt vịnh xanh.', assetKey: 'bay', price: 300, upgrades: [120, 160, 220, 0], tolls: [65, 115, 185, 270, 0] },
  hue: { id: 'hue', name: 'Cố đô Huế', description: 'Thành quách, mái ngói và những khu vườn gợi lại dấu ấn kinh đô xưa.', assetKey: 'citadel', price: 340, upgrades: [130, 180, 230, 340], tolls: [75, 130, 205, 295, 440] },
  dalat: { id: 'dalat', name: 'Đà Lạt', description: 'Hồ nước, rừng thông và những ngôi nhà mái dốc giữa cao nguyên.', assetKey: 'highland', price: 320, upgrades: [120, 170, 225, 320], tolls: [70, 120, 195, 280, 415] },
  cairang: { id: 'cairang', name: 'Chợ nổi Cái Răng', description: 'Các ghe chở nông sản tụ họp trên sông vào buổi sớm.', assetKey: 'market', price: 280, upgrades: [110, 150, 210, 280], tolls: [60, 110, 175, 255, 365] },
} satisfies Record<string, Landmark>;

export type Tile = { kind: 'landmark'; landmark: Landmark } | {
  kind: 'start' | 'card' | 'fee' | 'transit' | 'festival' | 'rest';
  name: string;
  amount: number;
  description: string;
};

function property(id: string, name: string, description: string, assetKey: Landmark['assetKey'], price: number, coastal?: true): Tile {
  return { kind: 'landmark', landmark: { id, name, description, assetKey, price, coast: coastal,
    upgrades: [Math.round(price * .35), Math.round(price * .5), Math.round(price * .65), price],
    tolls: [Math.round(price * .22), Math.round(price * .38), Math.round(price * .60), Math.round(price * .86), Math.round(price * 1.3)],
  } };
}

const journeyCard: Tile = { kind: 'card', name: 'Thẻ hành trình', amount: 0, description: 'Rút một thẻ sự kiện.' };

export const board: readonly Tile[] = [
  { kind: 'start', name: 'Xuất phát', amount: 200, description: 'Nhận 200 vàng mỗi khi đi qua ô này.' },
  { kind: 'landmark', landmark: landmarks.halong },
  journeyCard,
  { kind: 'transit', name: 'Ga đường sắt', amount: 80, description: 'Nhận 80 vàng hỗ trợ di chuyển.' },
  { kind: 'landmark', landmark: landmarks.hue },
  { kind: 'fee', name: 'Phí bảo tồn', amount: 100, description: 'Đóng 100 vàng vào quỹ bảo tồn.' },
  journeyCard,
  { kind: 'landmark', landmark: landmarks.dalat },
  { kind: 'festival', name: 'Lễ hội đèn', amount: 120, description: 'Nhận 120 vàng và 1 danh tiếng.' },
  { kind: 'transit', name: 'Bến sông', amount: 80, description: 'Nhận 80 vàng hỗ trợ di chuyển.' },
  { kind: 'landmark', landmark: landmarks.cairang },
  { kind: 'rest', name: 'Trạm nghỉ', amount: 60, description: 'Nhận 60 vàng và kết thúc hành trình của lượt này.' },
  property('mykhe', 'Biển Mỹ Khê', 'Bãi cát dài nhìn về bán đảo Sơn Trà.', 'beach', 330, true),
  property('hoian', 'Phố cổ Hội An', 'Những mái ngói, đèn lồng và dãy phố bên sông Hoài.', 'market', 290),
  property('myson', 'Thánh địa Mỹ Sơn', 'Cụm đền tháp gạch nằm giữa thung lũng.', 'citadel', 270),
  journeyCard,
  { kind: 'rest', name: 'Trạm tiếp sức', amount: 100, description: 'Nhận 100 vàng để tiếp tục hành trình.' },
  property('sapa', 'Sa Pa', 'Thung lũng và ruộng bậc thang dưới dãy Hoàng Liên Sơn.', 'highland', 270),
  property('trangan', 'Tràng An', 'Dòng nước quanh co giữa các dãy núi đá vôi.', 'bay', 290),
  property('hoguom', 'Hồ Gươm', 'Mặt hồ và Tháp Rùa giữa lòng Hà Nội.', 'citadel', 310),
  property('nhatrang', 'Vịnh Nha Trang', 'Những đảo nhỏ nằm ngoài bờ vịnh xanh.', 'beach', 350, true),
  { kind: 'fee', name: 'Phí tu bổ', amount: 110, description: 'Đóng 110 vàng vào quỹ tu bổ.' },
  journeyCard,
  { kind: 'transit', name: 'Ga cao nguyên', amount: 80, description: 'Nhận 80 vàng hỗ trợ di chuyển.' },
  { kind: 'festival', name: 'Hội chợ đêm', amount: 120, description: 'Nhận 120 vàng và 1 danh tiếng.' },
  property('buonmathuot', 'Buôn Ma Thuột', 'Những vườn cà phê và ngôi nhà dài trên cao nguyên.', 'highland', 260),
  property('tayninh', 'Núi Bà Đen', 'Ngọn núi nổi bật giữa đồng bằng Tây Ninh.', 'highland', 280),
  property('saigon', 'Bến Nhà Rồng', 'Công trình bên sông Sài Gòn với mái ngói và đầu rồng.', 'citadel', 300),
  property('phuquoc', 'Đảo Phú Quốc', 'Bãi cát, hàng dừa và làng chài trên đảo.', 'beach', 370, true),
  journeyCard,
  { kind: 'fee', name: 'Phí môi trường', amount: 100, description: 'Đóng 100 vàng vào quỹ môi trường.' },
  { kind: 'rest', name: 'Trạm ven đường', amount: 60, description: 'Nhận 60 vàng để tiếp tục hành trình.' },
];

export const sideLength = board.length / 4;
export const coastTiles = board.flatMap((tile, index) => tile.kind === 'landmark' && tile.landmark.coast ? [index] : []);
export const routeTiles = routes.map((_, side) => board.flatMap((tile, index) =>
  Math.floor(index / sideLength) === side && tile.kind === 'landmark' && !tile.landmark.coast ? [index] : []));
export const landmarkGroups = [...routes.map((route, index) => ({ ...route, tiles: routeTiles[index] })), { ...coast, tiles: coastTiles }];

export function boardPosition(index: number) {
  const offset = index % sideLength;
  switch (Math.floor(index / sideLength)) {
    case 0: return [0, sideLength - offset];
    case 1: return [offset, 0];
    case 2: return [sideLength, offset];
    default: return [sideLength - offset, sideLength];
  }
}

export const tileName = (tile: Tile) => tile.kind === 'landmark' ? tile.landmark.name : tile.name;

export const cards = [
  { name: 'Quỹ hỗ trợ du lịch', description: 'Nhận 150 vàng.', gold: 150 },
  { name: 'Mùa khách mới', description: 'Nhận 100 vàng.', gold: 100 },
  { name: 'Mưa lớn', description: 'Trả 90 vàng để sửa thiết bị.', gold: -90 },
  { name: 'Vé ưu đãi', description: 'Nhận 70 vàng.', gold: 70 },
  { name: 'Bảo trì tuyến đường', description: 'Đóng 110 vàng.', gold: -110 },
  { name: 'Hành trình ra vịnh', description: 'Tiến đến Vịnh Hạ Long và xử lý ô.', goal: 1 },
  { name: 'Đêm hội cung đình', description: 'Tiến đến Cố đô Huế và xử lý ô.', goal: 4 },
  { name: 'Đổi lịch trình', description: 'Tiến đến Trạm nghỉ và xử lý ô.', goal: 11 },
  { name: 'Hội chợ vùng', description: 'Nhận 130 vàng và 1 danh tiếng.', gold: 130, fame: 1 },
  { name: 'Đại sứ môi trường', description: 'Nhận 2 danh tiếng.', fame: 2 },
] as const;

export const modes = {
  quick: { name: 'Ván nhanh', rounds: 12 },
  classic: { name: 'Cổ điển', rounds: 20 },
  elimination: { name: 'Loại trực tiếp', rounds: 28 },
};

export const characters = [
  { name: 'Nhà thám hiểm', color: '#54dab2', description: 'Nhận thêm 60 vàng khi ghé địa danh đầu tiên.' },
  { name: 'Hướng dẫn viên', color: '#f2ad68', description: 'Giảm tối đa 45 vàng cho lần trả phí địa danh đầu tiên.' },
] as const;

export const levels = ['Cắm cờ', 'Quầy đón khách', 'Nhà nghỉ', 'Khu nghỉ dưỡng', 'Khách sạn'] as const;
export const hotelLevel = levels.length - 1;
export const number = new Intl.NumberFormat('vi-VN');
