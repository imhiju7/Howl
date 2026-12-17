import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================================
// MÔ PHỎNG KIẾN TRÚC & NỘI THẤT 3D (PBR ARCHVIZ EDITION)
// Kích thước bản vẽ: 16.250 × 11.000 mm (cả bồn hoa trước: 16.850 × 11.000 mm)
// Hệ tọa độ Three.js (1 đơn vị = 1 mét):
//   X: Sau (-X, mmX=0 Sân phơi)  --->  Trước (+X, mmX=16250 Mặt tiền + 600 Bồn hoa)
//   Z: Bắc/Trên bản vẽ (-Z, mmZ=0) ---> Nam/Dưới bản vẽ (+Z, mmZ=11000)
//   Y: Độ cao (cos ±0.000 tại Y = 0; sân trước tại Y = -0.45m; Hè tại Y = -0.02m)
// ============================================================================

const CX_MM = 8125;
const CZ_MM = 5500;
const toX = (mm) => (mm - CX_MM) / 1000;
const toZ = (mm) => (mm - CZ_MM) / 1000;

const WALL_H = 3.32;
const WIN_SILL = 0.78;
const WIN_TOP = 2.22;

// ===================== DỮ LIỆU THÔNG SỐ & 13 KHÔNG GIAN =====================
const PROJECT_SPECS = {
  type: 'Nhà vườn 1 tầng hệ Mái Nhật hiện đại',
  footprint: '16.250 × 11.000 mm (kèm bồn hoa trước: 16.850 × 11.000 mm)',
  builtArea: '178.8 m²',
  ceilingHeight: '3.650 – 3.850 mm',
  roofPitch: 'Hệ Mái Nhật dốc 26° · Ngói sóng tráng men xanh than',
  scale: 'Tỷ lệ gốc 1/100',
};

const ROOMS = [
  {
    id: 'khach',
    name: 'Phòng Khách',
    group: 'Không gian Sinh hoạt chung',
    category: 'living',
    color: '#38bdf8',
    area: 25.6,
    dims: '6.100 × 4.000 mm',
    elev: '±0.000',
    floorMat: 'Gạch Porcelain vân đá kem bóng 800×800',
    bounds: [8450, 14550, 3500, 7500],
    desc: 'Không gian trung tâm kết nối trực tiếp từ sảnh chính cửa 4 cánh vòm cong, liên thông với Phòng Thờ và khu Bếp + Ăn qua hệ lam kệ gỗ trang trí.',
    furniture: ['Sofa băng dài 3 chỗ nệm bo góc', 'Bàn trà gỗ sồi mặt đá & thảm dệt', '2 Ghế đơn thư giãn', 'Kệ Tivi gỗ óc chó + Smart TV 65"', 'Hệ lam gỗ ngăn phòng', 'Rèm vải xếp ly 2 lớp & Cây xanh'],
    camOffset: [-3.8, 4.6, 3.1],
  },
  {
    id: 'tho',
    name: 'Phòng Thờ',
    group: 'Không gian Sinh hoạt chung',
    category: 'altar',
    color: '#ef4444',
    area: 11.3,
    dims: '3.600 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ sồi tự nhiên ghép thanh ấm',
    bounds: [10950, 14550, 7650, 10800],
    desc: 'Không gian thờ tự trang nghiêm đặt tại mặt tiền cánh trái, án gian hướng thẳng ra mặt tiền thoáng đãng sau lớp vách vòm bo cong chắn nắng.',
    furniture: ['Án gian thờ gỗ gụ chạm truyền thống', 'Bàn cơm cúng đồng bộ', 'Bộ đỉnh đồng, bát hương & lục bình', 'Vách hậu gỗ ốp trang nghiêm', 'Cửa sổ vòm 2 cánh ra hiên trước'],
    camOffset: [2.2, 4.3, -2.5],
  },
  {
    id: 'bep',
    name: 'Phòng Bếp + Ăn',
    group: 'Không gian Sinh hoạt chung',
    category: 'living',
    color: '#0ea5e9',
    area: 26.4,
    dims: '6.600 × 4.000 mm',
    elev: '±0.000',
    floorMat: 'Gạch Porcelain vân đá kem bóng 800×800',
    bounds: [1550, 8150, 3500, 7500],
    desc: 'Hệ bếp chữ L bố trí chuẩn tam giác công năng (Tủ lạnh - Chậu rửa - Bếp nấu - Máy lọc nước), trung tâm là bàn ăn gỗ lớn 8 ghế kèm đèn thả ấm cúng.',
    furniture: ['Bàn ăn gỗ sồi nguyên khối 8 ghế tựa', 'Hệ tủ bếp chữ L trên & dưới mặt đá trắng', 'Bếp từ âm 4 vùng nấu + Máy hút mùi', 'Chậu rửa đôi Inox 304 + Vòi cổ ngỗng', 'Tủ lạnh Side-by-Side', 'Máy lọc nước đứng & Bộ 3 đèn thả'],
    camOffset: [3.5, 4.8, 3.1],
  },
  {
    id: 'he',
    name: 'Hè & Sảnh Chính',
    group: 'Không gian Sinh hoạt chung',
    category: 'living',
    color: '#60a5fa',
    area: 14.3,
    dims: '1.300 × 10.600 mm',
    elev: '-0.020',
    floorMat: 'Đá Granite tự nhiên & Gạch chống trượt',
    bounds: [14750, 16250, 200, 10800],
    desc: 'Hành lang hiên mặt tiền sâu 1.3m kết hợp bậc tam cấp đá trắng, 2 trụ chính ốp gạch thẻ xám gắn đèn hắt sáng 2 chiều, khung vòm cong và ô cửa tròn nghệ thuật.',
    furniture: ['Bậc tam cấp đá Granite 3 bậc', '2 Trụ sảnh ốp gạch thẻ xám + Đèn hắt 2 chiều', 'Khung vòm mặt tiền & Ô cửa tròn Ø2.32m', '2 Bồn hoa đá chẻ 600mm trồng cây cảnh'],
    camOffset: [6.8, 3.1, 0.2],
  },
  {
    id: 'pn1',
    name: 'Phòng Ngủ 1 (Master)',
    group: 'Khối 5 Phòng Ngủ',
    category: 'bed',
    color: '#f59e0b',
    area: 12.6,
    dims: '4.000 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ vân sồi tự nhiên',
    bounds: [10550, 14550, 200, 3350],
    desc: 'Phòng ngủ lớn phía mặt tiền cánh phải, sở hữu tầm nhìn đặc trưng qua hệ cửa kính vòm nhìn xuyên qua ô tường tròn nghệ thuật ra sân vườn.',
    furniture: ['Giường đôi 1.8 × 2.0m bọc đầu giường', 'Hệ tủ quần áo 4 cánh dài 2.9m', 'Bàn trang điểm / làm việc + Ghế đôn', 'Táp đầu giường + Đèn ngủ ánh vàng', 'Tranh treo tường & Rèm 2 lớp'],
    camOffset: [-2.4, 4.4, 2.8],
  },
  {
    id: 'pn2',
    name: 'Phòng Ngủ 2',
    group: 'Khối 5 Phòng Ngủ',
    category: 'bed',
    color: '#fbbf24',
    area: 11.0,
    dims: '3.500 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ vân sồi tự nhiên',
    bounds: [6900, 10400, 200, 3350],
    desc: 'Phòng ngủ dãy Bắc tiếp giáp phòng khách, có cửa sổ mở ra hành lang sân vườn bên hông đón sáng và gió tự nhiên.',
    furniture: ['Giường đôi 1.8 × 2.0m', 'Tủ quần áo gỗ cánh phẳng', 'Bàn làm việc + Ghế đôn bọc nệm', 'Cửa sổ kính & Tranh đầu giường'],
    camOffset: [0.5, 4.4, 3.0],
  },
  {
    id: 'pn3',
    name: 'Phòng Ngủ 3',
    group: 'Khối 5 Phòng Ngủ',
    category: 'bed',
    color: '#f59e0b',
    area: 11.2,
    dims: '3.550 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ vân sồi tự nhiên',
    bounds: [3200, 6750, 200, 3350],
    desc: 'Phòng ngủ yên tĩnh phía sau dãy Bắc, thuận tiện kết nối khu bếp ăn và khu vệ sinh.',
    furniture: ['Giường đôi 1.8 × 2.0m', 'Tủ quần áo gỗ', 'Bàn làm việc + Ghế đôn', 'Chậu cây xanh góc phòng'],
    camOffset: [1.5, 4.4, 3.0],
  },
  {
    id: 'pn4',
    name: 'Phòng Ngủ 4',
    group: 'Khối 5 Phòng Ngủ',
    category: 'bed',
    color: '#d97706',
    area: 12.3,
    dims: '3.900 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ vân sồi tự nhiên',
    bounds: [6900, 10800, 7650, 10800],
    desc: 'Phòng ngủ rộng dãy Nam nằm giữa Phòng Thờ và Phòng Ngủ 5, bố trí đầy đủ nội thất tiện nghi và cửa sổ thoáng bên hông.',
    furniture: ['Giường đôi 1.8 × 2.0m', 'Tủ quần áo lớn', 'Bàn làm việc / trang điểm + Ghế đôn', 'Táp đầu giường + Đèn ngủ'],
    camOffset: [0.5, 4.4, -3.0],
  },
  {
    id: 'pn5',
    name: 'Phòng Ngủ 5',
    group: 'Khối 5 Phòng Ngủ',
    category: 'bed',
    color: '#f59e0b',
    area: 11.2,
    dims: '3.550 × 3.150 mm',
    elev: '±0.000',
    floorMat: 'Sàn gỗ vân sồi tự nhiên',
    bounds: [3200, 6750, 7650, 10800],
    desc: 'Phòng ngủ dãy Nam kế cận khu tắm & lavabo chung, thông thoáng với cửa sổ mở ra sân vườn hướng Nam.',
    furniture: ['Giường đôi 1.8 × 2.0m', 'Tủ quần áo gỗ', 'Bàn học + Ghế đôn', 'Chậu cây xanh nội thất'],
    camOffset: [1.5, 4.4, -3.0],
  },
  {
    id: 'wc2',
    name: 'Phòng WC 2',
    group: 'Khối Vệ sinh & Sân phơi',
    category: 'wet',
    color: '#10b981',
    area: 4.7,
    dims: '1.500 × 3.150 mm',
    elev: '-0.030',
    floorMat: 'Gạch Ceramic nhám chống trơn 300×600',
    bounds: [1550, 3050, 200, 3350],
    desc: 'Phòng tắm & vệ sinh khép kín đầy đủ chức năng phía Tây Bắc, có vách kính tắm đứng và ô cửa thông gió tự nhiên.',
    furniture: ['Bồn cầu sứ liền khối', 'Lavabo bàn đá + Gương soi', 'Vách kính tắm đứng & Sen cây'],
    camOffset: [2.2, 4.2, 2.2],
  },
  {
    id: 'tam',
    name: 'Phòng Tắm & Lavabo ngoài',
    group: 'Khối Vệ sinh & Sân phơi',
    category: 'wet',
    color: '#14b8a6',
    area: 3.4,
    dims: '1.500 × 2.250 mm',
    elev: '-0.030',
    floorMat: 'Gạch Ceramic nhám chống trơn',
    bounds: [1550, 3050, 7650, 10800],
    desc: 'Thiết kế tách biệt thông minh: bàn đá Lavabo đặt tại sảnh đệm bên ngoài, phòng tắm riêng bên trong giúp nhiều người sử dụng đồng thời.',
    furniture: ['Bàn đá Lavabo sảnh ngoài + Gương LED', 'Sen tắm cây nóng lạnh', 'Ô thoáng hướng Nam'],
    camOffset: [2.4, 4.2, -2.4],
  },
  {
    id: 'wc1',
    name: 'Phòng WC 1',
    group: 'Khối Vệ sinh & Sân phơi',
    category: 'wet',
    color: '#059669',
    area: 2.4,
    dims: '1.200 × 2.050 mm',
    elev: '-0.030',
    floorMat: 'Gạch Ceramic nhám chống trơn',
    bounds: [200, 1400, 8580, 10800],
    desc: 'Phòng vệ sinh độc lập cạnh Phòng Tắm ở góc Tây Nam, khô ráo và thuận tiện.',
    furniture: ['Bồn cầu sứ liền khối', 'Vòi xịt & Phụ kiện Inox', 'Ô thoáng lấy sáng'],
    camOffset: [2.6, 4.2, -2.4],
  },
  {
    id: 'sanphoi',
    name: 'Sân Phơi & Giặt',
    group: 'Khối Vệ sinh & Sân phơi',
    category: 'wet',
    color: '#34d399',
    area: 8.5,
    dims: '1.350 × 6.310 mm',
    elev: '-0.050',
    floorMat: 'Gạch lát sân chống trơn 400×400',
    bounds: [0, 1350, 200, 6310],
    desc: 'Khu giặt phơi phía sau nhà kết nối trực tiếp từ sảnh đệm bếp qua cửa hậu (có má cửa 110mm mở áp sát tường bếp), thông thoáng tự nhiên.',
    furniture: ['Máy giặt cửa trước lồng ngang', 'Giàn phơi quần áo Inox', 'Bậc tam cấp lối ra sân Bắc'],
    camOffset: [-3.5, 4.2, 1.5],
  },
];

// ===================== KHỞI TẠO THREE.JS RENDERER (PBR + STENCIL CAP) =====================
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  stencil: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#c6ddf2', 0.0085);

const camera = new THREE.PerspectiveCamera(27, window.innerWidth / window.innerHeight, 0.15, 380);
camera.position.set(27.5, 13.2, 18.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.488;
controls.minDistance = 4.2;
controls.maxDistance = 85;
controls.target.set(0.6, 1.5, 0);

// Mặt phẳng cắt tường động cho chế độ "Tường thấp (1.18m)"
const wallClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10.0);
let targetClipHeight = 10.0;

// ===================== BẦU TRỜI VÒM 3D & MÔI TRƯỜNG PHẢN XẠ PBR (IBL) =====================
const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();

function makeSkyTexture(topHex, midHex, horizonHex, groundHex, cloudAlpha = 0.26) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const g = cv.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, cv.height);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.34, midHex);
  grad.addColorStop(0.50, horizonHex);
  grad.addColorStop(0.53, groundHex);
  grad.addColorStop(1.0, '#2a3328');
  g.fillStyle = grad;
  g.fillRect(0, 0, cv.width, cv.height);

  // Vầng mây mềm tự nhiên ở chân trời
  if (cloudAlpha > 0) {
    for (let i = 0; i < 65; i++) {
      const cx = (i * 197) % cv.width;
      const cy = 95 + ((i * 89) % 135);
      const rx = 55 + ((i * 53) % 110);
      const ry = 14 + ((i * 29) % 26);
      const cg = g.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0, `rgba(255,255,255,${cloudAlpha})`);
      cg.addColorStop(0.6, `rgba(248,252,255,${cloudAlpha * 0.42})`);
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cg;
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SKY_TEXTURES = {
  day: makeSkyTexture('#4a86d4', '#86b9ef', '#dfeefb', '#7b8772', 0.26),
  sunset: makeSkyTexture('#2f3f73', '#b8685c', '#f6b379', '#57463a', 0.20),
  night: makeSkyTexture('#040914', '#0b1830', '#162846', '#0c111a', 0.03),
};

const ENV_MAPS = {
  day: pmremGenerator.fromEquirectangular(SKY_TEXTURES.day).texture,
  sunset: pmremGenerator.fromEquirectangular(SKY_TEXTURES.sunset).texture,
  night: pmremGenerator.fromEquirectangular(SKY_TEXTURES.night).texture,
};

scene.background = SKY_TEXTURES.day;
scene.environment = ENV_MAPS.day;
scene.environmentIntensity = 0.72;

// ===================== HỆ THỐNG ÁNH SÁNG KIẾN TRÚC =====================
const hemiLight = new THREE.HemisphereLight('#eef6ff', '#6a7562', 0.92);
scene.add(hemiLight);

const sun = new THREE.DirectionalLight('#fff6e5', 2.45);
sun.position.set(27, 31, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 90;
sun.shadow.camera.left = -21;
sun.shadow.camera.right = 21;
sun.shadow.camera.top = 19;
sun.shadow.camera.bottom = -19;
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const fillLight = new THREE.DirectionalLight('#b9d8ff', 0.45);
fillLight.position.set(-24, 17, -18);
scene.add(fillLight);

const nightLights = [];
const lightWashMeshes = [];

// ===================== PROCEDURAL PBR TEXTURES & BUMP MAPS =====================
function makeTex(w, h, draw, rx = 1, ry = rx, isData = false) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (!isData) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Hàm sinh nhiễu hạt tự nhiên (deterministic PRNG)
function seededRand(seed = 12345) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

// 1. Ngói sóng Mái Nhật tráng men than chì / đen đá (Anthracite Charcoal Glazed Tiles khớp ảnh phối cảnh!)
const roofColorTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#12171f';
  g.fillRect(0, 0, w, h);
  const cols = 10, rows = 8;
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw, y = r * rh;
      const grad = g.createLinearGradient(x, y, x + cw, y);
      grad.addColorStop(0.00, '#090d12');
      grad.addColorStop(0.22, '#18202a');
      grad.addColorStop(0.46, '#2a3646');
      grad.addColorStop(0.56, '#435366');
      grad.addColorStop(0.78, '#171e28');
      grad.addColorStop(1.00, '#080b10');
      g.fillStyle = grad;
      g.fillRect(x, y, cw, rh);
    }
    // Bóng đổ gờ chồng mí ngói ngang rõ nét từng hàng ngói
    const vGrad = g.createLinearGradient(0, r * rh, 0, r * rh + 13);
    vGrad.addColorStop(0, 'rgba(2, 4, 7, 0.92)');
    vGrad.addColorStop(0.42, 'rgba(175, 198, 222, 0.24)');
    vGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = vGrad;
    g.fillRect(0, r * rh, w, 13);
  }
}, 1, 1);

const roofBumpTex = makeTex(512, 512, (g, w, h) => {
  const cols = 10, rows = 8;
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw, y = r * rh;
      const grad = g.createLinearGradient(x, y, x + cw, y);
      grad.addColorStop(0.0, '#141414');
      grad.addColorStop(0.5, '#f5f5f5');
      grad.addColorStop(1.0, '#141414');
      g.fillStyle = grad;
      g.fillRect(x, y, cw, rh);
    }
    g.fillStyle = '#040404';
    g.fillRect(0, r * rh, w, 5);
  }
}, 1, 1, true);

