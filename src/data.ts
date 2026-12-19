export const regions = {
  north: { name: 'Miền Bắc', color: '#65dfbd', material: 0x459e74 },
  central: { name: 'Miền Trung', color: '#f4ad60', material: 0xa06e3d },
  highland: { name: 'Tây Nguyên', color: '#a4cfed', material: 0x537d8a },
  south: { name: 'Miền Nam', color: '#f79890', material: 0xaf6662 },
};

export type Landmark = {
  id: string;
  name: string;
  region: keyof typeof regions;
  description: string;
  assetKey: 'bay' | 'citadel' | 'highland' | 'market';
  price: number;
  upgrades: readonly [number, number, number];
  tolls: readonly [number, number, number, number];
};

export const landmarks = {
  halong: { id: 'halong', name: 'Vịnh Hạ Long', region: 'north', description: 'Thuyền lướt giữa những đảo đá vôi nhô lên trên mặt vịnh xanh.', assetKey: 'bay', price: 300, upgrades: [120, 160, 220], tolls: [65, 115, 185, 270] },
  hue: { id: 'hue', name: 'Cố đô Huế', region: 'central', description: 'Thành quách, mái ngói và những khu vườn gợi lại dấu ấn kinh đô xưa.', assetKey: 'citadel', price: 340, upgrades: [130, 180, 230], tolls: [75, 130, 205, 295] },
  dalat: { id: 'dalat', name: 'Đà Lạt', region: 'highland', description: 'Hồ nước, rừng thông và những ngôi nhà mái dốc giữa cao nguyên.', assetKey: 'highland', price: 320, upgrades: [120, 170, 225], tolls: [70, 120, 195, 280] },
  cairang: { id: 'cairang', name: 'Chợ nổi Cái Răng', region: 'south', description: 'Các ghe chở nông sản tụ họp trên sông vào buổi sớm.', assetKey: 'market', price: 280, upgrades: [110, 150, 210], tolls: [60, 110, 175, 255] },
} satisfies Record<string, Landmark>;

export type Tile = { kind: 'landmark'; landmark: Landmark } | {
  kind: 'start' | 'card' | 'fee' | 'transit' | 'festival' | 'rest';
  name: string;
  amount: number;
  description: string;
};

export const board: readonly Tile[] = [
  { kind: 'start', name: 'Xuất phát', amount: 200, description: 'Nhận 200 vàng mỗi khi đi qua ô này.' },
  { kind: 'landmark', landmark: landmarks.halong },
  { kind: 'card', name: 'Thẻ hành trình', amount: 0, description: 'Rút một thẻ sự kiện.' },
  { kind: 'transit', name: 'Ga đường sắt', amount: 80, description: 'Nhận 80 vàng hỗ trợ di chuyển.' },
  { kind: 'landmark', landmark: landmarks.hue },
  { kind: 'fee', name: 'Phí bảo tồn', amount: 100, description: 'Đóng 100 vàng vào quỹ bảo tồn.' },
  { kind: 'card', name: 'Thẻ hành trình', amount: 0, description: 'Rút một thẻ sự kiện.' },
  { kind: 'landmark', landmark: landmarks.dalat },
  { kind: 'festival', name: 'Lễ hội vùng', amount: 120, description: 'Nhận 120 vàng và 1 danh tiếng.' },
  { kind: 'transit', name: 'Bến sông', amount: 80, description: 'Nhận 80 vàng hỗ trợ di chuyển.' },
  { kind: 'landmark', landmark: landmarks.cairang },
  { kind: 'rest', name: 'Trạm nghỉ', amount: 60, description: 'Nhận 60 vàng và kết thúc hành trình của lượt này.' },
];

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
  quick: { name: 'Ván nhanh', rounds: 8 },
  classic: { name: 'Cổ điển', rounds: 12 },
  elimination: { name: 'Loại trực tiếp', rounds: 16 },
};

export const characters = [
  { name: 'Nhà thám hiểm', color: '#54dab2', description: 'Nhận thêm 60 vàng khi ghé địa danh đầu tiên.' },
  { name: 'Hướng dẫn viên', color: '#f2ad68', description: 'Giảm tối đa 45 vàng cho lần trả phí địa danh đầu tiên.' },
] as const;

export const levels = ['Nguyên bản', 'Trung tâm thông tin', 'Dịch vụ du lịch xanh', 'Trung tâm trải nghiệm văn hóa'];
export const number = new Intl.NumberFormat('vi-VN');