// 2. Đá Bazan / Đá tự nhiên xám lát sân trước (mịn, đồng điệu ảnh phối cảnh, không bị ô bàn cờ gắt!)
const courtyardTex = makeTex(512, 512, (g, w, h) => {
  const rnd = seededRand(901);
  g.fillStyle = '#8b929a';
  g.fillRect(0, 0, w, h);
  const rows = 10, cols = 5;
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * rh;
      const v = 132 + Math.floor((rnd() - 0.5) * 11);
      g.fillStyle = `rgb(${v - 3}, ${v + 1}, ${v + 6})`;
      g.fillRect(x + 1, y + 1, cw - 2, rh - 2);
      // Hạt đá li ti tự nhiên
      for (let s = 0; s < 22; s++) {
        const sv = v + Math.floor((rnd() - 0.5) * 20);
        g.fillStyle = `rgba(${sv},${sv + 2},${sv + 4},0.35)`;
        g.fillRect(x + 2 + rnd() * (cw - 5), y + 2 + rnd() * (rh - 5), 2.5, 2.5);
      }
    }
  }
  // Đường mạch mảnh tinh tế
  g.strokeStyle = 'rgba(92, 98, 105, 0.52)';
  g.lineWidth = 1.4;
  for (let r = 0; r <= rows; r++) {
    g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke();
  }
}, 16, 16);

const courtyardBump = makeTex(512, 512, (g, w, h) => {
  const rnd = seededRand(902);
  g.fillStyle = '#c8c8c8';
  g.fillRect(0, 0, w, h);
  const rows = 10, cols = 5;
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off, y = r * rh;
      g.fillStyle = '#dcdcdc';
      g.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
      for (let s = 0; s < 16; s++) {
        const b = 185 + Math.floor(rnd() * 55);
        g.fillStyle = `rgb(${b},${b},${b})`;
        g.fillRect(x + rnd() * cw, y + rnd() * rh, 3, 3);
      }
    }
  }
  g.strokeStyle = '#404040';
  g.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke();
  }
}, 16, 16, true);

// 3. Vân gỗ tự nhiên cho Đồ nội thất (Sồi sáng, Óc chó trầm & Gỗ gụ bàn thờ)
function makeWoodGrainTex(c1, c2, c3, rx = 1, ry = 1) {
  return makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(303);
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.5, c2);
    grad.addColorStop(1, c1);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const y = rnd() * h;
      g.strokeStyle = i % 2 === 0 ? c3 : c2;
      g.globalAlpha = 0.16 + rnd() * 0.16;
      g.lineWidth = 1 + rnd() * 2.4;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.33, y + (rnd() - 0.5) * 18, w * 0.66, y + (rnd() - 0.5) * 18, w, y + (rnd() - 0.5) * 10);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, rx, ry);
}
const oakGrainTex = makeWoodGrainTex('#b98452', '#c89461', '#8a5a30');
const walnutGrainTex = makeWoodGrainTex('#573720', '#694429', '#382010');
const altarGrainTex = makeWoodGrainTex('#4a2412', '#5d2f19', '#2b1207');

// 4. Sàn gỗ ghép thanh (5 Phòng Ngủ & Phòng Thờ)
const woodFloorTex = makeTex(512, 512, (g, w, h) => {
  const rnd = seededRand(77);
  const planks = 8;
  const ph = h / planks;
  const tones = ['#bc8858', '#c69262', '#b07c4e', '#c08c5c', '#b78354'];
  for (let r = 0; r < planks; r++) {
    const y = r * ph;
    g.fillStyle = tones[r % tones.length];
    g.fillRect(0, y, w, ph);
    for (let k = 0; k < 12; k++) {
      g.fillStyle = k % 2 === 0 ? 'rgba(82, 48, 20, 0.10)' : 'rgba(235, 195, 148, 0.08)';
      g.fillRect(0, y + rnd() * ph, w, 1.8);
    }
    g.strokeStyle = 'rgba(68, 40, 16, 0.34)';
    g.lineWidth = 1.3;
    g.strokeRect(0, y, w, ph);
    const splitX = ((r * 173) % 340) + 80;
    g.beginPath(); g.moveTo(splitX, y); g.lineTo(splitX, y + ph); g.stroke();
  }
}, 2.2, 2.2);

// 5. Gạch Porcelain vân đá kem 800×800 (Phòng Khách & Bếp + Ăn)
const creamTileTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f4efe6';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(186, 171, 148, 0.22)';
  g.lineWidth = 2.0;
  for (let i = 0; i < 16; i++) {
    g.beginPath();
    const y0 = (i * 37) % h;
    g.moveTo(0, y0);
    g.bezierCurveTo(w * 0.3, y0 + 26, w * 0.7, y0 - 24, w, (y0 + 16) % h);
    g.stroke();
  }
  g.strokeStyle = 'rgba(165, 155, 140, 0.34)';
  g.lineWidth = 1.4;
  const step = w / 4;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * step, 0); g.lineTo(i * step, h);
    g.moveTo(0, i * step); g.lineTo(w, i * step);
    g.stroke();
  }
}, 2.4, 1.8);

const matteTileTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#dfd9cf';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(128, 122, 112, 0.38)';
  g.lineWidth = 1.8;
  const s = w / 4;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * s, 0); g.lineTo(i * s, h);
    g.moveTo(0, i * s); g.lineTo(w, i * s);
    g.stroke();
  }
}, 2, 2);

// 6. Gạch thẻ ốp trụ, cổ mái & đá chẻ bồn hoa kèm Bump Map nổi khối
function makeStripBrickSet(baseHex, altHex, mortarHex, rx, ry) {
  const rnd = seededRand(515);
  const map = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = mortarHex;
    g.fillRect(0, 0, w, h);
    const rows = 16, cols = 3;
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        g.fillStyle = rnd() > 0.48 ? baseHex : altHex;
        g.fillRect(c * cw + off + 1.3, r * rh + 1.3, cw - 2.6, rh - 2.6);
      }
    }
  }, rx, ry);

  const bump = makeTex(256, 256, (g, w, h) => {
    const rndB = seededRand(516);
    g.fillStyle = '#252525';
    g.fillRect(0, 0, w, h);
    const rows = 16, cols = 3;
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 185 + Math.floor(rndB() * 60);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(c * cw + off + 1.6, r * rh + 1.6, cw - 3.2, rh - 3.2);
      }
    }
  }, rx, ry, true);

  return { map, bump };
}

const greyBrickSet = makeStripBrickSet('#585d63', '#696f76', '#2d3035', 1.6, 5.5);
const brownBrickSet = makeStripBrickSet('#7c523f', '#8e614c', '#3c261c', 12.0, 1.6);
const friezeGreySet = makeStripBrickSet('#4d5258', '#5e646b', '#2b2e33', 6.5, 1.6);
const slateBaseSet = makeStripBrickSet('#464b52', '#555b63', '#24272b', 5.5, 1.5);

// 7. Thảm cỏ tự nhiên & Tán lá cây vẽ thủ công Alpha-Cutout (thay thế hoàn toàn hình cầu thô!)
const grassTex = makeTex(512, 512, (g, w, h) => {
  const rnd = seededRand(808);
  g.fillStyle = '#446d36';
  g.fillRect(0, 0, w, h);
  const shades = ['#3a612d', '#4f7d3e', '#5a8a46', '#355829', '#64934d'];
  for (let i = 0; i < 4200; i++) {
    g.fillStyle = shades[i % shades.length];
    const x = rnd() * w, y = rnd() * h;
    g.fillRect(x, y, 2 + rnd() * 3, 3 + rnd() * 5);
  }
}, 22, 22);

// Texture chùm lá cây có kênh Alpha trong suốt tự nhiên (cho tán cây & bụi hoa)
function makeFoliageClusterTex(palette) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const g = cv.getContext('2d');
  const rnd = seededRand(palette[0].charCodeAt(1) * 97);

  g.clearRect(0, 0, 256, 256);
  // Vẽ 180 chiếc lá elip xếp lớp tự nhiên từ tâm tỏa ra
  for (let i = 0; i < 190; i++) {
    const ang = rnd() * Math.PI * 2;
    const dist = Math.pow(rnd(), 0.62) * 96;
    const lx = 128 + Math.cos(ang) * dist;
    const ly = 128 + Math.sin(ang) * dist;
    const lw = 11 + rnd() * 13;
    const lh = 6 + rnd() * 7;

    g.save();
    g.translate(lx, ly);
    g.rotate(ang + (rnd() - 0.5) * 0.9);
    g.fillStyle = palette[Math.floor(rnd() * palette.length)];
    g.beginPath();
    g.ellipse(0, 0, lw, lh, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(20, 35, 15, 0.22)';
    g.lineWidth = 0.8;
    g.stroke();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const greenLeafCardTex = makeFoliageClusterTex(['#2f5a24', '#3d702e', '#4d8739', '#619d47', '#75b056']);
const purpleFlowerCardTex = makeFoliageClusterTex(['#466c35', '#6b477d', '#885d9e', '#a173b8', '#b88bce', '#3c612d']);

// Texture tán lá đặc hữu cơ cho lõi cây (kết hợp với các lớp lá alpha bên ngoài)
function makeCanopyBarkOrLeafSurface(palette) {
  return makeTex(256, 256, (g, w, h) => {
    const rnd = seededRand(404);
    g.fillStyle = palette[0];
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = palette[Math.floor(rnd() * palette.length)];
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 8, 4 + rnd() * 5, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }, 2, 2);
}
const greenCanopySurface = makeCanopyBarkOrLeafSurface(['#2c5422', '#3b6c2d', '#4c8338', '#5e9945']);
const purpleCanopySurface = makeCanopyBarkOrLeafSurface(['#426334', '#6d4880', '#875c9c', '#9f74b5']);

// Texture thảm dệt phòng khách
const rugWeaveTex = makeTex(256, 256, (g, w, h) => {
  const rnd = seededRand(612);
  g.fillStyle = '#dcd4c6';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) {
    g.fillStyle = y % 6 === 0 ? 'rgba(165, 152, 134, 0.28)' : 'rgba(248, 244, 236, 0.25)';
    g.fillRect(0, y, w, 1.5);
  }
  for (let i = 0; i < 600; i++) {
    g.fillStyle = 'rgba(140, 128, 110, 0.14)';
    g.fillRect(rnd() * w, rnd() * h, 4, 2);
  }
  g.strokeStyle = '#bfb4a2';
  g.lineWidth = 10;
  g.strokeRect(8, 8, w - 16, h - 16);
}, 1, 1);

// Hiệu ứng vệt đèn hắt tường (Sconce Light Cone Wash trên trụ gạch mặt tiền!)
const sconceWashTex = (() => {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 256;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 128, 256);

  // Nón sáng hắt lên & hắt xuống ấm áp
  const drawCone = (yApex, yEnd) => {
    const grad = g.createRadialGradient(64, yApex, 2, 64, yApex, 115);
    grad.addColorStop(0.0, 'rgba(255, 220, 135, 0.92)');
    grad.addColorStop(0.35, 'rgba(255, 190, 90, 0.45)');
    grad.addColorStop(1.0, 'rgba(255, 170, 60, 0.0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(64, yApex);
    g.lineTo(8, yEnd);
    g.lineTo(120, yEnd);
    g.closePath();
    g.fill();
  };
  drawCone(122, 6);
  drawCone(134, 250);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();

// ===================== BỘ VẬT LIỆU KIẾN TRÚC PBR =====================
const clipCfg = { clippingPlanes: [wallClipPlane], clipShadows: true };

const MAT = {
  wallWhite: new THREE.MeshStandardMaterial({ color: '#f3f5f8', roughness: 0.76, metalness: 0.01, ...clipCfg }),
  wallGrey: new THREE.MeshStandardMaterial({ color: '#d5dae0', roughness: 0.78, metalness: 0.02, ...clipCfg }),
  wallInt: new THREE.MeshStandardMaterial({ color: '#f7f5ef', roughness: 0.82, metalness: 0.01, ...clipCfg }),
  portalWhite: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.52, metalness: 0.03, ...clipCfg }),
  greyBrick: new THREE.MeshStandardMaterial({
    map: greyBrickSet.map, bumpMap: greyBrickSet.bump, bumpScale: 0.028, roughness: 0.78, ...clipCfg,
  }),
  brownBrick: new THREE.MeshStandardMaterial({
    map: brownBrickSet.map, bumpMap: brownBrickSet.bump, bumpScale: 0.025, roughness: 0.78,
  }),
  friezeGrey: new THREE.MeshStandardMaterial({
    map: friezeGreySet.map, bumpMap: friezeGreySet.bump, bumpScale: 0.025, roughness: 0.76,
  }),
  slateBase: new THREE.MeshStandardMaterial({
    map: slateBaseSet.map, bumpMap: slateBaseSet.bump, bumpScale: 0.035, roughness: 0.84,
  }),
  darkMarble: new THREE.MeshStandardMaterial({ color: '#1e1b1a', roughness: 0.18, metalness: 0.20, ...clipCfg }),
  aluFrame: new THREE.MeshStandardMaterial({ color: '#362720', roughness: 0.36, metalness: 0.38, ...clipCfg }),
  woodDoor: new THREE.MeshStandardMaterial({ map: walnutGrainTex, roughness: 0.42, metalness: 0.05, ...clipCfg }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#d8ecfc',
    transparent: true,
    opacity: 0.36,
    roughness: 0.05,
    metalness: 0.08,
    IOR: 1.52,
    reflectivity: 0.95,
    envMapIntensity: 1.45,
    ...clipCfg,
  }),
  sheerCurtain: new THREE.MeshStandardMaterial({
    color: '#fbf6ec',
    emissive: '#ffb85c',
    emissiveIntensity: 0.24,
    roughness: 0.88,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
    ...clipCfg,
  }),
  linenCurtain: new THREE.MeshStandardMaterial({
    color: '#cbbba4',
    roughness: 0.9,
    side: THREE.DoubleSide,
    ...clipCfg,
  }),
  graniteWhite: new THREE.MeshStandardMaterial({ color: '#eef1f5', roughness: 0.22, metalness: 0.06 }),
  graniteDark: new THREE.MeshStandardMaterial({ color: '#373c43', roughness: 0.30, metalness: 0.10 }),
  floorCream: new THREE.MeshStandardMaterial({ map: creamTileTex, roughness: 0.16, metalness: 0.06, envMapIntensity: 0.85 }),
  floorWood: new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.40, metalness: 0.04 }),
  floorMatte: new THREE.MeshStandardMaterial({ map: matteTileTex, roughness: 0.72 }),
  courtyard: new THREE.MeshStandardMaterial({
    map: courtyardTex, bumpMap: courtyardBump, bumpScale: 0.018, roughness: 0.72, metalness: 0.04,
  }),
  grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.94 }),
  oak: new THREE.MeshStandardMaterial({ map: oakGrainTex, roughness: 0.44, metalness: 0.04 }),
  walnut: new THREE.MeshStandardMaterial({ map: walnutGrainTex, roughness: 0.38, metalness: 0.05 }),
  altarWood: new THREE.MeshStandardMaterial({ map: altarGrainTex, roughness: 0.32, metalness: 0.08 }),
  fabricBeige: new THREE.MeshStandardMaterial({ color: '#e2dcd0', roughness: 0.88 }),
  fabricTaupe: new THREE.MeshStandardMaterial({ color: '#c4baa9', roughness: 0.86 }),
  fabricWhite: new THREE.MeshStandardMaterial({ color: '#f9f8f4', roughness: 0.84 }),
  fabricSlate: new THREE.MeshStandardMaterial({ color: '#7d8692', roughness: 0.85 }),
  rug: new THREE.MeshStandardMaterial({ map: rugWeaveTex, roughness: 0.95 }),
  ceramicWhite: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.06 }),
  steel: new THREE.MeshStandardMaterial({ color: '#d4dbe3', roughness: 0.22, metalness: 0.86, envMapIntensity: 1.2 }),
  brass: new THREE.MeshStandardMaterial({ color: '#d8a63e', roughness: 0.22, metalness: 0.88, envMapIntensity: 1.25 }),
  blackMetal: new THREE.MeshStandardMaterial({ color: '#191c21', roughness: 0.32, metalness: 0.68 }),
  corniceWhite: new THREE.MeshStandardMaterial({ color: '#fbfdff', roughness: 0.45, metalness: 0.03 }),
  ridgeDark: new THREE.MeshStandardMaterial({ color: '#141f2d', roughness: 0.28, metalness: 0.26 }),
  baseboard: new THREE.MeshStandardMaterial({ map: oakGrainTex, roughness: 0.45, ...clipCfg }),
};

// ===================== CÁC NHÓM ĐỐI TƯỢNG 3D & STENCIL SOLID CAP =====================
const worldGroup = new THREE.Group();
const floorGroup = new THREE.Group();
const wallGroup = new THREE.Group();
const stencilGroup = new THREE.Group();
const furnGroup = new THREE.Group();
const roofGroup = new THREE.Group();
const envGroup = new THREE.Group();
const dimGroup = new THREE.Group();
const labelGroup = new THREE.Group();

worldGroup.add(envGroup, floorGroup, wallGroup, stencilGroup, furnGroup, roofGroup, dimGroup, labelGroup);
scene.add(worldGroup);

// Mặt nắp đặc (Solid Architectural Poché Cap) tự động lấp đặc mọi bức tường khi cắt ở chế độ Tường thấp!
const stencilBackMat = new THREE.MeshBasicMaterial({
  colorWrite: false, depthWrite: false, side: THREE.BackSide, clippingPlanes: [wallClipPlane],
  stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc,
  stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.IncrementWrapStencilOp,
});
const stencilFrontMat = new THREE.MeshBasicMaterial({
  colorWrite: false, depthWrite: false, side: THREE.FrontSide, clippingPlanes: [wallClipPlane],
  stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc,
  stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.DecrementWrapStencilOp,
});
const sectionCapPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 18),
  new THREE.MeshStandardMaterial({
    color: '#dfe5ee',
    roughness: 0.65,
    metalness: 0.02,
    stencilWrite: true,
    stencilRef: 0,
    stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.ReplaceStencilOp,
    stencilZFail: THREE.ReplaceStencilOp,
    stencilZPass: THREE.ReplaceStencilOp,
  })
);
sectionCapPlane.rotation.x = -Math.PI / 2;
sectionCapPlane.renderOrder = 2;
sectionCapPlane.visible = false;
scene.add(sectionCapPlane);

function registerWallStencil(mesh) {
  const b = new THREE.Mesh(mesh.geometry, stencilBackMat);
  b.position.copy(mesh.position);
  b.rotation.copy(mesh.rotation);
  b.scale.copy(mesh.scale);
  b.renderOrder = 1;

  const f = new THREE.Mesh(mesh.geometry, stencilFrontMat);
  f.position.copy(mesh.position);
  f.rotation.copy(mesh.rotation);
  f.scale.copy(mesh.scale);
  f.renderOrder = 1;

  stencilGroup.add(b, f);
}

const doorPivots = [];
const roomPickMeshes = [];
let highlightMesh = null;

// ===================== HÀM DỰNG HÌNH CƠ SỞ & ĐỆM BO GÓC MỀM =====================
function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  if (parent === wallGroup && mat && mat.clippingPlanes) {
    registerWallStencil(m);
  }
  return m;
}

// Khối nệm/gối bo góc mềm mại (Rounded Beveled Cushion) giúp nội thất chân thực hơn hẳn khối hộp sắc cạnh!
function addSoftBox(parent, w, h, d, x, y, z, mat, radius = 0.045, rotY = 0) {
  const r = Math.min(radius, w * 0.25, d * 0.25, h * 0.35);
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.absarc(hw, -hd, r, -Math.PI / 2, 0, false);
  shape.lineTo(hw + r, hd);
  shape.absarc(hw, hd, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw, hd + r);
  shape.absarc(-hw, hd, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw - r, -hd);
  shape.absarc(-hw, -hd, r, Math.PI, Math.PI * 1.5, false);

  const bev = Math.min(r * 0.75, h * 0.32);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - bev * 2),
    bevelEnabled: true,
    bevelThickness: bev,
    bevelSize: bev * 0.85,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCadBox(parent, x0, x1, z0, z1, y0, y1, mat, cast = true) {
  const w = Math.abs(x1 - x0) / 1000;
  const d = Math.abs(z1 - z0) / 1000;
  const h = y1 - y0;
  if (w <= 0.001 || d <= 0.001 || h <= 0.001) return null;
  return addBox(parent, w, h, d, toX((x0 + x1) / 2), (y0 + y1) / 2, toZ((z0 + z1) / 2), mat, cast, true);
}

function addWallWithOpenings(axis, fixedMm0, fixedMm1, spanStart, spanEnd, yBottom, yTop, openings, mat) {
  const sorted = [...openings].sort((a, b) => a.from - b.from);
  let cursor = spanStart;
  const placeSeg = (s0, s1, yb, yt) => {
    if (s1 - s0 <= 1 || yt - yb <= 0.005) return;
    if (axis === 'X') addCadBox(wallGroup, s0, s1, fixedMm0, fixedMm1, yb, yt, mat);
    else addCadBox(wallGroup, fixedMm0, fixedMm1, s0, s1, yb, yt, mat);
  };
  for (const op of sorted) {
    if (op.from > cursor) placeSeg(cursor, op.from, yBottom, yTop);
    if (op.y0 > yBottom) placeSeg(op.from, op.to, yBottom, op.y0);
    if (op.y1 < yTop) placeSeg(op.from, op.to, op.y1, yTop);
    cursor = Math.max(cursor, op.to);
  }
  if (cursor < spanEnd) placeSeg(cursor, spanEnd, yBottom, yTop);
}

// ===================== 1. NỀN ĐẤT, SÂN ĐÁ TỰ NHIÊN & SÀN CÁC PHÒNG =====================
function buildSiteAndFloors() {
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), MAT.grass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.47;
  lawn.receiveShadow = true;
  envGroup.add(lawn);

  // Sân trước lát đá tự nhiên xám rộng thoáng (khớp chất cảm ảnh phối cảnh)
  addBox(envGroup, 26, 0.06, 26, toX(16850) + 11.5, -0.46, 0, MAT.courtyard, false, true);
  addBox(envGroup, 30, 0.04, 15.8, 1.5, -0.465, 0, MAT.courtyard, false, true);

  // Khối đế móng ốp đá chẻ xám đen (cao 0.43m) + Gờ phào đá trắng
  addCadBox(floorGroup, 0, 16250, 0, 11000, -0.45, -0.02, MAT.slateBase);
  addCadBox(floorGroup, -35, 16285, -35, 11035, -0.05, -0.01, MAT.graniteWhite);

  // 2 Bồn hoa đá chẻ mặt tiền (cao ngang cốt sảnh Hè, thẳng mép trong 2 trụ sảnh: mmZ = -50..4030 & 6970..11050!)
  const buildPlanter = (z0, z1) => {
    addCadBox(floorGroup, 16250, 16880, z0, z1, -0.45, -0.04, MAT.slateBase);
    addCadBox(floorGroup, 16230, 16910, z0 - 20, z1 + 20, -0.04, 0.015, MAT.graniteWhite);
    addCadBox(floorGroup, 16290, 16840, z0 + 40, z1 - 40, -0.06, 0.005,
      new THREE.MeshStandardMaterial({ color: '#2f2216', roughness: 0.96 }), false);
  };
  buildPlanter(-40, 4030);
  buildPlanter(6970, 11040);

  // Bậc tam cấp sảnh chính (3 bậc nằm gọn giữa 2 bồn hoa mmZ = 4030..6970, bậc đầu phẳng mép trước bồn hoa 16880!)
  const stepZ0 = 4035, stepZ1 = 6965;
  addCadBox(floorGroup, 16050, 16880, stepZ0, stepZ1, -0.45, -0.31, MAT.graniteDark);
  addCadBox(floorGroup, 16050, 16905, stepZ0, stepZ1, -0.31, -0.275, MAT.graniteWhite);

  addCadBox(floorGroup, 16050, 16600, stepZ0, stepZ1, -0.275, -0.16, MAT.graniteDark);
  addCadBox(floorGroup, 16050, 16625, stepZ0, stepZ1, -0.16, -0.125, MAT.graniteWhite);

  addCadBox(floorGroup, 16050, 16320, stepZ0, stepZ1, -0.125, -0.04, MAT.graniteDark);
  addCadBox(floorGroup, 16050, 16345, stepZ0, stepZ1, -0.04, -0.01, MAT.graniteWhite);

  // Mặt sàn hoàn thiện theo bản vẽ
  addCadBox(floorGroup, 1550, 14550, 3500, 7500, -0.02, 0.002, MAT.floorCream, false);
  addCadBox(floorGroup, 200, 3050, 6510, 8430, -0.02, 0.002, MAT.floorCream, false);
  // Ngưỡng cửa lát gạch nối từ sảnh đệm qua ô cửa ra Sân phơi (mmX=480..1240, mmZ=6310..6510)
  addCadBox(floorGroup, 480, 1240, 6310, 6510, -0.02, 0.002, MAT.floorCream, false);
  addCadBox(floorGroup, 3200, 14550, 200, 3350, -0.02, 0.004, MAT.floorWood, false);
  addCadBox(floorGroup, 3200, 14550, 7650, 10800, -0.02, 0.004, MAT.floorWood, false);

  addCadBox(floorGroup, 1550, 3050, 200, 3350, -0.03, -0.008, MAT.floorMatte, false);
  addCadBox(floorGroup, 200, 3050, 8430, 10800, -0.03, -0.008, MAT.floorMatte, false);
  addCadBox(floorGroup, 14550, 16250, 0, 11000, -0.035, -0.015, MAT.floorMatte, false);
  // Sàn Sân phơi (từ mmZ = 850 đến 6310 ở cao độ -0.050) + 3 bậc tam cấp đầu Bắc Sân phơi (mmZ = 0..850) đúng bản vẽ CAD
  addCadBox(floorGroup, 0, 1350, 850, 6310, -0.06, -0.035, MAT.floorMatte, false);
  addCadBox(floorGroup, 0, 1350, 560, 850, -0.18, -0.05, MAT.floorMatte);
  addCadBox(floorGroup, 0, 1350, 280, 560, -0.31, -0.18, MAT.floorMatte);
  addCadBox(floorGroup, 0, 1350, 0, 280, -0.45, -0.31, MAT.floorMatte);

  // Len chân tường gỗ (Baseboards) chạy dọc không gian chính tạo chiều sâu thực tế
  addCadBox(wallGroup, 8450, 13500, 3500, 3530, 0, 0.11, MAT.baseboard, false);
  addCadBox(wallGroup, 7950, 12500, 7470, 7500, 0, 0.11, MAT.baseboard, false);

  // Vùng chọn tương tác từng phòng
  for (const r of ROOMS) {
    const [x0, x1, z0, z1] = r.bounds;
    const pick = new THREE.Mesh(
      new THREE.PlaneGeometry((x1 - x0) / 1000, (z1 - z0) / 1000),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    pick.rotation.x = -Math.PI / 2;
    pick.position.set(toX((x0 + x1) / 2), 0.03, toZ((z0 + z1) / 2));
    pick.userData.room = r;
    floorGroup.add(pick);
    roomPickMeshes.push(pick);
  }
}

// ===================== 2. HỆ TƯỜNG & MẶT TIỀN VÒM CONG - Ô TRÒN =====================
function buildWallsAndFacade() {
  // Tường Bắc
  addWallWithOpenings('X', 0, 200, 1350, 16250, 0, WALL_H, [
    { from: 1950, to: 2650, y0: 1.35, y1: WIN_TOP },
    { from: 5150, to: 6050, y0: WIN_SILL, y1: WIN_TOP },
    { from: 7900, to: 8800, y0: WIN_SILL, y1: WIN_TOP },
    { from: 11350, to: 12250, y0: WIN_SILL, y1: WIN_TOP },
  ], MAT.wallWhite);

  // Tường Nam
  addWallWithOpenings('X', 10800, 11000, 0, 16250, 0, WALL_H, [
    { from: 1950, to: 2650, y0: 1.35, y1: WIN_TOP },
    { from: 5150, to: 6050, y0: WIN_SILL, y1: WIN_TOP },
    { from: 8000, to: 8900, y0: WIN_SILL, y1: WIN_TOP },
    { from: 12050, to: 13150, y0: WIN_SILL, y1: WIN_TOP },
  ], MAT.wallWhite);

  // Tường Tây & Khu Sân phơi - Bếp chuẩn từng milimet theo bản vẽ thiết kế:
  // 1) Tường bao Tây sau sảnh đệm & WC1 (mmX = 0..200, mmZ = 6310..11000):
  //    - Cửa sổ sảnh đệm: mmZ = 6850..7400
  //    - Ô thoáng WC1: mmZ = 9320..9730
  addWallWithOpenings('Z', 0, 200, 6310, 11000, 0, WALL_H, [
    { from: 6850, to: 7400, y0: WIN_SILL, y1: WIN_TOP },
    { from: 9320, to: 9730, y0: 1.35, y1: WIN_TOP },
  ], MAT.wallWhite);

  // 2) Tường ngang bước giật từ Bếp+Ăn ra Sân phơi (mmZ = 6310..6510, mmX = 0..1550):
  //    - Đoạn tường trái: mmX = 0..480
  //    - LỖ CỬA RA SÂN PHƠI: mmX = 480..1240 (rộng 760mm, bản lề phải tại mmX=1240, mở ra Sân phơi -Z)
  //    - Má cửa bên phải + góc tường bếp: mmX = 1240..1550 (nhô má tường 110mm về bên trái tường 1350 đúng bản vẽ!)
  addWallWithOpenings('X', 6310, 6510, 0, 1550, 0, WALL_H, [
    { from: 480, to: 1240, y0: 0, y1: 2.20 },
  ], MAT.wallWhite);

  // 3) Tường dọc ngăn Sân phơi với WC2 & Bếp (mmX = 1350..1550, chạy từ mmZ = 0 đến đúng mmZ = 6310):
  //    - Cửa vào WC2: mmZ = 750..1460 (rộng 710mm, bản lề tại 750 mở vào WC2)
  //    - Đoạn sau Bếp nấu & Máy lọc nước (mmZ = 3350..6310): TƯỜNG ĐẶC KÍN 100%
  addWallWithOpenings('Z', 1350, 1550, 0, 6310, 0, WALL_H, [
    { from: 750, to: 1460, y0: 0, y1: 2.20 },
  ], MAT.wallWhite);

  // Tường hành lang Bắc & Nam (chuẩn má cửa từng phòng theo bản vẽ)
  addWallWithOpenings('X', 3350, 3500, 1550, 14550, 0, WALL_H, [
    { from: 5620, to: 6600, y0: 0, y1: 2.20 },
    { from: 7000, to: 7920, y0: 0, y1: 2.20 },
    { from: 13380, to: 14300, y0: 0, y1: 2.20 },
  ], MAT.wallInt);

  addWallWithOpenings('X', 7500, 7650, 3050, 14550, 0, WALL_H, [
    { from: 5640, to: 6580, y0: 0, y1: 2.20 },
    { from: 6980, to: 7920, y0: 0, y1: 2.20 },
    { from: 13000, to: 14200, y0: 0, y1: 2.85 },
  ], MAT.wallInt);

  addWallWithOpenings('X', 8430, 8580, 200, 3050, 0, WALL_H, [
    { from: 520, to: 1280, y0: 0, y1: 2.15 },
    { from: 1660, to: 2400, y0: 0, y1: 2.15 },
  ], MAT.wallInt);

  // Các vách ngăn phòng
  addCadBox(wallGroup, 3050, 3200, 200, 3350, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 6750, 6900, 200, 3350, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 10400, 10550, 200, 3350, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 1400, 1550, 8580, 10800, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 3050, 3200, 7500, 10800, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 6750, 6900, 7650, 10800, 0, WALL_H, MAT.wallInt);
  addCadBox(wallGroup, 10800, 10950, 7650, 10800, 0, WALL_H, MAT.wallInt);

  // Tường mặt tiền lớp trong (giáp Hè): Cửa chính 4 cánh & 2 cửa vòm P.Ngủ 1 + Phòng Thờ chuẩn tỷ lệ phối cảnh
  addWallWithOpenings('Z', 14550, 14750, 200, 10800, 0, WALL_H, [
    { from: 1035, to: 2645, y0: 0.0, y1: 2.52 },
    { from: 4160, to: 6840, y0: 0.0, y1: 2.64 },
    { from: 8160, to: 9770, y0: 0.0, y1: 2.52 },
  ], MAT.wallGrey);

  addWallWithOpenings('X', 3550, 3750, 14750, 16050, 0, WALL_H, [
    { from: 15050, to: 15850, y0: 0, y1: 2.50 },
  ], MAT.wallGrey);
  addWallWithOpenings('X', 7250, 7450, 14750, 16050, 0, WALL_H, [
    { from: 15050, to: 15850, y0: 0, y1: 2.50 },
  ], MAT.wallGrey);

  buildSignatureFrontFacade();
  buildAllDoorsAndWindows();
}

function buildSignatureFrontFacade() {
  const xFront = toX(16050);

  const addFacadeExtrude = (shape, depth, xStart, mat) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 64 });
    geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(xStart, 0, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    wallGroup.add(mesh);
    if (mat && mat.clippingPlanes) registerWallStencil(mesh);
    return mesh;
  };

  // 1. Vách mặt tiền cánh trái (u: -5.48 -> -2.185):
  //    Ô khoét chữ C bo tròn 2 góc bên trái (u0 = -4.78, r = 0.48) và CHẠY THẲNG NGANG VÀO SÁT TRỤ GẠCH XÁM TRÁI (u1 = -2.185)!
  {
    const uWallL = -5.48, uWallR = -2.185;
    const s = new THREE.Shape();
    s.moveTo(uWallL, -0.02);
    s.lineTo(uWallR, -0.02);
    s.lineTo(uWallR, WALL_H);
    s.lineTo(uWallL, WALL_H);
    s.closePath();

    const u0 = -4.78, u1 = -2.185, v0 = 0.45, v1 = 2.54, r = 0.48;
    const hole = new THREE.Path();
    hole.moveTo(u0 + r, v0);
    hole.lineTo(u1 - 0.002, v0);
    hole.lineTo(u1 - 0.002, v1);
    hole.lineTo(u0 + r, v1);
    hole.absarc(u0 + r, v1 - r, r, Math.PI / 2, Math.PI, false);
    hole.lineTo(u0, v0 + r);
    hole.absarc(u0 + r, v0 + r, r, Math.PI, Math.PI * 1.5, false);
    s.holes.push(hole);

    addFacadeExtrude(s, 0.20, xFront, MAT.wallGrey);

    // Viền chỉ trắng mảnh tinh tế bo góc trái và chạy thẳng ngang đâm vào trụ gạch xám trái đúng y ảnh phối cảnh!
    const pad = 0.065, ro = r + pad;
    const rim = new THREE.Shape();
    rim.moveTo(u0 - pad + ro, v0 - pad);
    rim.lineTo(u1, v0 - pad);
    rim.lineTo(u1, v1 + pad);
    rim.lineTo(u0 - pad + ro, v1 + pad);
    rim.absarc(u0 - pad + ro, v1 + pad - ro, ro, Math.PI / 2, Math.PI, false);
    rim.lineTo(u0 - pad, v0 - pad + ro);
    rim.absarc(u0 - pad + ro, v0 - pad + ro, ro, Math.PI, Math.PI * 1.5, false);
    rim.holes.push(hole);
    addFacadeExtrude(rim, 0.235, xFront - 0.01, MAT.portalWhite);
  }

  // 2. Vách mặt tiền cánh phải (u: +2.185 -> +5.48) khoét Ô Cửa Tròn chuẩn tỷ lệ (cu = +3.66, cv = 1.65, Ø = 2.06m)
  {
    const s = new THREE.Shape();
    s.moveTo(2.185, -0.02);
    s.lineTo(5.48, -0.02);
    s.lineTo(5.48, WALL_H);
    s.lineTo(2.185, WALL_H);
    s.closePath();

    const cu = 3.66, cv = 1.65, cr = 1.03;
    const circleHole = new THREE.Path();
    circleHole.absarc(cu, cv, cr, 0, Math.PI * 2, false);
    s.holes.push(circleHole);
    addFacadeExtrude(s, 0.20, xFront, MAT.wallGrey);

    // Viền trắng mảnh sắc nét quanh ô cửa tròn (dày 6.5cm)
    const ring = new THREE.Shape();
    ring.absarc(cu, cv, cr + 0.065, 0, Math.PI * 2, false);
    const ringInner = new THREE.Path();
    ringInner.absarc(cu, cv, cr, 0, Math.PI * 2, false);
    ring.holes.push(ringInner);
    addFacadeExtrude(ring, 0.235, xFront - 0.01, MAT.portalWhite);

    // Gờ trụ góc phải nhô nhẹ + đường ron ngang trên tường phải + phào đỉnh trắng khớp ảnh phối cảnh
    const pilasterMat = new THREE.MeshStandardMaterial({ color: '#e5e9ef', roughness: 0.65, ...clipCfg });
    addCadBox(wallGroup, 16040, 16295, -20, 330, -0.02, WALL_H, pilasterMat);
    addCadBox(wallGroup, 16045, 16262, 330, 3315, 2.87, 2.90, MAT.portalWhite);
    addCadBox(wallGroup, 16040, 16305, -30, 3315, WALL_H - 0.09, WALL_H, MAT.portalWhite);
  }

  // 3. Khung cổng vòm trắng bất đối xứng ôm Cánh Trái + Sảnh Chính (u: -5.52 -> +2.19, cao 3.32m, đáy dầm 2.88m)
  {
    const outerL = -5.52, outerR = 2.19;
    const innerL = -5.18, innerR = 1.88;
    const topY = WALL_H + 0.02;
    const innerTopY = 2.88;
    const cornerR = 0.36;

    const frame = new THREE.Shape();
    frame.moveTo(outerL, -0.02);
    frame.lineTo(innerL, -0.02);
    frame.lineTo(innerL, innerTopY - cornerR);
    frame.absarc(innerL + cornerR, innerTopY - cornerR, cornerR, Math.PI, Math.PI / 2, true);
    frame.lineTo(innerR - cornerR, innerTopY);
    frame.absarc(innerR - cornerR, innerTopY - cornerR, cornerR, Math.PI / 2, 0, true);
    frame.lineTo(innerR, -0.02);
    frame.lineTo(outerR, -0.02);
    frame.lineTo(outerR, topY);
    frame.lineTo(outerL, topY);
    frame.closePath();

    addFacadeExtrude(frame, 0.29, xFront + 0.03, MAT.portalWhite);
    // Gờ phào mảnh trên đỉnh khung cổng trắng
    addCadBox(wallGroup, 16050, 16395, 3300, 11030, WALL_H - 0.05, WALL_H + 0.025, MAT.portalWhite);
  }

  // 4. Hai trụ sảnh gạch thẻ xám bất đối xứng theo đúng lớp cắt khung cổng trắng:
  //    - Trụ trái rộng đầy đủ 715mm (u = -2.185..-1.47 => mmZ = 6970..7685), nẹp đá đen & đèn hắt ở chính giữa u = -1.825 (mmZ = 7325)
  //    - Trụ phải phần lộ gạch xám rộng 410mm (u = +1.47..+1.88 => mmZ = 3620..4030) sát chân khung trắng, nẹp đá đen & đèn hắt đối xứng tại u = +1.825 (mmZ = 3675)!
  const addBrickPillar = (z0Mm, z1Mm, sconceZMm) => {
    addCadBox(wallGroup, 15980, 16295, z0Mm, z1Mm, -0.02, 2.88, MAT.greyBrick);
    addCadBox(wallGroup, 15975, 16312, sconceZMm - 34, sconceZMm + 34, -0.02, 2.88, MAT.darkMarble);

    const lx = toX(16325);
    const lz = toZ(sconceZMm);
    const sy = 1.61;
    addBox(wallGroup, 0.075, 0.20, 0.085, lx, sy, lz, MAT.blackMetal);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffe19c' });
    addBox(wallGroup, 0.055, 0.022, 0.065, lx, sy + 0.105, lz, bulbMat, false, false);
    addBox(wallGroup, 0.055, 0.022, 0.065, lx, sy - 0.105, lz, bulbMat, false, false);

    const washMat = new THREE.MeshBasicMaterial({
      map: sconceWashTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      clippingPlanes: [wallClipPlane],
    });
    const washPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 1.45), washMat);
    washPlane.rotation.y = Math.PI / 2;
    washPlane.position.set(toX(16316), sy, lz);
    wallGroup.add(washPlane);
    lightWashMeshes.push(washMat);

    const pLight = new THREE.PointLight('#ffb957', 0.85, 5.0, 2);
    pLight.position.set(lx + 0.15, sy, lz);
    wallGroup.add(pLight);
    nightLights.push({ light: pLight, day: 0.45, sunset: 1.35, night: 2.4 });
  };

  addBrickPillar(6970, 7685, 7325); // Trụ sảnh trái (715mm)
  addBrickPillar(3620, 4030, 3675); // Trụ sảnh phải (410mm lộ gạch + 310mm khung trắng chồng phía phải)

  // Mảng tường sảnh chính ốp đá Marble đen vân mây chữ Π bao trọn xung quanh vòm cửa chính (mmZ = 4030..6970, không hở mảng tường trắng!)
  addWallWithOpenings('Z', 14540, 14765, 3980, 7020, 0, 2.95, [
    { from: 4160, to: 6840, y0: 0.0, y1: 2.64 },
  ], MAT.darkMarble);

  // Trần hiên Hè + Đèn ốp trần tròn giữa sảnh + Ánh sáng hắt trần hiên 2 bên
  addCadBox(wallGroup, 14750, 16150, 200, 10800, 2.88, 2.98, MAT.wallWhite);

  const porchLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24),
    new THREE.MeshBasicMaterial({ color: '#ffebc2' })
  );
  porchLamp.position.set(toX(15400), 2.86, 0);
  wallGroup.add(porchLamp);

  for (const zSide of [-3.55, 0, 3.55]) {
    const pL = new THREE.PointLight('#ffc978', zSide === 0 ? 0.75 : 0.95, 6.5, 2);
    pL.position.set(toX(15250), 2.72, zSide);
    wallGroup.add(pL);
    nightLights.push({ light: pL, day: zSide === 0 ? 0.45 : 0.75, sunset: 1.3, night: 2.4 });
  }
}

// Dựng rèm vải xếp ly lượn sóng mềm mại (Pleated Drapery Geometry)
function buildPleatedCurtain(x, zCenter, width, height, yBottom, mat) {
  const segs = 22;
  const geo = new THREE.PlaneGeometry(width, height, segs, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i <= segs; i++) {
    const wave = Math.sin((i / segs) * Math.PI * 7) * 0.038;
    pos.setZ(i, wave);
    pos.setZ(i + segs + 1, wave);
  }
  geo.computeVertexNormals();
  geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, yBottom + height / 2, zCenter);
  wallGroup.add(m);
}

// Helper tạo khung vòm bo tròn 2 góc trên (dùng cho cả viền chỉ trắng & khung nhôm nâu cửa chính + 2 cửa sổ mặt tiền)
function makeTopRoundedArchMesh(width, yBottom, yTop, radius, thickness, depth, mat) {
  const hw = width / 2;
  const r = Math.min(radius, hw - 0.05, yTop - yBottom - 0.05);
  const s = new THREE.Shape();
  s.moveTo(-hw, yBottom);
  s.lineTo(-hw, yTop - r);
  s.absarc(-hw + r, yTop - r, r, Math.PI, Math.PI / 2, true);
  s.lineTo(hw - r, yTop);
  s.absarc(hw - r, yTop - r, r, Math.PI / 2, 0, true);
  s.lineTo(hw, yBottom);
  s.closePath();

  const p = thickness;
  const ri = Math.max(0.02, r - p);
  const h = new THREE.Path();
  h.moveTo(-hw + p, yBottom);
  h.lineTo(-hw + p, yTop - r);
  h.absarc(-hw + r, yTop - r, ri, Math.PI, Math.PI / 2, true);
  h.lineTo(hw - r, yTop - p);
  h.absarc(hw - r, yTop - r, ri, Math.PI / 2, 0, true);
  h.lineTo(hw - p, yBottom);
  h.closePath();
  s.holes.push(h);

  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 });
  geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  if (mat && mat.clippingPlanes) registerWallStencil(m);
  return m;
}

function buildAllDoorsAndWindows() {
  // 1. Cửa chính 4 cánh khung nâu cà phê đậm + Viền vòm trắng nổi trên nền đá Marble đen (chuẩn tỷ lệ ảnh phối cảnh!)
  {
    const xDoor = toX(14660);
    const totalW = 2.68;      // mmZ = 4160..6840
    const doorLeafH = 2.06;   // Thanh đố ngang tại Y = 2.06m
    const archTopH = 2.62;    // Đỉnh khung cửa vòm tại Y = 2.62m
    const hw = totalW / 2;
    const r = 0.38;

    // Viền vòm chỉ trắng bao ngoài khung cửa chính trên nền đá đen!
    const whiteTrim = makeTopRoundedArchMesh(totalW + 0.15, 0, archTopH + 0.075, r + 0.075, 0.075, 0.14, MAT.portalWhite);
    whiteTrim.position.set(xDoor + 0.01, 0, 0);
    wallGroup.add(whiteTrim);

    // Khung bao vòm nâu cà phê bên trong
    const outerArch = makeTopRoundedArchMesh(totalW, 0, archTopH, r, 0.065, 0.10, MAT.aluFrame);
    outerArch.position.set(xDoor - 0.02, 0, 0);
    wallGroup.add(outerArch);

    // Thanh ngang transom + Kính vòm + 3 đố dọc chia 4 ô thẳng hàng 4 cánh dưới
    addBox(wallGroup, 0.09, 0.065, totalW - 0.04, xDoor + 0.02, doorLeafH, 0, MAT.aluFrame);
    addBox(wallGroup, 0.02, archTopH - doorLeafH - 0.08, totalW - 0.14, xDoor + 0.02, (doorLeafH + archTopH) / 2, 0, MAT.glass, false);
    addBox(wallGroup, 0.05, archTopH - doorLeafH - 0.06, 0.045, xDoor + 0.02, (doorLeafH + archTopH) / 2, -totalW * 0.25, MAT.aluFrame);
    addBox(wallGroup, 0.05, archTopH - doorLeafH - 0.02, 0.045, xDoor + 0.02, (doorLeafH + archTopH) / 2, 0, MAT.aluFrame);
    addBox(wallGroup, 0.05, archTopH - doorLeafH - 0.06, 0.045, xDoor + 0.02, (doorLeafH + archTopH) / 2, totalW * 0.25, MAT.aluFrame);

    const leafW = (totalW - 0.12) / 4;
    const makeGlassLeaf = (parent, zOffset) => {
      const g = new THREE.Group();
      addBox(g, 0.055, doorLeafH - 0.03, 0.05, 0, doorLeafH / 2, zOffset < 0 ? 0.025 : -0.025, MAT.aluFrame);
      addBox(g, 0.055, doorLeafH - 0.03, 0.05, 0, doorLeafH / 2, zOffset < 0 ? -leafW + 0.025 : leafW - 0.025, MAT.aluFrame);
      addBox(g, 0.055, 0.055, leafW, 0, doorLeafH - 0.04, zOffset < 0 ? -leafW / 2 : leafW / 2, MAT.aluFrame);
      addBox(g, 0.055, 0.085, leafW, 0, 0.042, zOffset < 0 ? -leafW / 2 : leafW / 2, MAT.aluFrame);
      addBox(g, 0.022, doorLeafH - 0.14, leafW - 0.08, 0, doorLeafH / 2, zOffset < 0 ? -leafW / 2 : leafW / 2, MAT.glass, false);
      parent.add(g);
    };

    const sideRight = new THREE.Group();
    sideRight.position.set(xDoor + 0.02, 0, -leafW * 2);
    makeGlassLeaf(sideRight, 0.35);
    wallGroup.add(sideRight);

    const sideLeft = new THREE.Group();
    sideLeft.position.set(xDoor + 0.02, 0, leafW * 2);
    makeGlassLeaf(sideLeft, -0.35);
    wallGroup.add(sideLeft);

    const pivRight = new THREE.Group();
    pivRight.position.set(xDoor + 0.02, 0, -leafW);
    makeGlassLeaf(pivRight, 0.35);
    addBox(pivRight, 0.07, 0.48, 0.022, 0.038, 1.05, leafW - 0.08, MAT.blackMetal);
    wallGroup.add(pivRight);
    doorPivots.push({ pivot: pivRight, openAngle: Math.PI * 0.46 });

    const pivLeft = new THREE.Group();
    pivLeft.position.set(xDoor + 0.02, 0, leafW);
    makeGlassLeaf(pivLeft, -0.35);
    addBox(pivLeft, 0.07, 0.48, 0.022, 0.038, 1.05, -leafW + 0.08, MAT.blackMetal);
    wallGroup.add(pivLeft);
    doorPivots.push({ pivot: pivLeft, openAngle: -Math.PI * 0.46 });

    buildPleatedCurtain(xDoor - 0.16, -0.92, 0.72, 2.52, 0.02, MAT.sheerCurtain);
    buildPleatedCurtain(xDoor - 0.16, 0.92, 0.72, 2.52, 0.02, MAT.sheerCurtain);
    buildPleatedCurtain(xDoor - 0.21, -1.16, 0.32, 2.52, 0.02, MAT.linenCurtain);
    buildPleatedCurtain(xDoor - 0.21, 1.16, 0.32, 2.52, 0.02, MAT.linenCurtain);
  }

  // 2. Hai hệ cửa 2 cánh VÒM CONG BO TRÒN 2 GÓC TRÊN + Viền chỉ trắng + Ánh vàng ấm nội thất (P.Ngủ 1 & Phòng Thờ khớp ảnh phối cảnh!)
  const buildArchedFrontWindow = (z0Mm, z1Mm) => {
    const xW = toX(14660);
    const cz = toZ((z0Mm + z1Mm) / 2);
    const w = (z1Mm - z0Mm) / 1000; // 1.61m
    const yLeaf = 2.02, yTop = 2.50, r = 0.36;

    // Viền vòm chỉ trắng ôm quanh cửa trên bức tường lùi phía sau!
    const wTrim = makeTopRoundedArchMesh(w + 0.13, 0, yTop + 0.065, r + 0.065, 0.065, 0.13, MAT.portalWhite);
    wTrim.position.set(xW + 0.01, 0, cz);
    wallGroup.add(wTrim);

    // Khung bao vòm cong nâu cà phê
    const archFrm = makeTopRoundedArchMesh(w, 0, yTop, r, 0.06, 0.09, MAT.aluFrame);
    archFrm.position.set(xW - 0.01, 0, cz);
    wallGroup.add(archFrm);

    // Đố ngang transom ở Y = 2.02m + Kính vòm trên
    addBox(wallGroup, 0.08, 0.06, w - 0.04, xW + 0.02, yLeaf, cz, MAT.aluFrame);
    addBox(wallGroup, 0.022, yTop - yLeaf - 0.08, w - 0.14, xW + 0.02, (yLeaf + yTop) / 2, cz, MAT.glass, false);

    // 2 cánh mở ra hiên trước (+X)
    const halfLeaf = (w - 0.12) / 2;
    const pR = new THREE.Group();
    pR.position.set(xW + 0.02, 0, cz - halfLeaf);
    addBox(pR, 0.055, yLeaf - 0.02, 0.05, 0, yLeaf / 2, 0.025, MAT.aluFrame);
    addBox(pR, 0.055, yLeaf - 0.02, 0.05, 0, yLeaf / 2, halfLeaf - 0.025, MAT.aluFrame);
    addBox(pR, 0.055, 0.07, halfLeaf, 0, 0.035, halfLeaf / 2, MAT.aluFrame);
    addBox(pR, 0.055, 0.055, halfLeaf, 0, yLeaf - 0.03, halfLeaf / 2, MAT.aluFrame);
    addBox(pR, 0.022, yLeaf - 0.12, halfLeaf - 0.08, 0, yLeaf / 2, halfLeaf / 2, MAT.glass, false);
    wallGroup.add(pR);
    doorPivots.push({ pivot: pR, openAngle: Math.PI * 0.45 });

    const pL = new THREE.Group();
    pL.position.set(xW + 0.02, 0, cz + halfLeaf);
    addBox(pL, 0.055, yLeaf - 0.02, 0.05, 0, yLeaf / 2, -0.025, MAT.aluFrame);
    addBox(pL, 0.055, yLeaf - 0.02, 0.05, 0, yLeaf / 2, -halfLeaf + 0.025, MAT.aluFrame);
    addBox(pL, 0.055, 0.07, halfLeaf, 0, 0.035, -halfLeaf / 2, MAT.aluFrame);
    addBox(pL, 0.055, 0.055, halfLeaf, 0, yLeaf - 0.03, -halfLeaf / 2, MAT.aluFrame);
    addBox(pL, 0.022, yLeaf - 0.12, halfLeaf - 0.08, 0, yLeaf / 2, -halfLeaf / 2, MAT.glass, false);
    wallGroup.add(pL);
    doorPivots.push({ pivot: pL, openAngle: -Math.PI * 0.45 });

    // Lớp rèm & ánh sáng vàng cam ấm áp bên trong phòng như ảnh phối cảnh!
    const warmBackdropMat = new THREE.MeshStandardMaterial({
      color: '#f7c98b',
      emissive: '#f09c38',
      emissiveIntensity: 0.72,
      roughness: 0.82,
      side: THREE.DoubleSide,
      ...clipCfg,
    });
    buildPleatedCurtain(xW - 0.12, cz, w - 0.12, yTop - 0.06, 0.03, warmBackdropMat);
  };
  buildArchedFrontWindow(1035, 2645); // P.Ngủ 1 (tâm u = +3.66, đồng tâm 100% với Ô cửa tròn!)
  buildArchedFrontWindow(8160, 9770); // Phòng Thờ (tâm u = -3.465, lùi bên trái chừa mảng tường xám phải như ảnh!)

  // 3. Hệ cửa đi 1 cánh (gỗ pano phòng ngủ & cửa nhôm kính Bếp -> Sân phơi, WC) chuẩn bản lề & chiều mở CAD!
  const addSingleDoor = (hingeXmm, hingeZmm, widthMm, axis, dirSign, openSign, isGlassDoor = false) => {
    const w = widthMm / 1000;
    const h = 2.18;
    const hx = toX(hingeXmm), hz = toZ(hingeZmm);
    const frameT = 0.21;

    // Khuôn bao cửa 2 bên & trên đỉnh
    if (axis === 'X') {
      addBox(wallGroup, 0.045, h, frameT, hx, h / 2, hz, MAT.aluFrame);
      addBox(wallGroup, 0.045, h, frameT, hx + dirSign * w, h / 2, hz, MAT.aluFrame);
      addBox(wallGroup, w + 0.05, 0.045, frameT, hx + (dirSign * w) / 2, h, hz, MAT.aluFrame);
    } else {
      addBox(wallGroup, frameT, h, 0.045, hx, h / 2, hz, MAT.aluFrame);
      addBox(wallGroup, frameT, h, 0.045, hx, h / 2, hz + dirSign * w, MAT.aluFrame);
      addBox(wallGroup, frameT, 0.045, w + 0.05, hx, h, hz + (dirSign * w) / 2, MAT.aluFrame);
    }

    const piv = new THREE.Group();
    piv.position.set(hx, 0, hz);

    if (isGlassDoor) {
      // Cửa khung gỗ ấm kết hợp ô kính sáng nửa trên (dùng cho cửa Bếp ra Sân phơi & cửa WC dễ nhận diện, đồng bộ bản vẽ màu!)
      const cx = axis === 'X' ? (dirSign * w) / 2 : 0;
      const cz = axis === 'Z' ? (dirSign * w) / 2 : 0;
      addBox(piv, axis === 'X' ? 0.075 : 0.05, h, axis === 'Z' ? 0.075 : 0.05,
        axis === 'X' ? dirSign * 0.038 : 0, h / 2, axis === 'Z' ? dirSign * 0.038 : 0, MAT.woodDoor);
      addBox(piv, axis === 'X' ? 0.075 : 0.05, h, axis === 'Z' ? 0.075 : 0.05,
        axis === 'X' ? dirSign * (w - 0.038) : 0, h / 2, axis === 'Z' ? dirSign * (w - 0.038) : 0, MAT.woodDoor);
      addBox(piv, axis === 'X' ? w : 0.05, 0.09, axis === 'Z' ? w : 0.05, cx, h - 0.045, cz, MAT.woodDoor);
      addBox(piv, axis === 'X' ? w : 0.05, 0.08, axis === 'Z' ? w : 0.05, cx, 0.92, cz, MAT.woodDoor);
      addBox(piv, axis === 'X' ? w - 0.10 : 0.04, 0.88, axis === 'Z' ? w - 0.10 : 0.04, cx, 0.45, cz, MAT.woodDoor);
      addBox(piv, axis === 'X' ? w - 0.13 : 0.022, h - 1.05, axis === 'Z' ? w - 0.13 : 0.022, cx, 1.54, cz, MAT.glass, false);
    } else {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(axis === 'X' ? w : 0.048, h, axis === 'Z' ? w : 0.048),
        MAT.woodDoor
      );
      leaf.position.set(axis === 'X' ? (dirSign * w) / 2 : 0, h / 2, axis === 'Z' ? (dirSign * w) / 2 : 0);
      leaf.castShadow = true;
      piv.add(leaf);
    }

    const handle = new THREE.Mesh(new THREE.BoxGeometry(axis === 'X' ? 0.11 : 0.13, 0.028, axis === 'Z' ? 0.11 : 0.13), MAT.steel);
    handle.position.set(
      axis === 'X' ? dirSign * (w - 0.10) : 0,
      1.02,
      axis === 'Z' ? dirSign * (w - 0.10) : 0
    );
    piv.add(handle);

    // Cung tròn ký hiệu quỹ đạo mở cửa trên mặt sàn (hiển thị tinh tế cùng lớp Kích thước CAD!)
    const arcPts = [];
    const steps = 20;
    const startAng = axis === 'X' ? (dirSign > 0 ? 0 : Math.PI) : (dirSign > 0 ? -Math.PI / 2 : Math.PI / 2);
    const sweep = openSign * Math.PI * 0.5;
    for (let i = 0; i <= steps; i++) {
      const a = startAng + (i / steps) * sweep;
      arcPts.push(new THREE.Vector3(hx + Math.cos(a) * w, 0.025, hz - Math.sin(a) * w));
    }
    const arcLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPts),
      new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55 })
    );
    dimGroup.add(arcLine);

    wallGroup.add(piv);
    doorPivots.push({ pivot: piv, openAngle: openSign * Math.PI * 0.47 });
  };

  // 5 Cửa gỗ Phòng Ngủ (chuẩn vị trí má cửa, bản lề & chiều mở vào phòng đúng bản vẽ CAD)
  addSingleDoor(6600, 3425, 980, 'X', -1, -1, false);  // P.Ngủ 3 (mmX=5620..6600, bản lề phải 6600, mở Bắc -Z)
  addSingleDoor(7000, 3425, 920, 'X', 1, 1, false);    // P.Ngủ 2 (mmX=7000..7920, bản lề trái 7000, mở Bắc -Z)
  addSingleDoor(14300, 3425, 920, 'X', -1, -1, false); // P.Ngủ 1 (mmX=13380..14300, bản lề phải 14300, mở Bắc -Z)
  addSingleDoor(6580, 7575, 940, 'X', -1, 1, false);   // P.Ngủ 5 (mmX=5640..6580, bản lề phải 6580, mở Nam +Z)
  addSingleDoor(6980, 7575, 940, 'X', 1, -1, false);   // P.Ngủ 4 (mmX=6980..7920, bản lề trái 6980, mở Nam +Z)

  // CỬA BẾP + ĂN RA SÂN PHƠI (tường ngang mmZ=6310..6510, lỗ cửa mmX=480..1240, má cửa phải 110mm tới tường 1350, bản lề phải 1240 tại mặt Bắc 6335 mở ra Sân phơi -Z!)
  addSingleDoor(1240, 6340, 760, 'X', -1, -1, true);

  // Cửa WC1, Phòng Tắm & WC2 (chuẩn vị trí & chiều mở vào phòng đúng bản vẽ CAD)
  addSingleDoor(1280, 8505, 760, 'X', -1, 1, true);    // WC1 (mmX=520..1280, bản lề phải 1280, mở Nam +Z)
  addSingleDoor(1660, 8505, 740, 'X', 1, -1, true);    // Phòng Tắm (mmX=1660..2400, bản lề trái 1660, mở Nam +Z)
  addSingleDoor(1520, 750, 710, 'Z', 1, 1, true);      // WC2 (mmZ=750..1460, bản lề Bắc 750, mở Đông +X)

  // 4. Các cửa sổ hông
  const addSideWindow = (x0, x1, z0, z1, y0 = WIN_SILL, y1 = WIN_TOP) => {
    const cx = toX((x0 + x1) / 2), cz = toZ((z0 + z1) / 2);
    const w = Math.abs(x1 - x0) / 1000, d = Math.abs(z1 - z0) / 1000;
    const h = y1 - y0, cy = (y0 + y1) / 2;
    const alongX = w > d;

    addBox(wallGroup, alongX ? w : 0.07, 0.06, alongX ? 0.07 : d, cx, y0 + 0.03, cz, MAT.aluFrame);
    addBox(wallGroup, alongX ? w : 0.07, 0.06, alongX ? 0.07 : d, cx, y1 - 0.03, cz, MAT.aluFrame);
    addBox(wallGroup, 0.06, h, 0.06, cx, cy, cz, MAT.aluFrame);
    addBox(wallGroup, alongX ? w - 0.06 : 0.025, h - 0.08, alongX ? 0.025 : d - 0.06, cx, cy, cz, MAT.glass, false);
  };

  addSideWindow(1950, 2650, 60, 140, 1.35, WIN_TOP);
  addSideWindow(5150, 6050, 60, 140);
  addSideWindow(7900, 8800, 60, 140);
  addSideWindow(11350, 12250, 60, 140);
  addSideWindow(1950, 2650, 10860, 10940, 1.35, WIN_TOP);
  addSideWindow(5150, 6050, 10860, 10940);
  addSideWindow(8000, 8900, 10860, 10940);
  addSideWindow(12050, 13150, 10860, 10940);
  addSideWindow(60, 140, 6850, 7400);
  addSideWindow(60, 140, 9320, 9730, 1.35, WIN_TOP);
}

// ===================== 3. HỆ MÁI NHẬT NGÓI SÓNG TRÁNG MEN CHUẨN TỶ LỆ PHỐI CẢNH =====================
function buildJapaneseHipRoof() {
  // Cổ mái gạch thẻ nâu cánh hai bên (Y = 3.32..3.63m) & khối gạch thẻ xám giữa thẳng mép 2 trụ (mmZ = 3310..7685, Y = 3.32..3.81m)!
  addCadBox(roofGroup, 0, 16180, 120, 10880, WALL_H, 3.63, MAT.brownBrick);
  addCadBox(roofGroup, 15750, 16350, 3310, 7685, WALL_H, 3.81, MAT.friezeGrey);

  // Diềm sê-nô trắng mảnh thanh thoát 2 lớp phào (chính Y = 3.63..3.78m, sảnh giữa Y = 3.81..3.97m)
  addCadBox(roofGroup, -580, 16830, -560, 11560, 3.63, 3.74, MAT.corniceWhite);
  addCadBox(roofGroup, -630, 16880, -610, 11610, 3.72, 3.79, MAT.corniceWhite);

  addCadBox(roofGroup, 15500, 17200, 2650, 8350, 3.81, 3.93, MAT.corniceWhite);
  addCadBox(roofGroup, 15500, 17255, 2595, 8405, 3.90, 3.98, MAT.corniceWhite);

  // 7 Đèn LED âm trần diềm mái + Quầng sáng vàng ấm chiếu từ trên sê-nô xuống gạch cổ mái (chuẩn ảnh phối cảnh!)
  const downWashTex = (() => {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    const grd = g.createRadialGradient(64, 6, 3, 64, 14, 108);
    grd.addColorStop(0.0, 'rgba(255, 214, 130, 0.95)');
    grd.addColorStop(0.38, 'rgba(255, 172, 78, 0.48)');
    grd.addColorStop(1.0, 'rgba(255, 150, 50, 0.0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const downlightPositions = [
    [16520, 1150, 3.62, 16190], [16520, 2400, 3.62, 16190],
    [16820, 3850, 3.80, 16360], [16820, 5500, 3.80, 16360], [16820, 7150, 3.80, 16360],
    [16520, 8600, 3.62, 16190], [16520, 9850, 3.62, 16190],
  ];
  const dlMat = new THREE.MeshBasicMaterial({ color: '#ffeaad' });
  for (const [mmX, mmZ, y, wallX] of downlightPositions) {
    const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 16), dlMat);
    dl.position.set(toX(mmX), y, toZ(mmZ));
    roofGroup.add(dl);

    const glowMat = new THREE.MeshBasicMaterial({
      map: downWashTex,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.44), glowMat);
    glow.rotation.y = Math.PI / 2;
    glow.position.set(toX(wallX) + 0.014, y - 0.21, toZ(mmZ));
    roofGroup.add(glow);
  }

  const tileMatMain = new THREE.MeshStandardMaterial({
    map: roofColorTex,
    bumpMap: roofBumpTex,
    bumpScale: 0.055,
    roughness: 0.26,
    metalness: 0.20,
    envMapIntensity: 1.05,
    side: THREE.DoubleSide,
  });

  const addRoofFace = (pts) => {
    const p0 = new THREE.Vector3(...pts[0]);
    const p1 = new THREE.Vector3(...pts[1]);
    const eaveDir = new THREE.Vector3().subVectors(p1, p0).normalize();
    const pLast = new THREE.Vector3(...pts[2]);
    const normal = new THREE.Vector3().crossVectors(
      new THREE.Vector3().subVectors(p1, p0),
      new THREE.Vector3().subVectors(pLast, p0)
    ).normalize();
    if (normal.y < 0) normal.negate();
    const upSlope = new THREE.Vector3().crossVectors(normal, eaveDir).normalize();
    if (upSlope.y < 0) upSlope.negate();

    const pos = [], uvs = [];
    const scaleU = 0.96, scaleV = 0.88;
    const pushVert = (arr) => {
      const v = new THREE.Vector3(...arr);
      pos.push(v.x, v.y, v.z);
      const rel = new THREE.Vector3().subVectors(v, p0);
      uvs.push(rel.dot(eaveDir) * scaleU, rel.dot(upSlope) * scaleV);
    };
    for (let i = 1; i < pts.length - 1; i++) {
      pushVert(pts[0]); pushVert(pts[i]); pushVert(pts[i + 1]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, tileMatMain);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    roofGroup.add(mesh);
  };

  const addRidgeCap = (a, b, radius = 0.095) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dist = va.distanceTo(vb);
    const dir = new THREE.Vector3().subVectors(vb, va).normalize();
    const mid = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.06, dist + 0.04, 14), MAT.ridgeDark);
    cyl.position.copy(mid);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    cyl.castShadow = true;
    roofGroup.add(cyl);

    // Các đốt ngói bò úp nóc nổi khối cách đều mỗi 0.28m
    const steps = Math.floor(dist / 0.28);
    for (let i = 0; i <= steps; i++) {
      const p = new THREE.Vector3().lerpVectors(va, vb, i / Math.max(1, steps));
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, 0.045, 12), MAT.ridgeDark);
      ring.position.copy(p);
      ring.quaternion.copy(cyl.quaternion);
      roofGroup.add(ring);
    }
  };

  // Mái Nhật chính: chân mái Y = 3.78m, đỉnh mái Y = 5.62m, đỉnh nóc ngang rộng chuẩn 2.24m (z = -1.12..+1.12)!
  const xBack = toX(-580), xFront = toX(16830);
  const zNorth = toZ(-560), zSouth = toZ(11560);
  const yBase = 3.78, yPeak = 5.62;
  const xRF = 3.65, xRB = -3.85;
  const zRL = 1.12, zRR = -1.12;

  const FL = [xFront, yBase, zSouth];
  const FR = [xFront, yBase, zNorth];
  const BL = [xBack, yBase, zSouth];
  const BR = [xBack, yBase, zNorth];
  const P_FL = [xRF, yPeak, zRL];
  const P_FR = [xRF, yPeak, zRR];
  const P_FC = [xRF, yPeak, 0];
  const P_BC = [xRB, yPeak, 0];

  addRoofFace([FL, FR, P_FR, P_FL]);
  addRoofFace([BR, BL, P_BC]);
  addRoofFace([BL, FL, P_FL, P_BC]);
  addRoofFace([FR, BR, P_BC, P_FR]);
  addRoofFace([P_FL, P_FR, P_BC]);

  addRidgeCap(FL, P_FL);
  addRidgeCap(FR, P_FR);
  addRidgeCap(P_FL, P_FR, 0.105);
  addRidgeCap(P_FC, P_BC, 0.105);
  addRidgeCap(BL, P_BC);
  addRidgeCap(BR, P_BC);

  // Mái sảnh phụ phía trước: chân mái Y = 3.97m, đỉnh tam giác Y = 5.06m chuẩn tỷ lệ ảnh phối cảnh!
  const sxF = toX(17210), sxB = toX(14150);
  const szL = toZ(8360), szR = toZ(2640);
  const sy0 = 3.97, syPeak = 5.06, sxPeak = toX(15080);

  const S_FL = [sxF, sy0, szL], S_FR = [sxF, sy0, szR];
  const S_BL = [sxB, sy0, szL], S_BR = [sxB, sy0, szR];
  const S_PK = [sxPeak, syPeak, 0], S_BK = [sxB, syPeak, 0];

  addRoofFace([S_FL, S_FR, S_PK]);
  addRoofFace([S_BL, S_FL, S_PK, S_BK]);
  addRoofFace([S_FR, S_BR, S_BK, S_PK]);
  addRidgeCap(S_FL, S_PK, 0.088);
  addRidgeCap(S_FR, S_PK, 0.088);
  addRidgeCap(S_PK, S_BK, 0.092);
}

// ===================== 4. NỘI THẤT CHI TIẾT CHÂN THỰC (BO GÓC & VÂN GỖ THẬT) =====================
function buildAllFurniture() {
  // Cây cảnh nội thất lá bản tự nhiên (Monstera / Bàng Singapore, không dùng quả cầu trơn!)
  const addIndoorPlant = (mmX, mmZ, scale = 1.0) => {
    const g = new THREE.Group();
    g.position.set(toX(mmX), 0, toZ(mmZ));
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * scale, 0.13 * scale, 0.34 * scale, 20), MAT.ceramicWhite);
    pot.position.y = 0.17 * scale;
    pot.castShadow = true;
    g.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155 * scale, 0.155 * scale, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: '#2b1e14', roughness: 0.95 })
    );
    soil.position.y = 0.33 * scale;
    g.add(soil);

    const stemMat = new THREE.MeshStandardMaterial({ color: '#2f5a27', roughness: 0.7 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#376f2e', roughness: 0.45, side: THREE.DoubleSide });

    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2 + (i % 2) * 0.25;
      const h = (0.38 + (i % 4) * 0.13) * scale;
      const spread = (0.14 + (i % 3) * 0.07) * scale;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, h, 6), stemMat);
      stem.position.set(Math.cos(ang) * spread * 0.4, 0.22 * scale + h * 0.4, Math.sin(ang) * spread * 0.4);
      stem.rotation.z = -Math.cos(ang) * 0.28;
      stem.rotation.x = Math.sin(ang) * 0.28;
      g.add(stem);

      // Phiến lá mỏng uốn cong tự nhiên
      const blade = new THREE.Mesh(new THREE.CircleGeometry(0.13 * scale, 10), leafMat);
      blade.scale.set(1.35, 0.82, 1);
      blade.position.set(Math.cos(ang) * spread, 0.26 * scale + h * 0.82, Math.sin(ang) * spread);
      blade.rotation.x = -Math.PI * 0.36 + (i % 3) * 0.12;
      blade.rotation.y = -ang;
      blade.castShadow = true;
      g.add(blade);
    }
    furnGroup.add(g);
  };

  // Tranh treo tường đóng khung gỗ trang trí
  const addWallArt = (x, y, z, w, h, rotY, tone1, tone2) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    addBox(g, w, h, 0.035, 0, 0, 0, MAT.walnut, false);
    const artTex = makeTex(128, 128, (ctx, cw, ch) => {
      ctx.fillStyle = '#f3efe6';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = tone1;
      ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.48, cw * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tone2;
      ctx.fillRect(cw * 0.18, ch * 0.62, cw * 0.64, ch * 0.22);
    });
    addBox(g, w - 0.07, h - 0.07, 0.01, 0, 0, 0.018, new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.6 }), false);
    furnGroup.add(g);
  };

  // --- 1. PHÒNG KHÁCH (25.6 m²) ---
  {
    const sx = toX(11000), sz = toZ(3940);
    // Khung đế gỗ sofa + 3 đệm ngồi bo góc mềm + 3 đệm tựa lưng + gối trang trí
    addBox(furnGroup, 2.56, 0.14, 0.90, sx, 0.13, sz, MAT.oak);
    for (const dx of [-1.18, 0, 1.18]) {
      for (const dz of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.10, 8), MAT.blackMetal);
        leg.position.set(sx + dx, 0.05, sz + dz);
        furnGroup.add(leg);
      }
    }
    for (let i = -1; i <= 1; i++) {
      addSoftBox(furnGroup, 0.76, 0.18, 0.78, sx + i * 0.78, 0.28, sz + 0.04, MAT.fabricBeige, 0.05);
      addSoftBox(furnGroup, 0.75, 0.42, 0.18, sx + i * 0.78, 0.54, sz - 0.32, MAT.fabricBeige, 0.05);
    }
    addSoftBox(furnGroup, 0.17, 0.44, 0.88, sx - 1.21, 0.38, sz, MAT.fabricBeige, 0.045);
    addSoftBox(furnGroup, 0.17, 0.44, 0.88, sx + 1.21, 0.38, sz, MAT.fabricBeige, 0.045);
    // Gối tựa mềm
    addSoftBox(furnGroup, 0.34, 0.32, 0.13, sx - 0.92, 0.48, sz - 0.15, MAT.fabricTaupe, 0.05, 0.25);
    addSoftBox(furnGroup, 0.34, 0.32, 0.13, sx + 0.92, 0.48, sz - 0.15, MAT.fabricSlate, 0.05, -0.25);

    // Tranh nghệ thuật treo sau sofa (cao dưới 1.15m hoặc gắn tường)
    addWallArt(sx, 1.95, toZ(3535), 1.45, 0.82, 0, '#c89b6e', '#5d737e');

    // Thảm dệt sợi + Bàn trà mặt đá + Khay ấm trà sứ
    addBox(furnGroup, 2.85, 0.016, 1.90, sx, 0.009, toZ(5060), MAT.rug, false, true);
    addSoftBox(furnGroup, 1.26, 0.28, 0.64, sx, 0.20, toZ(5060), MAT.oak, 0.03);
    addSoftBox(furnGroup, 1.32, 0.045, 0.70, sx, 0.37, toZ(5060), MAT.graniteWhite, 0.025);
    addBox(furnGroup, 0.30, 0.025, 0.21, sx - 0.16, 0.405, toZ(5060), MAT.walnut);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), MAT.ceramicWhite);
    teapot.position.set(sx - 0.18, 0.45, toZ(5060));
    furnGroup.add(teapot);

    // 2 Ghế bành thư giãn bo mềm hai bên bàn trà
    const addLoungeChair = (mmX, mmZ, rotY) => {
      const g = new THREE.Group();
      g.position.set(toX(mmX), 0, toZ(mmZ));
      g.rotation.y = rotY;
      addSoftBox(g, 0.70, 0.18, 0.68, 0, 0.26, 0, MAT.fabricBeige, 0.045);
      addSoftBox(g, 0.68, 0.40, 0.16, 0, 0.52, -0.25, MAT.fabricBeige, 0.045);
      addSoftBox(g, 0.10, 0.38, 0.68, -0.32, 0.34, 0, MAT.oak, 0.025);
      addSoftBox(g, 0.10, 0.38, 0.68, 0.32, 0.34, 0, MAT.oak, 0.025);
      furnGroup.add(g);
    };
    addLoungeChair(9620, 5060, Math.PI * 0.46);
    addLoungeChair(12380, 5060, -Math.PI * 0.46);

    // Kệ Tivi gỗ óc chó + Smart TV 65" + Loa Soundbar
    addSoftBox(furnGroup, 2.40, 0.38, 0.44, sx, 0.23, toZ(7240), MAT.oak, 0.025);
    addSoftBox(furnGroup, 2.44, 0.035, 0.47, sx, 0.435, toZ(7240), MAT.walnut, 0.015);
    addBox(furnGroup, 0.92, 0.055, 0.08, sx, 0.48, toZ(7260), MAT.blackMetal); // Soundbar
    addBox(furnGroup, 1.54, 0.88, 0.04, sx, 1.18, toZ(7425), MAT.blackMetal);
    addBox(furnGroup, 1.49, 0.83, 0.01, sx, 1.18, toZ(7402),
      new THREE.MeshStandardMaterial({ color: '#101b29', roughness: 0.08, metalness: 0.65, envMapIntensity: 1.5 }));

    // Hệ lam kệ gỗ ngăn Phòng Khách & Bếp + Ăn (đặc nguyên khối vân gỗ)
    addCadBox(furnGroup, 8160, 8440, 3500, 5650, 0, 0.92, MAT.oak);
    for (let z = 3640; z <= 5540; z += 190) {
      addCadBox(furnGroup, 8220, 8380, z, z + 48, 0.92, 2.65, MAT.oak);
    }
    addCadBox(furnGroup, 8160, 8440, 3500, 5650, 2.65, 2.75, MAT.walnut);

    addIndoorPlant(12800, 3880, 1.15);

    const lvLight = new THREE.PointLight('#ffe2b0', 0.55, 9.5, 2);
    lvLight.position.set(sx, 3.3, toZ(5400));
    furnGroup.add(lvLight);
    nightLights.push({ light: lvLight, day: 0.3, sunset: 0.95, night: 1.9 });
  }

  // --- 2. PHÒNG THỜ (11.3 m²) ---
  {
    const ax = toX(11420), az = toZ(9150);
    addSoftBox(furnGroup, 0.88, 0.12, 1.98, ax, 1.21, az, MAT.altarWood, 0.02);
    for (const dx of [-0.36, 0.36]) {
      for (const dz of [-0.88, 0.88]) {
        addBox(furnGroup, 0.10, 1.16, 0.10, ax + dx, 0.58, az + dz, MAT.altarWood);
      }
    }
    addBox(furnGroup, 0.045, 0.24, 1.80, ax + 0.38, 1.03, az, MAT.oak);
    addSoftBox(furnGroup, 0.62, 0.58, 0.88, toX(11860), 0.29, az, MAT.altarWood, 0.02);

    const addBrass = (r, h, dx, dz) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, h, 18), MAT.brass);
      m.position.set(ax + dx, 1.27 + h / 2, az + dz);
      m.castShadow = true;
      furnGroup.add(m);
    };
    addBrass(0.115, 0.34, -0.18, 0);
    addBrass(0.045, 0.29, -0.18, -0.46);
    addBrass(0.045, 0.29, -0.18, 0.46);
    addBrass(0.085, 0.14, 0.12, 0);
    addBrass(0.10, 0.34, -0.15, -0.76);
    addBrass(0.10, 0.34, -0.15, 0.76);

    // Lục bình sứ trắng vẽ men xanh bên cạnh bàn thờ
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.98, 20), MAT.ceramicWhite);
    vase.position.set(toX(11320), 0.49, toZ(7960));
    vase.castShadow = true;
    furnGroup.add(vase);

    addIndoorPlant(14100, 10420, 1.05);

    const altarLight = new THREE.PointLight('#ffbc66', 0.5, 6.5, 2);
    altarLight.position.set(toX(12500), 3.1, az);
    furnGroup.add(altarLight);
    nightLights.push({ light: altarLight, day: 0.35, sunset: 0.9, night: 1.6 });
  }

  // --- 3. PHÒNG BẾP + ĂN (26.4 m²) ---
  {
    // Hệ tủ bếp chữ L dưới + Mặt đá thạch anh trắng + Gờ chắn nước (kết thúc tại mmZ=5760 để nhường chỗ máy lọc nước tới đúng góc tường mmZ=6410)
    addCadBox(furnGroup, 1550, 4550, 3510, 4110, 0, 0.84, MAT.oak);
    addCadBox(furnGroup, 1550, 4575, 3510, 4135, 0.84, 0.88, MAT.graniteWhite);
    addCadBox(furnGroup, 1560, 2160, 4110, 5760, 0, 0.84, MAT.oak);
    addCadBox(furnGroup, 1560, 2185, 4110, 5785, 0.84, 0.88, MAT.graniteWhite);

    // Tủ bếp trên cánh trắng kem hiện đại (cao 2.25m)
    addCadBox(furnGroup, 1550, 4550, 3510, 3870, 1.48, 2.26, MAT.ceramicWhite);
    addCadBox(furnGroup, 1560, 1920, 3870, 5760, 1.48, 2.26, MAT.ceramicWhite);

    // Chậu rửa đôi Inox âm bàn + Vòi rửa cổ ngỗng Inox
    addCadBox(furnGroup, 2920, 3680, 3610, 4030, 0.86, 0.89, MAT.steel);
    addCadBox(furnGroup, 2960, 3290, 3650, 3980, 0.85, 0.895, MAT.darkMarble);
    addCadBox(furnGroup, 3330, 3640, 3650, 3980, 0.85, 0.895, MAT.darkMarble);
    const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 18, Math.PI), MAT.steel);
    faucet.position.set(toX(3310), 1.02, toZ(3630));
    faucet.rotation.y = Math.PI / 2;
    furnGroup.add(faucet);

    // Bếp từ âm mặt kính đen + Máy hút mùi Inox
    addCadBox(furnGroup, 1650, 2080, 4500, 5220, 0.87, 0.895, MAT.darkMarble);
    addCadBox(furnGroup, 1560, 2120, 4480, 5240, 1.56, 1.66, MAT.steel);

    // Máy lọc nước đứng đặt sát góc trong tường bếp (mmX=1560..2040, mmZ=5830..6430, ngang bằng mép tường bước giật 6310..6510 đúng bản vẽ!) & Tủ lạnh Side-by-Side
    addCadBox(furnGroup, 1560, 2040, 5830, 6430, 0, 1.08, MAT.darkMarble);
    addCadBox(furnGroup, 4620, 5480, 3520, 4180, 0, 1.84, MAT.steel);
    addBox(furnGroup, 0.02, 0.95, 0.03, toX(5030), 1.05, toZ(4200), MAT.blackMetal);
    addBox(furnGroup, 0.02, 0.95, 0.03, toX(5080), 1.05, toZ(4200), MAT.blackMetal);

    // Bộ bàn ăn gỗ sồi nguyên khối 8 ghế chân thon thanh thoát
    const tx = toX(5300), tz = toZ(5450);
    addSoftBox(furnGroup, 2.26, 0.055, 0.98, tx, 0.74, tz, MAT.oak, 0.025);
    for (const dx of [-0.96, 0.96]) {
      for (const dz of [-0.38, 0.38]) {
        const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.026, 0.72, 12), MAT.walnut);
        tLeg.position.set(tx + dx, 0.36, tz + dz);
        tLeg.castShadow = true;
        furnGroup.add(tLeg);
      }
    }

    const addDiningChair = (cx, cz, faceSign) => {
      addSoftBox(furnGroup, 0.43, 0.055, 0.43, cx, 0.45, cz, MAT.fabricBeige, 0.02);
      addSoftBox(furnGroup, 0.42, 0.36, 0.045, cx, 0.69, cz - faceSign * 0.19, MAT.oak, 0.015);
      for (const lx of [-0.17, 0.17]) {
        for (const lz of [-0.17, 0.17]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 0.44, 8), MAT.walnut);
          leg.position.set(cx + lx, 0.22, cz + lz);
          furnGroup.add(leg);
        }
      }
    };
    for (let i = 0; i < 4; i++) {
      const cx = tx - 0.76 + i * 0.51;
      addDiningChair(cx, tz - 0.62, 1);
      addDiningChair(cx, tz + 0.62, -1);
    }

    // 3 Đèn thả trần trang trí phía trên bàn ăn
    for (const dx of [-0.55, 0, 0.55]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), MAT.blackMetal);
      cord.position.set(tx + dx, 2.65, tz);
      furnGroup.add(cord);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 18), MAT.blackMetal);
      shade.position.set(tx + dx, 2.02, tz);
      furnGroup.add(shade);
    }

    const kitLight = new THREE.PointLight('#ffe5b8', 0.55, 9.5, 2);
    kitLight.position.set(tx, 2.9, tz);
    furnGroup.add(kitLight);
    nightLights.push({ light: kitLight, day: 0.3, sunset: 0.95, night: 1.85 });
  }

  // --- 4. NỘI THẤT 5 PHÒNG NGỦ (Giường nệm bo mềm, Chăn gấp, Gối phồng, Tủ áo cánh phẳng có tay nắm) ---
  const buildBedroomSet = ({ bedX, headDir, wardBox, deskX, lampX, plantPos }) => {
    const bx = toX(bedX);
    const isNorth = headDir === 'N';
    const bz = toZ(isNorth ? 1260 : 9740);
    const headZ = toZ(isNorth ? 275 : 10725);
    const pillowZ = toZ(isNorth ? 560 : 10440);

    // Khung giường gỗ + Tựa đầu giường bọc nệm nỉ êm
    addSoftBox(furnGroup, 1.90, 0.24, 2.06, bx, 0.14, bz, MAT.oak, 0.025);
    addBox(furnGroup, 1.94, 1.06, 0.08, bx, 0.53, headZ, MAT.walnut);
    addSoftBox(furnGroup, 1.80, 0.62, 0.07, bx, 0.68, headZ + (isNorth ? 0.04 : -0.04), MAT.fabricTaupe, 0.03);

    // Đệm bo tròn + Chăn bông gấp mềm + Tấm phủ cuối giường + 2 Gối phồng
    addSoftBox(furnGroup, 1.80, 0.21, 1.98, bx, 0.34, bz, MAT.fabricWhite, 0.055);
    addSoftBox(furnGroup, 1.83, 0.22, 1.26, bx, 0.36, bz + (isNorth ? 0.35 : -0.35), MAT.fabricBeige, 0.06);
    addSoftBox(furnGroup, 1.85, 0.23, 0.42, bx, 0.37, bz + (isNorth ? 0.72 : -0.72), MAT.fabricSlate, 0.04);
    addSoftBox(furnGroup, 0.66, 0.13, 0.42, bx - 0.46, 0.49, pillowZ, MAT.fabricWhite, 0.055);
    addSoftBox(furnGroup, 0.66, 0.13, 0.42, bx + 0.46, 0.49, pillowZ, MAT.fabricWhite, 0.055);

    // Tủ quần áo gỗ đặc 2.18m có khe cánh & tay nắm kim loại (không cắt rỗng!)
    addCadBox(furnGroup, wardBox[0], wardBox[1], wardBox[2], wardBox[3], 0, 2.18, MAT.oak);
    const wxMid = toX((wardBox[0] + wardBox[1]) / 2);
    const wzMid = toZ((wardBox[2] + wardBox[3]) / 2);
    const faceEast = bedX > wardBox[1];
    addBox(furnGroup, 0.02, 0.75, 0.04, wxMid + (faceEast ? 0.31 : -0.31), 1.08, wzMid, MAT.blackMetal);

    // Bàn học / trang điểm + Ghế đôn nệm tròn
    const dx = toX(deskX);
    const dz = toZ(isNorth ? 480 : 10520);
    addSoftBox(furnGroup, 1.04, 0.045, 0.50, dx, 0.74, dz, MAT.oak, 0.015);
    addBox(furnGroup, 0.05, 0.73, 0.46, dx - 0.47, 0.365, dz, MAT.walnut);
    addBox(furnGroup, 0.32, 0.71, 0.46, dx + 0.34, 0.355, dz, MAT.oak);
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.12, 20), MAT.fabricBeige);
    stool.position.set(dx - 0.08, 0.40, dz + (isNorth ? 0.48 : -0.48));
    stool.castShadow = true;
    furnGroup.add(stool);
    const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.34, 16), MAT.oak);
    stoolBase.position.set(dx - 0.08, 0.17, dz + (isNorth ? 0.48 : -0.48));
    furnGroup.add(stoolBase);

    if (lampX) {
      const lx = toX(lampX), lz = toZ(isNorth ? 460 : 10540);
      addSoftBox(furnGroup, 0.46, 0.48, 0.42, lx, 0.24, lz, MAT.oak, 0.02);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.20, 18), MAT.sheerCurtain);
      shade.position.set(lx, 0.62, lz);
      furnGroup.add(shade);
    }

    if (plantPos) addIndoorPlant(plantPos[0], plantPos[1], 0.92);
  };

  buildBedroomSet({ bedX: 13050, headDir: 'N', wardBox: [10560, 11160, 220, 3250], deskX: 11680, lampX: 14220 });
  buildBedroomSet({ bedX: 9350, headDir: 'N', wardBox: [6910, 7510, 220, 2350], deskX: 8050 });
  buildBedroomSet({ bedX: 4220, headDir: 'N', wardBox: [6140, 6740, 220, 2350], deskX: 5580, plantPos: [3550, 3000] });
  buildBedroomSet({ bedX: 9380, headDir: 'S', wardBox: [6910, 7510, 8650, 10780], deskX: 8080, lampX: 10520 });
  buildBedroomSet({ bedX: 4220, headDir: 'S', wardBox: [6140, 6740, 8650, 10780], deskX: 5580, plantPos: [3550, 8000] });

  // --- 5. KHU VỆ SINH & SÂN PHƠI ---
  const addToilet = (mmX, mmZ, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(toX(mmX), 0, toZ(mmZ));
    g.rotation.y = rotY;
    addSoftBox(g, 0.38, 0.74, 0.20, 0, 0.37, -0.21, MAT.ceramicWhite, 0.03);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.42, 20), MAT.ceramicWhite);
    bowl.position.set(0, 0.21, 0.08);
    g.add(bowl);
    furnGroup.add(g);
  };

  const addVanity = (x0, x1, z0, z1) => {
    addCadBox(furnGroup, x0, x1, z0, z1, 0.52, 0.84, MAT.oak);
    addCadBox(furnGroup, x0 - 15, x1 + 15, z0 - 15, z1 + 15, 0.84, 0.88, MAT.graniteWhite);
    const cx = toX((x0 + x1) / 2), cz = toZ((z0 + z1) / 2);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.11, 20), MAT.ceramicWhite);
    basin.position.set(cx, 0.93, cz);
    furnGroup.add(basin);
  };

  addVanity(2550, 3030, 320, 920);
  addToilet(2720, 1550, -Math.PI / 2);
  addCadBox(furnGroup, 1560, 3030, 2150, 2185, 0, 1.95, MAT.glass, false);

  addVanity(2550, 3040, 7660, 8350);
  addToilet(800, 10420, Math.PI);

  addBox(furnGroup, 0.05, 1.35, 0.05, toX(2980), 1.45, toZ(9700), MAT.steel);
  addBox(furnGroup, 0.25, 0.035, 0.22, toX(2840), 2.12, toZ(9700), MAT.steel);

  // Máy giặt lồng ngang + Giàn phơi
  addSoftBox(furnGroup, 0.64, 0.86, 0.62, toX(1010), 0.40, toZ(4000), MAT.ceramicWhite, 0.03);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.05, 24), MAT.darkMarble);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(toX(680), 0.46, toZ(4000));
  furnGroup.add(drum);
  addBox(furnGroup, 0.035, 1.65, 0.035, toX(550), 0.80, toZ(1800), MAT.steel);
  addBox(furnGroup, 0.035, 1.65, 0.035, toX(550), 0.80, toZ(3050), MAT.steel);
  addBox(furnGroup, 0.035, 0.035, 1.45, toX(550), 1.62, toZ(2425), MAT.steel);
}

// ===================== 5. CÂY XANH & CẢNH QUAN TỰ NHIÊN (ORGANIC BOTANICAL FOLIAGE) =====================
function makeOrganicFoliageGeometry(radius, seedNum) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const n = 1 + 0.22 * Math.sin(vx * 3.7 + seedNum) * Math.cos(vy * 4.1 - seedNum) + 0.12 * Math.sin(vz * 5.3);
    pos.setXYZ(i, vx * n, vy * n * 0.82, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildLandscape() {
  const barkMat = new THREE.MeshStandardMaterial({ map: walnutGrainTex, roughness: 0.92 });
  const greenCoreMat = new THREE.MeshStandardMaterial({ map: greenCanopySurface, roughness: 0.86 });
  const purpleCoreMat = new THREE.MeshStandardMaterial({ map: purpleCanopySurface, roughness: 0.86 });

  const greenCardMat = new THREE.MeshStandardMaterial({
    map: greenLeafCardTex, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.75,
  });
  const purpleCardMat = new THREE.MeshStandardMaterial({
    map: purpleFlowerCardTex, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.75,
  });

  // 1. Thảm cây bụi lá nhỏ tự nhiên trong 2 bồn hoa mặt tiền (thay cho hàng bi tròn!)
  const fillNaturalHedge = (z0Mm, z1Mm, seedBase) => {
    const rnd = seededRand(seedBase);
    const zStart = toZ(z0Mm + 160), zEnd = toZ(z1Mm - 160);
    const len = Math.abs(zEnd - zStart);
    const midZ = (zStart + zEnd) / 2;

    // Lõi bụi cây gợn sóng hữu cơ
    const segZ = 22;
    const hedgeGeo = new THREE.BoxGeometry(0.48, 0.28, len, 3, 2, segZ);
    const hp = hedgeGeo.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      const hx = hp.getX(i), hy = hp.getY(i), hz = hp.getZ(i);
      if (hy > 0) {
        hp.setY(i, hy + (Math.sin(hz * 6.5) * 0.04 + (rnd() - 0.5) * 0.06));
      }
      hp.setX(i, hx + (rnd() - 0.5) * 0.05);
    }
    hedgeGeo.computeVertexNormals();
    const hedgeBase = new THREE.Mesh(hedgeGeo, greenCoreMat);
    hedgeBase.position.set(toX(16560), 0.13, midZ);
    hedgeBase.castShadow = true;
    hedgeBase.receiveShadow = true;
    envGroup.add(hedgeBase);

    // Các cụm cành lá alpha đan chéo trên mặt bụi cây tạo độ tơi xốp thật
    const tufts = Math.floor(len / 0.24);
    for (let i = 0; i <= tufts; i++) {
      const tz = zStart + (i / tufts) * (zEnd - zStart);
      for (let k = 0; k < 2; k++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), greenCardMat);
        card.position.set(toX(16560) + (rnd() - 0.5) * 0.14, 0.22 + rnd() * 0.06, tz);
        card.rotation.y = rnd() * Math.PI;
        card.rotation.x = (rnd() - 0.5) * 0.5;
        card.castShadow = true;
        envGroup.add(card);
      }
    }
  };
  fillNaturalHedge(-40, 4030, 101);
  fillNaturalHedge(6970, 11040, 202);

  // 2. Cây Vạn Tuế / Cọ cảnh lá xòe dày dặn ở bồn hoa trái (đặt đúng vị trí X_img=236 => mmZ=9430!)
  {
    const px = toX(16580), pz = toZ(9430);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 12), barkMat);
    stem.position.set(px, 0.17, pz);
    stem.castShadow = true;
    envGroup.add(stem);

    const frondMat = new THREE.MeshStandardMaterial({ color: '#488236', roughness: 0.52, side: THREE.DoubleSide });
    for (let layer = 0; layer < 3; layer++) {
      const count = 14 - layer * 2;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + layer * 0.28;
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62 - layer * 0.08, 5), frondMat);
        blade.scale.set(0.32, 1, 1.1);
        const tilt = 0.88 - layer * 0.24;
        blade.position.set(
          px + Math.cos(ang) * 0.26 * Math.sin(tilt),
          0.36 + layer * 0.09 + 0.22 * Math.cos(tilt),
          pz + Math.sin(ang) * 0.26 * Math.sin(tilt)
        );
        blade.rotation.y = -ang;
        blade.rotation.z = -tilt;
        blade.castShadow = true;
        envGroup.add(blade);
      }
    }
  }

  // 3. Cây tiểu cảnh thân mảnh lá nhỏ thanh thoát trước Ô cửa tròn cánh phải (đặt đúng X_img=780 => mmZ=1740!)
  {
    const tx = toX(16580), tz = toZ(1740);
    const g = new THREE.Group();
    g.position.set(tx, 0.02, tz);

    const addBranch = (x0, y0, z0, x1, y1, z1, r0, r1) => {
      const va = new THREE.Vector3(x0, y0, z0), vb = new THREE.Vector3(x1, y1, z1);
      const len = va.distanceTo(vb);
      const mid = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), barkMat);
      cyl.position.copy(mid);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(vb, va).normalize());
      cyl.castShadow = true;
      g.add(cyl);
    };

    // Cụm đa thân mảnh mai thanh nhã (không che lấp viền tròn như chùm tròn to!)
    addBranch(0, 0, 0, 0.02, 1.15, 0.02, 0.024, 0.015);
    addBranch(0.02, 1.15, 0.02, -0.08, 2.25, 0.12, 0.015, 0.007);
    addBranch(0.01, 0.75, 0.01, 0.09, 1.95, -0.18, 0.015, 0.007);
    addBranch(-0.01, 0.55, -0.02, -0.06, 1.65, 0.24, 0.013, 0.006);
    addBranch(0.02, 1.45, 0.05, 0.06, 2.52, -0.06, 0.011, 0.005);

    const airySpots = [
      [-0.08, 2.25, 0.12, 0.28],
      [0.09, 1.95, -0.18, 0.26],
      [-0.06, 1.62, 0.24, 0.25],
      [0.06, 2.48, -0.06, 0.24],
      [0.04, 1.32, -0.08, 0.24],
      [-0.04, 1.02, 0.10, 0.22],
    ];
    for (const [fx, fy, fz, rad] of airySpots) {
      for (let a = 0; a < 3; a++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(rad * 1.6, rad * 1.4), greenCardMat);
        card.position.set(fx, fy, fz);
        card.rotation.y = (a / 3) * Math.PI + fy;
        card.rotation.x = (a - 1) * 0.28;
        card.castShadow = true;
        g.add(card);
      }
    }
    envGroup.add(g);
  }

  // 4. Cây bóng mát sân vườn lớn có thân phân cành chữ Y & tán lá hữu cơ nhiều lớp
  const addBotanicalTree = (x, z, height, isPurple = false, scale = 1.0, seed = 11) => {
    const rnd = seededRand(seed);
    const g = new THREE.Group();
    g.position.set(x, -0.45, z);

    const coreMat = isPurple ? purpleCoreMat : greenCoreMat;
    const cardMat = isPurple ? purpleCardMat : greenCardMat;

    const addLimb = (pA, pB, r0, r1) => {
      const va = new THREE.Vector3(...pA), vb = new THREE.Vector3(...pB);
      const d = va.distanceTo(vb);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d, 9), barkMat);
      m.position.addVectors(va, vb).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(vb, va).normalize());
      m.castShadow = true;
      g.add(m);
    };

    const trunkTop = height * 0.40;
    addLimb([0, 0, 0], [0.08 * scale, trunkTop, -0.05 * scale], 0.22 * scale, 0.14 * scale);

    const subCrowns = [
      [0.05, height * 0.72, 0.0, 1.38],
      [0.95, height * 0.58, 0.65, 1.08],
      [-0.95, height * 0.60, -0.55, 1.12],
      [0.58, height * 0.78, -0.78, 1.02],
      [-0.62, height * 0.74, 0.82, 1.00],
      [0.0, height * 0.86, 0.15, 0.95],
    ];

    let k = 0;
    for (const [cx, cy, cz, cr] of subCrowns) {
      const target = [cx * scale, cy, cz * scale];
      if (k > 0 && k < 5) {
        addLimb([0.08 * scale, trunkTop * 0.92, -0.05 * scale], [target[0] * 0.85, target[1] * 0.92, target[2] * 0.85], 0.11 * scale, 0.05 * scale);
      }
      const core = new THREE.Mesh(makeOrganicFoliageGeometry(cr * scale * 0.76, seed + k * 7), coreMat);
      core.position.set(...target);
      core.rotation.set(rnd(), rnd() * 3, rnd());
      core.castShadow = true;
      core.receiveShadow = true;
      g.add(core);

      // Các lớp cành lá alpha xòe quanh rìa tán cây xóa bỏ hoàn toàn viền trơn!
      for (let c = 0; c < 4; c++) {
        const ang = (c / 4) * Math.PI + rnd() * 0.4;
        const card = new THREE.Mesh(new THREE.PlaneGeometry(cr * scale * 2.05, cr * scale * 1.65), cardMat);
        card.position.set(
          target[0] + Math.cos(ang) * 0.18 * scale,
          target[1] + (rnd() - 0.4) * 0.22 * scale,
          target[2] + Math.sin(ang) * 0.18 * scale
        );
        card.rotation.set((rnd() - 0.5) * 0.7, ang, (rnd() - 0.5) * 0.4);
        card.castShadow = true;
        g.add(card);
      }
      k++;
    }
    envGroup.add(g);
  };

  addBotanicalTree(toX(14800), toZ(13350), 4.9, true, 1.05, 31);
  addBotanicalTree(toX(9400), toZ(14800), 8.6, false, 1.52, 42);
  addBotanicalTree(toX(10800), toZ(-3900), 8.4, false, 1.48, 53);
  addBotanicalTree(toX(15200), toZ(-3500), 6.6, false, 1.24, 64);
  addBotanicalTree(toX(-3600), toZ(13400), 7.8, false, 1.38, 75);
  addBotanicalTree(toX(-4200), toZ(-3300), 8.0, false, 1.42, 86);

  // Tường rào bao khuôn viên + Hàng rào cây xanh cắt tỉa tự nhiên
  const wallFenceMat = new THREE.MeshStandardMaterial({ color: '#6d747d', roughness: 0.86 });
  addBox(envGroup, 28, 2.0, 0.22, toX(10000), 0.55, -10.8, wallFenceMat);
  addBox(envGroup, 28, 2.0, 0.22, toX(10000), 0.55, 10.8, wallFenceMat);
  addBox(envGroup, 0.22, 2.0, 21.8, toX(-4800), 0.55, 0, wallFenceMat);

  addBox(envGroup, 14, 1.52, 0.82, toX(21000), 0.30, -9.8, greenCoreMat);
  addBox(envGroup, 14, 1.52, 0.82, toX(21000), 0.30, 9.8, greenCoreMat);
}

// ===================== 6. ĐƯỜNG KÍCH THƯỚC TRỤC & NHÃN PHÒNG 3D =====================
function makeTextSprite(title, sub, accentHex = '#38bdf8', compact = false) {
  const cv = document.createElement('canvas');
  cv.width = compact ? 256 : 360;
  cv.height = compact ? 76 : 104;
  const g = cv.getContext('2d');

  g.fillStyle = 'rgba(11, 17, 27, 0.84)';
  g.beginPath();
  g.roundRect(4, 4, cv.width - 8, cv.height - 8, 18);
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = accentHex;
  g.stroke();

  g.fillStyle = '#f8fafc';
  g.font = compact ? '700 26px "JetBrains Mono", monospace' : '700 27px "Inter", sans-serif';
  g.textAlign = 'center';
  g.fillText(title, cv.width / 2, compact ? 47 : 44);

  if (sub) {
    g.fillStyle = accentHex;
    g.font = '600 22px "JetBrains Mono", monospace';
    g.fillText(sub, cv.width / 2, 79);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(compact ? 1.45 : 1.95, compact ? 0.43 : 0.56, 1);
  sp.renderOrder = 15;
  return sp;
}

function buildLabelsAndCadDimensions() {
  for (const r of ROOMS) {
    const [x0, x1, z0, z1] = r.bounds;
    const sp = makeTextSprite(r.name.replace(' (Master)', ''), `${r.area} m²`, r.color);
    sp.position.set(toX((x0 + x1) / 2), 1.55, toZ((z0 + z1) / 2));
    labelGroup.add(sp);
  }

  const lineMat = new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.78 });
  const yDim = 0.05;

  const addDimChainX = (segments, zOffsetMm) => {
    const z = toZ(zOffsetMm);
    let cur = 0;
    const pts = [];
    for (const seg of segments) {
      const xA = toX(cur), xB = toX(cur + seg);
      pts.push(new THREE.Vector3(xA, yDim, z), new THREE.Vector3(xB, yDim, z));
      pts.push(new THREE.Vector3(xA, yDim, z - 0.18), new THREE.Vector3(xA, yDim, z + 0.18));
      if (seg >= 1200) {
        const tag = makeTextSprite(`${seg}`, '', '#7dd3fc', true);
        tag.scale.set(1.05, 0.31, 1);
        tag.position.set((xA + xB) / 2, 0.22, z);
        dimGroup.add(tag);
      }
      cur += seg;
    }
    const xEnd = toX(cur);
    pts.push(new THREE.Vector3(xEnd, yDim, z - 0.18), new THREE.Vector3(xEnd, yDim, z + 0.18));
    dimGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  };

  addDimChainX([1350, 200, 1500, 150, 3550, 150, 3500, 150, 4000, 200, 1300, 200], -1350);

  {
    const zT = toZ(-2250);
    const p = [
      new THREE.Vector3(toX(0), yDim, zT), new THREE.Vector3(toX(16250), yDim, zT),
      new THREE.Vector3(toX(0), yDim, zT - 0.25), new THREE.Vector3(toX(0), yDim, zT + 0.25),
      new THREE.Vector3(toX(16250), yDim, zT - 0.25), new THREE.Vector3(toX(16250), yDim, zT + 0.25),
    ];
    dimGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p), lineMat));
    const totalX = makeTextSprite('16.250 mm', '', '#38bdf8', true);
    totalX.position.set(0, 0.28, zT);
    dimGroup.add(totalX);
  }

  {
    const xL = toX(-1450);
    const zSegs = [200, 3150, 150, 4000, 150, 3150, 200];
    let cur = 0;
    const pts = [];
    for (const seg of zSegs) {
      const zA = toZ(cur), zB = toZ(cur + seg);
      pts.push(new THREE.Vector3(xL, yDim, zA), new THREE.Vector3(xL, yDim, zB));
      pts.push(new THREE.Vector3(xL - 0.18, yDim, zA), new THREE.Vector3(xL + 0.18, yDim, zA));
      if (seg >= 1000) {
        const tag = makeTextSprite(`${seg}`, '', '#7dd3fc', true);
        tag.scale.set(1.05, 0.31, 1);
        tag.position.set(xL, 0.22, (zA + zB) / 2);
        dimGroup.add(tag);
      }
      cur += seg;
    }
    const zEnd = toZ(cur);
    pts.push(new THREE.Vector3(xL - 0.18, yDim, zEnd), new THREE.Vector3(xL + 0.18, yDim, zEnd));
    dimGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lineMat));

    const totalZ = makeTextSprite('11.000 mm', '', '#38bdf8', true);
    totalZ.position.set(toX(-2450), 0.28, 0);
    dimGroup.add(totalZ);
  }
}

buildSiteAndFloors();
buildWallsAndFacade();
buildJapaneseHipRoof();
buildAllFurniture();
buildLandscape();
buildLabelsAndCadDimensions();

// ===================== QUẢN LÝ TRẠNG THÁI, CAMERA & UI =====================
let activeCutMode = 'full';
let roofTargetY = 0;
let roofVisible = true;
let doorsOpen = false;
let labelsOn = false;
let dimsOn = false;
labelGroup.visible = false;
dimGroup.visible = false;
let selectedRoom = null;
let tourActive = false;
let tourIndex = 0;
let tourTimer = 0;

const camAnim = {
  active: false,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTgt: new THREE.Vector3(),
  toTgt: new THREE.Vector3(),
  t: 0,
  dur: 0.95,
};

function flyTo(pos, tgt, dur = 0.95) {
  camAnim.fromPos.copy(camera.position);
  camAnim.toPos.set(...pos);
  camAnim.fromTgt.copy(controls.target);
  camAnim.toTgt.set(...tgt);
  camAnim.t = 0;
  camAnim.dur = dur;
  camAnim.active = true;
}

const CAM_PRESETS = {
  facade: {
    label: 'Chính diện Mặt tiền Mái Nhật',
    pos: [33.5, 1.38, 0.0],
    tgt: [4.0, 2.02, 0.0],
    cut: 'full',
  },
  overview: {
    label: 'Phối cảnh Tổng thể',
    pos: [28.5, 13.5, 19.2],
    tgt: [0.6, 1.4, 0.0],
    cut: 'full',
  },
  dollhouse: {
    label: 'Bóc mái Toàn cảnh Nội thất 3D',
    pos: [17.2, 20.5, 16.0],
    tgt: [-0.2, 0.5, 0.2],
    cut: 'interior',
  },
  top: {
    label: 'Mặt bằng Kiến trúc 2D',
    pos: [0.0, 33.5, 0.02],
    tgt: [0.0, 0.0, 0.0],
    cut: 'halfwall',
  },
};

function syncOverlayButtons() {
  const lblBtn = document.getElementById('toggleLabelsBtn');
  const dimBtn = document.getElementById('toggleDimsBtn');
  labelGroup.visible = labelsOn;
  dimGroup.visible = dimsOn;
  if (lblBtn) {
    lblBtn.classList.toggle('active', labelsOn);
    lblBtn.textContent = `Nhãn: ${labelsOn ? 'Bật' : 'Tắt'}`;
  }
  if (dimBtn) {
    dimBtn.classList.toggle('active', dimsOn);
    dimBtn.textContent = `Kích thước: ${dimsOn ? 'Bật' : 'Tắt'}`;
  }
}

function setCutMode(mode, silent = false) {
  activeCutMode = mode;
  document.querySelectorAll('.cut-btn').forEach((b) => b.classList.toggle('active', b.dataset.cut === mode));
  const meta = document.getElementById('cutawayMeta');
  if (mode === 'full') {
    roofVisible = true;
    roofTargetY = 0;
    targetClipHeight = 10.0;
    labelsOn = false;
    dimsOn = false;
    meta.textContent = 'Đầy đủ mái';
  } else if (mode === 'interior') {
    roofVisible = false;
    roofTargetY = 7.5;
    targetClipHeight = 10.0;
    labelsOn = true;
    dimsOn = false;
    meta.textContent = 'Bóc hệ mái';
  } else if (mode === 'halfwall') {
    roofVisible = false;
    roofTargetY = 7.5;
    targetClipHeight = 1.18;
    labelsOn = true;
    dimsOn = true;
    meta.textContent = 'Tường cao 1.18m';
  }
  syncOverlayButtons();
  if (!silent) showToast(`Chế độ 3D: ${meta.textContent}`);
}

function applyPreset(key) {
  tourActive = false;
  updateTourBtn();
  const p = CAM_PRESETS[key];
  if (!p) return;
  document.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('active', b.dataset.cam === key));
  document.getElementById('activeZoneName').textContent = p.label;
  setCutMode(p.cut, true);
  flyTo(p.pos, p.tgt, 1.0);
}

function highlightRoomFloor(room) {
  if (highlightMesh) {
    floorGroup.remove(highlightMesh);
    highlightMesh.geometry.dispose();
    highlightMesh = null;
  }
  if (!room) return;
  const [x0, x1, z0, z1] = room.bounds;
  highlightMesh = new THREE.Mesh(
    new THREE.PlaneGeometry((x1 - x0) / 1000 - 0.08, (z1 - z0) / 1000 - 0.08),
    new THREE.MeshBasicMaterial({
      color: room.color,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  highlightMesh.rotation.x = -Math.PI / 2;
  highlightMesh.position.set(toX((x0 + x1) / 2), 0.045, toZ((z0 + z1) / 2));
  floorGroup.add(highlightMesh);
}

function selectRoom(room, fly = true) {
  selectedRoom = room;
  document.querySelectorAll('.room-item').forEach((el) => {
    el.classList.toggle('active', room && el.dataset.id === room.id);
  });
  highlightRoomFloor(room);

  const card = document.getElementById('card');
  if (!room) {
    card.classList.add('hidden');
    return;
  }

  document.getElementById('activeZoneName').textContent = `${room.name} · ${room.area} m²`;
  if (fly) {
    if (activeCutMode === 'full' && room.id !== 'he') {
      setCutMode('interior', true);
    }
    const [x0, x1, z0, z1] = room.bounds;
    const cx = toX((x0 + x1) / 2), cz = toZ((z0 + z1) / 2);
    const [ox, oy, oz] = room.camOffset;
    flyTo([cx + ox, oy, cz + oz], [cx, 0.85, cz], 0.9);
  }

  card.innerHTML = `
    <div class="card-head">
      <div>
        <span class="card-badge" style="background:${room.color}22;color:${room.color};border:1px solid ${room.color}55">${room.group}</span>
        <h3 class="card-title">${room.name}</h3>
        <div class="card-sub">${room.desc}</div>
      </div>
      <button class="icon-btn-sm" type="button" id="closeCardBtn" title="Đóng">✕</button>
    </div>

    <div class="spec-grid">
      <div class="spec-cell">
        <span>Diện tích thông thủy</span>
        <strong>${room.area} m²</strong>
      </div>
      <div class="spec-cell">
        <span>Kích thước lọt lòng</span>
        <strong>${room.dims}</strong>
      </div>
      <div class="spec-cell">
        <span>Cao độ nền</span>
        <strong>${room.elev}</strong>
      </div>
      <div class="spec-cell">
        <span>Cao độ trần</span>
        <strong>+3.650 mm</strong>
      </div>
    </div>

    <div class="card-section">
      <h4>Vật liệu hoàn thiện sàn</h4>
      <div class="furn-chip">${room.floorMat}</div>
    </div>

    <div class="card-section">
      <h4>Danh mục Nội thất & Thiết bị (${room.furniture.length})</h4>
      <div class="furn-chips">
        ${room.furniture.map((f) => `<span class="furn-chip">• ${f}</span>`).join('')}
      </div>
    </div>

    <div class="card-actions">
      <button class="btn-primary" type="button" id="eyeLevelBtn">👁️ Tầm mắt người</button>
      <button class="btn-secondary" type="button" id="halfWallRoomBtn">📐 Tường thấp</button>
    </div>
  `;
  card.classList.remove('hidden');

  document.getElementById('closeCardBtn').onclick = () => selectRoom(null, false);
  document.getElementById('eyeLevelBtn').onclick = () => {
    const [x0, x1, z0, z1] = room.bounds;
    const cx = toX((x0 + x1) / 2), cz = toZ((z0 + z1) / 2);
    setCutMode('interior', true);
    flyTo([cx - 1.1, 1.65, cz + 0.9], [cx + 0.7, 1.35, cz - 0.5], 0.85);
    showToast(`Góc nhìn tầm mắt (1.65m) trong ${room.name}`);
  };
  document.getElementById('halfWallRoomBtn').onclick = () => {
    setCutMode(activeCutMode === 'halfwall' ? 'interior' : 'halfwall');
  };
}

function setTimeOfDay(mode) {
  document.querySelectorAll('.time-btn').forEach((b) => b.classList.toggle('active', b.dataset.time === mode));
  scene.background = SKY_TEXTURES[mode];
  scene.environment = ENV_MAPS[mode];

  if (mode === 'day') {
    scene.environmentIntensity = 0.72;
    scene.fog.color.set('#c6ddf2');
    hemiLight.color.set('#eef6ff');
    hemiLight.groundColor.set('#6a7562');
    hemiLight.intensity = 0.92;
    sun.color.set('#fff6e5');
    sun.intensity = 2.45;
    sun.position.set(27, 31, 16);
    fillLight.intensity = 0.45;
    MAT.sheerCurtain.emissiveIntensity = 0.24;
    lightWashMeshes.forEach((m) => (m.opacity = 0.68));
  } else if (mode === 'sunset') {
    scene.environmentIntensity = 0.62;
    scene.fog.color.set('#df9f79');
    hemiLight.color.set('#ffd0a6');
    hemiLight.groundColor.set('#4c3932');
    hemiLight.intensity = 0.75;
    sun.color.set('#ff934a');
    sun.intensity = 2.15;
    sun.position.set(34, 10, 22);
    fillLight.intensity = 0.30;
    MAT.sheerCurtain.emissiveIntensity = 0.72;
    lightWashMeshes.forEach((m) => (m.opacity = 0.88));
  } else if (mode === 'night') {
    scene.environmentIntensity = 0.32;
    scene.fog.color.set('#0a1322');
    hemiLight.color.set('#365282');
    hemiLight.groundColor.set('#121822');
    hemiLight.intensity = 0.40;
    sun.color.set('#8fb3ff');
    sun.intensity = 0.32;
    sun.position.set(-20, 28, -15);
    fillLight.intensity = 0.14;
    MAT.sheerCurtain.emissiveIntensity = 1.35;
    lightWashMeshes.forEach((m) => (m.opacity = 1.0));
  }
  for (const nl of nightLights) {
    nl.light.intensity = nl[mode] ?? 0.5;
  }
}

function renderSidebar() {
  const totalNet = ROOMS.reduce((s, r) => s + r.area, 0).toFixed(1);
  document.getElementById('stats').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-val">178.8 <small>m²</small></div>
      <div class="kpi-lbl">Diện tích sàn XD</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">16.25<small>×11m</small></div>
      <div class="kpi-lbl">Kích thước phủ bì</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">05 <small>P.Ngủ</small></div>
      <div class="kpi-lbl">+ 1 Phòng thờ riêng</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-val">${totalNet} <small>m²</small></div>
      <div class="kpi-lbl">Tổng DT thông thủy</div>
    </div>
  `;

  document.getElementById('navCountRooms').textContent = String(ROOMS.length);

  const groups = [...new Set(ROOMS.map((r) => r.group))];
  const listEl = document.getElementById('roomList');
  listEl.innerHTML = groups.map((grp) => {
    const items = ROOMS.filter((r) => r.group === grp);
    return `
      <div class="group-label"><span>${grp}</span><span>${items.length}</span></div>
      ${items.map((r) => `
        <div class="room-item" data-id="${r.id}">
          <div class="room-left">
            <span class="room-Swatch" style="background:${r.color}"></span>
            <div class="room-title-wrap">
              <div class="room-name">${r.name}</div>
              <div class="room-sub">${r.dims}</div>
            </div>
          </div>
          <span class="room-area">${r.area}m²</span>
        </div>
      `).join('')}
    `;
  }).join('');

  listEl.querySelectorAll('.room-item').forEach((el) => {
    el.addEventListener('click', () => {
      const r = ROOMS.find((x) => x.id === el.dataset.id);
      if (r) {
        closeOverlay();
        selectRoom(r, true);
      }
    });
  });
}

function showToast(msg) {
  const wrap = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

function openOverlay(view) {
  const ov = document.getElementById('overlayView');
  const title = document.getElementById('overlayTitle');
  const body = document.getElementById('overlayBody');
  document.getElementById('overlayFilterWrap').innerHTML = '';

  if (view === 'rooms') {
    title.textContent = 'Danh mục 13 Không gian Chức năng & Nội thất';
    body.innerHTML = `
      <div class="rooms-grid">
        ${ROOMS.map((r) => `
          <div class="room-card-lg">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="card-badge" style="background:${r.color}22;color:${r.color};border:1px solid ${r.color}55;margin:0">${r.group}</span>
              <strong class="mono" style="font-size:15px">${r.area} m²</strong>
            </div>
            <div>
              <h3 style="margin:2px 0 4px;font-size:16px">${r.name}</h3>
              <div class="mono" style="font-size:11.5px;color:var(--accent-bright);margin-bottom:6px">Kích thước: ${r.dims} · Cốt nền: ${r.elev}</div>
              <p style="margin:0;font-size:12px;color:var(--text-secondary)">${r.desc}</p>
            </div>
            <div class="furn-chips">
              ${r.furniture.slice(0, 4).map((f) => `<span class="furn-chip">${f}</span>`).join('')}
            </div>
            <button class="btn-primary jump-room-btn" data-id="${r.id}" type="button" style="margin-top:auto">Bay tới ${r.name} →</button>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('.jump-room-btn').forEach((btn) => {
      btn.onclick = () => {
        const r = ROOMS.find((x) => x.id === btn.dataset.id);
        closeOverlay();
        if (r) selectRoom(r, true);
      };
    });
  } else if (view === 'blueprints') {
    title.textContent = 'Bản vẽ Thiết kế & Phối cảnh Tham chiếu';
    body.innerHTML = `
      <div class="blueprint-showcase">
        <div class="bp-card">
          <img src="assets/facade-render.jpg" alt="Phối cảnh mặt tiền nhà Mái Nhật">
          <div class="bp-info">
            <div>
              <h3>Phối cảnh Mặt tiền Mái Nhật</h3>
              <p>Hệ mái Nhật ngói sóng xanh than, khung cổng vòm trắng bất đối xứng & ô cửa tròn Ø2.32m</p>
            </div>
            <button class="btn-primary" type="button" id="matchFacadeBtn">Khớp góc 3D</button>
          </div>
        </div>
        <div class="bp-card">
          <img src="assets/floorplan-color.jpg" alt="Mặt bằng bố trí nội thất">
          <div class="bp-info">
            <div>
              <h3>Mặt bằng Bố trí Nội thất Tầng 1</h3>
              <p>Kích thước 16.250 × 11.000 mm · Phòng khách, Phòng thờ, Bếp + Ăn 8 ghế & 5 Phòng ngủ</p>
            </div>
            <button class="btn-primary" type="button" id="matchTopBtn">Khớp Mặt bằng 3D</button>
          </div>
        </div>
      </div>

      <div class="spec-table-wrap">
        <table class="spec-table">
          <thead>
            <tr><th colspan="4">Thông số Kiến trúc Tổng thể</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Loại hình</strong></td><td>${PROJECT_SPECS.type}</td><td><strong>Diện tích sàn XD</strong></td><td class="mono">${PROJECT_SPECS.builtArea}</td></tr>
            <tr><td><strong>Kích thước phủ bì</strong></td><td class="mono">${PROJECT_SPECS.footprint}</td><td><strong>Chiều cao trần</strong></td><td class="mono">${PROJECT_SPECS.ceilingHeight}</td></tr>
            <tr><td><strong>Kết cấu mái</strong></td><td>${PROJECT_SPECS.roofPitch}</td><td><strong>Bản vẽ kỹ thuật</strong></td><td class="mono">${PROJECT_SPECS.scale} · <a href="assets/floorplan-cad.pdf" target="_blank" style="color:var(--accent-bright)">Mở bản vẽ PDF ↗</a></td></tr>
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('matchFacadeBtn').onclick = () => {
      closeOverlay();
      applyPreset('facade');
      openPip('facade');
    };
    document.getElementById('matchTopBtn').onclick = () => {
      closeOverlay();
      applyPreset('top');
      openPip('floorplan');
    };
  } else if (view === 'specs') {
    title.textContent = 'Bảng Thống kê Kỹ thuật Kiến trúc & Diện tích';
    body.innerHTML = `
      <div class="spec-table-wrap" style="margin-top:0">
        <table class="spec-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Không gian chức năng</th>
              <th>Phân khu</th>
              <th>Kích thước thông thủy</th>
              <th>Diện tích</th>
              <th>Hoàn thiện sàn</th>
            </tr>
          </thead>
          <tbody>
            ${ROOMS.map((r, idx) => `
              <tr>
                <td class="mono">${String(idx + 1).padStart(2, '0')}</td>
                <td><strong>${r.name}</strong></td>
                <td>${r.group}</td>
                <td class="mono">${r.dims}</td>
                <td class="mono"><strong>${r.area} m²</strong></td>
                <td>${r.floorMat}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  ov.classList.remove('hidden');
}

function closeOverlay() {
  document.getElementById('overlayView').classList.add('hidden');
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === '3d'));
}

let currentPip = 'facade';
function openPip(kind) {
  currentPip = kind;
  const card = document.getElementById('pipCard');
  const img = document.getElementById('pipImg');
  const ttl = document.getElementById('pipTitle');
  if (kind === 'facade') {
    img.src = 'assets/facade-render.jpg';
    ttl.textContent = 'Đối chiếu Phối cảnh Mặt tiền';
  } else {
    img.src = 'assets/floorplan-color.jpg';
    ttl.textContent = 'Đối chiếu Mặt bằng Nội thất';
  }
  card.classList.remove('hidden');
}

function updateTourBtn() {
  const btn = document.getElementById('tourBtn');
  btn.textContent = tourActive ? '⏸ Dừng tham quan' : '▶ Tham quan';
  btn.classList.toggle('active', tourActive);
}

renderSidebar();

function updateCameraViewport() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  const collapsed = document.body.classList.contains('sidebar-collapsed');
  if (!collapsed && w > 860) {
    const panelW = w <= 1200 ? 256 : 296;
    camera.setViewOffset(w, h, -Math.round(panelW * 0.46), 0, w, h);
  } else {
    camera.clearViewOffset();
  }
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

document.getElementById('toggleSidebarBtn').onclick = () => {
  document.body.classList.toggle('sidebar-collapsed');
  updateCameraViewport();
};

document.getElementById('brandHome').onclick = () => {
  closeOverlay();
  selectRoom(null, false);
  applyPreset('overview');
};
document.getElementById('resetCamBtn').onclick = () => {
  selectRoom(null, false);
  applyPreset('overview');
};

document.querySelectorAll('.nav-tab').forEach((btn) => {
  btn.onclick = () => {
    const v = btn.dataset.view;
    document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b === btn));
    if (v === '3d') closeOverlay();
    else openOverlay(v);
  };
});
document.getElementById('closeOverlayBtn').onclick = closeOverlay;
document.getElementById('openBlueprintsBtn').onclick = () => {
  document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === 'blueprints'));
  openOverlay('blueprints');
};

document.querySelectorAll('.cut-btn').forEach((btn) => {
  btn.onclick = () => setCutMode(btn.dataset.cut);
});

document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.onclick = () => {
    selectRoom(null, false);
    applyPreset(btn.dataset.cam);
  };
});

document.querySelectorAll('.time-btn').forEach((btn) => {
  btn.onclick = () => setTimeOfDay(btn.dataset.time);
});

document.getElementById('toggleDoorsBtn').onclick = (e) => {
  doorsOpen = !doorsOpen;
  const btn = e.currentTarget;
  btn.classList.toggle('open', doorsOpen);
  btn.innerHTML = `<span>🚪 Cửa: ${doorsOpen ? 'Mở' : 'Đóng'}</span>`;
  showToast(doorsOpen ? 'Đã mở hệ cửa chính & cửa các phòng' : 'Đã đóng toàn bộ hệ cửa');
};

document.getElementById('toggleLabelsBtn').onclick = () => {
  labelsOn = !labelsOn;
  syncOverlayButtons();
};

document.getElementById('toggleDimsBtn').onclick = () => {
  dimsOn = !dimsOn;
  syncOverlayButtons();
};

document.getElementById('tourBtn').onclick = () => {
  tourActive = !tourActive;
  updateTourBtn();
  if (tourActive) {
    tourIndex = 0;
    tourTimer = 0;
    selectRoom(ROOMS[0], true);
    showToast('Bắt đầu bay tham quan tự động qua 13 không gian');
  }
};

document.querySelectorAll('[data-pip]').forEach((btn) => {
  btn.onclick = () => {
    openPip(btn.dataset.pip);
    if (btn.dataset.pip === 'facade') applyPreset('facade');
    else applyPreset('top');
  };
});
document.getElementById('pipSwitchBtn').onclick = () => {
  openPip(currentPip === 'facade' ? 'floorplan' : 'facade');
};
document.getElementById('pipCloseBtn').onclick = () => {
  document.getElementById('pipCard').classList.add('hidden');
};

document.getElementById('themeBtn').onclick = () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  document.getElementById('iconSun').classList.toggle('hidden', next === 'light');
  document.getElementById('iconMoon').classList.toggle('hidden', next === 'dark');
};

const searchInput = document.getElementById('globalSearch');
const searchDrop = document.getElementById('searchDropdown');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    searchDrop.classList.add('hidden');
    return;
  }
  const matches = ROOMS.filter((r) =>
    r.name.toLowerCase().includes(q) ||
    r.desc.toLowerCase().includes(q) ||
    r.furniture.some((f) => f.toLowerCase().includes(q))
  );
  if (!matches.length) {
    searchDrop.innerHTML = `<div class="search-item"><small>Không tìm thấy không gian phù hợp</small></div>`;
  } else {
    searchDrop.innerHTML = matches.map((r) => `
      <div class="search-item" data-id="${r.id}">
        <div>
          <strong>${r.name}</strong>
          <small>${r.furniture.slice(0, 2).join(' · ')}</small>
        </div>
        <span class="search-tag">${r.area} m²</span>
      </div>
    `).join('');
    searchDrop.querySelectorAll('.search-item[data-id]').forEach((el) => {
      el.onclick = () => {
        const r = ROOMS.find((x) => x.id === el.dataset.id);
        searchDrop.classList.add('hidden');
        searchInput.value = '';
        closeOverlay();
        if (r) selectRoom(r, true);
      };
    });
  }
  searchDrop.classList.remove('hidden');
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === 'Escape') {
    searchDrop.classList.add('hidden');
    closeOverlay();
  }
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const tipEl = document.getElementById('tip');
let pointerDownPos = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
  if (camAnim.active) camAnim.active = false;
  if (tourActive) {
    tourActive = false;
    updateTourBtn();
  }
});

canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(roomPickMeshes, false);
  if (hits.length > 0 && activeCutMode !== 'full') {
    const r = hits[0].object.userData.room;
    tipEl.innerHTML = `<strong>${r.name}</strong> · <span class="mono">${r.area} m²</span>`;
    tipEl.style.left = `${e.clientX + 14}px`;
    tipEl.style.top = `${e.clientY + 14}px`;
    tipEl.classList.add('show');
  } else {
    tipEl.classList.remove('show');
  }
});

canvas.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 5) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(roomPickMeshes, false);
  if (hits.length > 0) {
    selectRoom(hits[0].object.userData.room, true);
  }
});

window.addEventListener('resize', updateCameraViewport);
updateCameraViewport();
syncOverlayButtons();

// ===================== VÒNG LẶP RENDER =====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.08);

  if (camAnim.active) {
    camAnim.t += dt / camAnim.dur;
    const k = camAnim.t >= 1 ? 1 : 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, k);
    controls.target.lerpVectors(camAnim.fromTgt, camAnim.toTgt, k);
    if (camAnim.t >= 1) camAnim.active = false;
  }

  if (tourActive && !camAnim.active) {
    tourTimer += dt;
    if (tourTimer >= 3.2) {
      tourTimer = 0;
      tourIndex = (tourIndex + 1) % ROOMS.length;
      selectRoom(ROOMS[tourIndex], true);
    }
  }

  roofGroup.position.y += (roofTargetY - roofGroup.position.y) * Math.min(1, dt * 8);
  roofGroup.visible = roofGroup.position.y < 6.8 || roofVisible;

  wallClipPlane.constant += (targetClipHeight - wallClipPlane.constant) * Math.min(1, dt * 9);
  const isClipping = wallClipPlane.constant < WALL_H + 0.05;
  stencilGroup.visible = isClipping;
  sectionCapPlane.visible = isClipping;
  sectionCapPlane.position.y = wallClipPlane.constant - 0.002;

  for (const dp of doorPivots) {
    const tgtAngle = doorsOpen ? dp.openAngle : 0;
    dp.pivot.rotation.y += (tgtAngle - dp.pivot.rotation.y) * Math.min(1, dt * 7.5);
  }

  controls.update();
  renderer.render(scene, camera);
}

setTimeOfDay('day');
animate();
