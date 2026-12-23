// 暗区突围 · 全局游戏状态与物资目录
// 数据持久化到 localStorage，纯前端即可完整游玩

import { reactive } from 'vue'

const STORAGE_KEY = 'abq_game_state_v1'

// ===== 物资目录 =====
// category: 枪械 / 头盔 / 盔甲 / 药品 / 大金 / 配件 / 作战物品
// slot(配件): muzzle 枪口 / grip 握把 / stock 枪托 / mag 弹匣 / sight 瞄具 / handguard 护木
export const CATEGORIES = ['枪械', '头盔', '盔甲', '药品', '大金', '配件', '作战物品']
export const RARITIES = ['普通', '精良', '稀有', '史诗', '传说']
export const ATTACH_SLOTS = [
  { key: 'sight', label: '瞄具' },
  { key: 'muzzle', label: '枪口' },
  { key: 'grip', label: '握把' },
  { key: 'stock', label: '枪托' },
  { key: 'mag', label: '弹匣' },
  { key: 'handguard', label: '护木' }
]

export const CATALOG = [
  // ---- 枪械 ----
  { id: 'm4a1', name: 'M4A1 突击步枪', category: '枪械', rarity: '史诗', icon: '🔫', price: 152000,
    desc: '全能型突击步枪，稳定性与杀伤力均衡，暗区常青树。',
    stats: { damage: 28, fireRate: 9.5, mag: 30, accuracy: 82, stability: 78, range: 420 },
    slots: ['sight', 'muzzle', 'grip', 'stock', 'mag'] },
  { id: 'ak74n', name: 'AK-74N 突击步枪', category: '枪械', rarity: '史诗', icon: '🔫', price: 138000,
    desc: '5.45 口径经典步枪，威力强劲，后坐力略大。',
    stats: { damage: 34, fireRate: 8.5, mag: 30, accuracy: 74, stability: 62, range: 400 },
    slots: ['sight', 'muzzle', 'grip', 'stock', 'mag'] },
  { id: 'hk416', name: 'HK416 突击步枪', category: '枪械', rarity: '传说', icon: '🔫', price: 268000,
    desc: '顶级突击步枪，精度与射速兼备，特种部队制式。',
    stats: { damage: 33, fireRate: 10, mag: 30, accuracy: 90, stability: 86, range: 460 },
    slots: ['sight', 'muzzle', 'grip', 'stock', 'mag', 'handguard'] },
  { id: 'mp5', name: 'MP5 冲锋枪', category: '枪械', rarity: '精良', icon: '🔫', price: 68000,
    desc: '室内近战利器，射速极高，机动灵活。',
    stats: { damage: 20, fireRate: 13, mag: 30, accuracy: 72, stability: 84, range: 260 },
    slots: ['sight', 'muzzle', 'grip', 'mag'] },
  { id: 'svd', name: 'SVD 狙击步枪', category: '枪械', rarity: '传说', icon: '🎯', price: 320000,
    desc: '半自动精确射手步枪，远距离一击致命，稀世珍品。',
    stats: { damage: 68, fireRate: 3.2, mag: 10, accuracy: 96, stability: 70, range: 780 },
    slots: ['sight', 'muzzle', 'stock', 'mag'] },
  { id: 'mosin', name: '莫辛纳甘 步枪', category: '枪械', rarity: '稀有', icon: '🎯', price: 96000,
    desc: '老式栓动步枪，穿透力惊人，性价比极高的狙击入门。',
    stats: { damage: 78, fireRate: 1.5, mag: 5, accuracy: 92, stability: 65, range: 800 },
    slots: ['sight', 'muzzle'] },
  { id: 'vector', name: 'Vector .45 冲锋枪', category: '枪械', rarity: '史诗', icon: '🔫', price: 186000,
    desc: '超高射速近战之王，配合穿甲弹瞬间融化目标。',
    stats: { damage: 22, fireRate: 15, mag: 25, accuracy: 68, stability: 80, range: 240 },
    slots: ['sight', 'muzzle', 'grip', 'stock', 'mag'] },

  // ---- 头盔 ----
  { id: 'helmet_6b47', name: '6B47 战术头盔', category: '头盔', rarity: '精良', icon: '🪖', price: 24000,
    desc: '三级防护头盔，轻便可靠，抵挡流弹与破片。', stats: { armor: 22, durability: 45 } },
  { id: 'helmet_altyn', name: 'Altyn 全罩头盔', category: '头盔', rarity: '稀有', icon: '🪖', price: 45000,
    desc: '全包裹钛合金头盔，面罩可有效抵挡破片与流弹。', stats: { armor: 38, durability: 70 } },
  { id: 'helmet_fast', name: 'FAST MT 高切头盔', category: '头盔', rarity: '史诗', icon: '🪖', price: 78000,
    desc: '四级高切战术头盔，视野开阔，防护出色。', stats: { armor: 48, durability: 85 } },
  { id: 'helmet_k6', name: 'K6-3 重型面罩盔', category: '头盔', rarity: '传说', icon: '🪖', price: 142000,
    desc: '六级顶级防弹头盔，正面几乎无死角。', stats: { armor: 65, durability: 120 } },

  // ---- 盔甲 ----
  { id: 'armor_6b23', name: '6B23 防弹衣', category: '盔甲', rarity: '普通', icon: '🦺', price: 16000,
    desc: '三级防弹衣，入门级防护，价格亲民。', stats: { armor: 30, durability: 55 } },
  { id: 'armor_545', name: '5.45 战术护甲', category: '盔甲', rarity: '精良', icon: '🦺', price: 42000,
    desc: '四级复合护甲，兼顾防护与机动。', stats: { armor: 52, durability: 90 } },
  { id: 'armor_6b43', name: '6B43 重型防弹衣', category: '盔甲', rarity: '史诗', icon: '🦺', price: 128000,
    desc: '六级重型护甲，防护面积大，扛得住连续射击。', stats: { armor: 82, durability: 140 } },
  { id: 'armor_gold', name: '金丝护甲', category: '盔甲', rarity: '传说', icon: '🦺', price: 218000,
    desc: '土豪专属顶级护甲，防护拉满，暗区硬核玩家的底气。', stats: { armor: 100, durability: 180 } },

  // ---- 药品 ----
  { id: 'med_bandage', name: '军用绷带', category: '药品', rarity: '普通', icon: '🩹', price: 1800,
    desc: '快速止血，恢复少量生命值。', stats: { heal: 25 } },
  { id: 'med_kit', name: '军用急救包', category: '药品', rarity: '稀有', icon: '🩹', price: 12000,
    desc: '恢复大量生命值，战地急救必备物资。', stats: { heal: 65 } },
  { id: 'med_surgical', name: '战地手术包', category: '药品', rarity: '史诗', icon: '⚕️', price: 36000,
    desc: '重度创伤修复，瞬间恢复近乎全部生命值。', stats: { heal: 100 } },
  { id: 'med_painkiller', name: '肾上腺素注射剂', category: '药品', rarity: '稀有', icon: '💉', price: 24000,
    desc: '止痛并短暂提升移动与射击稳定性。', stats: { heal: 40, boost: true } },

  // ---- 大金（高价值收藏品，暗区硬通货）----
  { id: 'gold_bar', name: '大金 · 足金金条', category: '大金', rarity: '传说', icon: '🪙', price: 680000,
    desc: '高价值收藏品，暗区硬通货，极其稀有，带出即暴富。' },
  { id: 'gold_ingot', name: '大金 · 纯度金锭', category: '大金', rarity: '传说', icon: '🏆', price: 520000,
    desc: '从保险箱搜出的厚重金锭，重量惊人，价值不菲。' },
  { id: 'gold_watch', name: '大金 · 劳力金表', category: '大金', rarity: '史诗', icon: '⌚', price: 320000,
    desc: '限量版黄金腕表，黑市抢手货。' },
  { id: 'gold_chain', name: '大金 · 纯金项链', category: '大金', rarity: '史诗', icon: '📿', price: 260000,
    desc: '工艺精美的金饰，轻便易带出。' },

  // ---- 配件（改枪处使用）----
  { id: 'acc_sight_red', name: '红点瞄准镜', category: '配件', rarity: '精良', icon: '🔭', price: 12000, slot: 'sight',
    desc: '近距离快速瞄准，提升精准度。', mods: { accuracy: 8, stability: 3 } },
  { id: 'acc_sight_4x', name: '4 倍战术瞄具', category: '配件', rarity: '稀有', icon: '🔭', price: 28000, slot: 'sight',
    desc: '中远距离精确瞄准，提升射程与精准。', mods: { accuracy: 14, range: 120 } },
  { id: 'acc_muzzle_supp', name: '战术消音器', category: '配件', rarity: '史诗', icon: '🔧', price: 34000, slot: 'muzzle',
    desc: '降低开火噪音与枪口焰，提升稳定性，隐蔽作战利器。', mods: { stability: 10, accuracy: 5, damage: -1 } },
  { id: 'acc_muzzle_brake', name: '制退器', category: '配件', rarity: '精良', icon: '🔧', price: 15000, slot: 'muzzle',
    desc: '有效抑制后坐力，连发更稳。', mods: { stability: 12 } },
  { id: 'acc_grip_vertical', name: '垂直握把', category: '配件', rarity: '精良', icon: '🧩', price: 9000, slot: 'grip',
    desc: '改善垂直后坐力控制。', mods: { stability: 9 } },
  { id: 'acc_grip_angled', name: '斜角握把', category: '配件', rarity: '稀有', icon: '🧩', price: 16000, slot: 'grip',
    desc: '提升瞄准速度与精准度。', mods: { accuracy: 7, stability: 5 } },
  { id: 'acc_stock_tac', name: '战术伸缩枪托', category: '配件', rarity: '稀有', icon: '🪵', price: 19000, slot: 'stock',
    desc: '兼顾稳定与机动的战术枪托。', mods: { stability: 11, accuracy: 4 } },
  { id: 'acc_stock_heavy', name: '重型托腮枪托', category: '配件', rarity: '史诗', icon: '🪵', price: 32000, slot: 'stock',
    desc: '大幅提升射击稳定与精准。', mods: { stability: 16, accuracy: 8 } },
  { id: 'acc_mag_ext', name: '扩容弹匣', category: '配件', rarity: '稀有', icon: '🔋', price: 22000, slot: 'mag',
    desc: '弹容量 +15，持续火力更久。', mods: { mag: 15 } },
  { id: 'acc_mag_quick', name: '快拔弹匣', category: '配件', rarity: '精良', icon: '🔋', price: 11000, slot: 'mag',
    desc: '换弹更利落，提升射速手感。', mods: { fireRate: 0.6 } },
  { id: 'acc_handguard', name: '战术护木导轨', category: '配件', rarity: '史诗', icon: '🛡️', price: 26000, slot: 'handguard',
    desc: '拓展性护木，全面提升枪械操控。', mods: { stability: 8, accuracy: 6, range: 60 } },

  // ---- 作战物品 ----
  { id: 'ammo_bt', name: '7.62×39mm BT 穿甲弹', category: '作战物品', rarity: '史诗', icon: '🎯', price: 890,
    desc: '高穿透弹药，破甲能力强，专治重甲目标。', stats: { damage: 6 } },
  { id: 'nade_frag', name: '破片手雷', category: '作战物品', rarity: '稀有', icon: '💣', price: 16000,
    desc: '清理成群游荡者的高效投掷物。', stats: { damage: 90 } },
  { id: 'smoke', name: '烟雾弹', category: '作战物品', rarity: '精良', icon: '💨', price: 6500,
    desc: '制造烟幕掩护撤离或转移。' },
  { id: 'armor_plate', name: '防弹插板', category: '作战物品', rarity: '稀有', icon: '🛡️', price: 18000,
    desc: '为护甲补充耐久，延长战场生存时间。', stats: { armor: 25 } }
]

// ===== 武器皮肤（商场 / 皮肤页）=====
export const SKINS = [
  { id: 'skin_default', name: '原厂涂装', desc: '标准制式外观', price: 0, color: '#ff8a3d', accent: '#ffd08a', rarity: '普通' },
  { id: 'skin_ghost', name: '暗区幽灵', desc: '哑光黑 + 冷蓝描边，隐匿于暗影', price: 88000, color: '#4a5568', accent: '#63b3ed', rarity: '稀有' },
  { id: 'skin_lava', name: '熔岩赤焰', desc: '炽热熔岩纹路，火力全开', price: 168000, color: '#c53030', accent: '#ff8a3d', rarity: '史诗' },
  { id: 'skin_cyber', name: '赛博霓虹', desc: '紫青霓虹光效，未来战术风', price: 198000, color: '#6b46c1', accent: '#38b2ac', rarity: '史诗' },
  { id: 'skin_gold', name: '大金典藏', desc: '鎏金镀层，身份与实力的象征', price: 388000, color: '#d69e2e', accent: '#fef08a', rarity: '传说' }
]

// ===== 联络人（NPC 商人）=====
export const CONTACTS = [
  { id: 'elena', name: '艾薇塔', role: '物资商人', avatar: '👩‍💼', tag: '药品 / 基础补给',
    desc: '「战场上活下来，才配谈收益。带够药，别逞强。」',
    items: ['med_kit', 'med_bandage', 'med_surgical', 'med_painkiller'], discount: 0.92 },
  { id: 'joel', name: '乔尔·加里森', role: '军火商', avatar: '🧑‍✈️', tag: '枪械 / 弹药',
    desc: '「好枪不便宜，但它能带你把大金带回家。」',
    items: ['m4a1', 'ak74n', 'hk416', 'ammo_bt'], discount: 0.95 },
  { id: 'randall', name: '兰德尔', role: '防具专家', avatar: '🧔', tag: '头盔 / 盔甲',
    desc: '「护甲是拿科恩币换命，这笔账怎么算都划算。」',
    items: ['helmet_altyn', 'helmet_fast', 'armor_6b43', 'armor_gold'], discount: 0.93 },
  { id: 'skier', name: '斯基尔', role: '黑市掮客', avatar: '🕶️', tag: '大金 / 稀缺收藏品',
    desc: '「只做硬通货的生意。大金？我给你最高的价。」',
    items: ['gold_bar', 'gold_ingot', 'gold_watch', 'gold_chain'], discount: 1.0 }
]

// ===== 段位体系 =====
export const RANK_TIERS = [
  { name: '青铜', min: 0, color: '#b7791f', icon: '🥉' },
  { name: '白银', min: 600, color: '#cbd5e0', icon: '🥈' },
  { name: '黄金', min: 1400, color: '#f6ad55', icon: '🥇' },
  { name: '铂金', min: 2400, color: '#63b3ed', icon: '💠' },
  { name: '钻石', min: 3800, color: '#b794f4', icon: '💎' },
  { name: '王牌', min: 5600, color: '#fc8181', icon: '👑' },
  { name: '传奇', min: 8000, color: '#f6e05e', icon: '🔥' }
]

// ===== 游戏地图（每张都有专属地形布局、出生点、撤离点与视觉风格）=====
// 世界尺寸 1600 × 1000；obstacles: [x, y, w, h]
export const MAPS = [
  {
    id: 'farm', name: '农场', en: 'FARM', difficulty: '简单', icon: '🌾', time: '限时 12 分钟',
    desc: '开阔的农田与谷仓，游荡者较少，适合熟悉枪械与搜刮基础物资。',
    loot: ['金币', '药品', '配件'], goldRate: 0.12, enemyCount: 6, color: '#8f9b5a',
    layout: {
      spawn: { x: 130, y: 820 }, extract: { x: 1480, y: 130 },
      ground: '#1b1f18', grid: 'rgba(180,190,120,.045)', wall: '#2c2f24', wallEdge: '#4a4e3a',
      decor: 'field', lootCount: 14,
      obstacles: [
        [320, 200, 200, 130], [1050, 620, 220, 140],      // 谷仓
        [600, 120, 22, 260], [600, 620, 22, 260], [900, 300, 22, 380], // 围栏
        [420, 640, 90, 90], [1260, 200, 100, 80], [780, 480, 80, 80],  // 干草堆
        [240, 400, 130, 60], [1340, 760, 140, 60]          // 农机
      ]
    }
  },
  {
    id: 'valley', name: '山谷', en: 'VALLEY', difficulty: '普通', icon: '⛰️', time: '限时 15 分钟',
    desc: '山地与村落交错，多点交火，保险箱里常有大金出没。',
    loot: ['金币', '枪械', '大金'], goldRate: 0.28, enemyCount: 9, color: '#5f8a6b',
    layout: {
      spawn: { x: 130, y: 150 }, extract: { x: 1460, y: 840 },
      ground: '#141d1c', grid: 'rgba(120,180,170,.04)', wall: '#232f2c', wallEdge: '#3c544e',
      decor: 'stream', lootCount: 15,
      obstacles: [
        [300, 300, 140, 110], [760, 180, 160, 120], [1160, 440, 150, 120], [420, 720, 160, 110], // 村落房屋
        [560, 520, 90, 70], [980, 640, 110, 80], [1340, 200, 100, 90], [220, 600, 80, 80], [880, 420, 70, 70], // 山石
        [640, 360, 120, 20], [1080, 760, 140, 20] // 矮墙
      ]
    }
  },
  {
    id: 'armory', name: '前线要塞', en: 'ARMORY', difficulty: '困难', icon: '🏭', time: '限时 18 分钟',
    desc: '高危军事区域，重甲精锐把守，高回报伴随高风险。',
    loot: ['大金', '高级盔甲', '枪械'], goldRate: 0.45, enemyCount: 12, color: '#b7791f',
    layout: {
      spawn: { x: 130, y: 500 }, extract: { x: 1460, y: 500 },
      ground: '#161a1e', grid: 'rgba(160,175,190,.04)', wall: '#2b3138', wallEdge: '#4a545e',
      decor: 'stripe', lootCount: 16,
      obstacles: [
        [400, 200, 24, 260], [400, 540, 24, 260], [760, 200, 24, 260],
        [760, 540, 24, 260], [1120, 200, 24, 260], [1120, 540, 24, 260], // 走廊隔墙
        [520, 440, 140, 60], [880, 440, 140, 60], [1240, 440, 140, 60],  // 集装箱
        [240, 120, 90, 90], [240, 790, 90, 90], [1350, 120, 90, 90], [1350, 790, 90, 90] // 岗亭
      ]
    }
  },
  {
    id: 'tv', name: '电视台', en: 'TV STATION', difficulty: '极限', icon: '🏙️', time: '限时 20 分钟',
    desc: '暗区最危险的区域，BOSS 坐镇，一把大金足以改变战局。',
    loot: ['大金', '传说枪械', '金丝甲'], goldRate: 0.65, enemyCount: 15, color: '#c53030',
    layout: {
      spawn: { x: 1460, y: 840 }, extract: { x: 140, y: 150 },
      ground: '#181622', grid: 'rgba(160,140,210,.04)', wall: '#2a2638', wallEdge: '#4b4362',
      decor: 'floor', lootCount: 18,
      obstacles: [
        [300, 0, 20, 380], [300, 560, 20, 440], [620, 180, 20, 460],
        [620, 760, 20, 240], [960, 0, 20, 340], [960, 480, 20, 520], [1280, 180, 20, 460], // 房间竖墙
        [300, 380, 320, 20], [620, 640, 340, 20], [960, 340, 320, 20],
        [0, 500, 300, 20], [1280, 640, 320, 20], // 房间横墙
        [420, 200, 100, 50], [760, 420, 110, 50], [1080, 180, 100, 50], [1080, 760, 110, 50] // 办公桌
      ]
    }
  }
]

// ===== 初始状态 =====
function defaultState() {
  return {
    coins: 500000, // 科恩币
    inventory: {
      m4a1: 1,
      helmet_6b47: 1,
      armor_6b23: 1,
      med_kit: 3,
      med_bandage: 4,
      ammo_bt: 2
    },
    loadout: {
      weapon: 'm4a1',
      helmet: 'helmet_6b47',
      armor: 'armor_6b23',
      skin: 'skin_default'
    },
    // 改枪装配：{ weaponId: { sight: accId, muzzle: accId, ... } }
    builds: {
      m4a1: { sight: 'acc_sight_red', muzzle: 'acc_muzzle_supp' }
    },
    skinsOwned: ['skin_default'],
    friends: [
      { id: 'f1', name: 'Tiga', level: 28, online: true, rank: '钻石' },
      { id: 'f2', name: 'Ultraman', level: 35, online: true, rank: '王牌' },
      { id: 'f3', name: '暗区老六', level: 19, online: false, rank: '黄金' },
      { id: 'f4', name: '带金哥', level: 41, online: true, rank: '传奇' }
    ],
    rank: { points: 1200, raids: 0, extracts: 0, kills: 0, deaths: 0, goldFound: 0, totalEarned: 0 },
    orders: [], // 交易/购买记录
    claimedTasks: [], // 已领取的联络人任务
    selectedMap: 'farm'
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return { ...defaultState(), ...parsed,
      loadout: { ...defaultState().loadout, ...(parsed.loadout || {}) },
      rank: { ...defaultState().rank, ...(parsed.rank || {}) } }
  } catch {
    return defaultState()
  }
}

export const state = reactive(load())

export function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* ignore */ }
}

// ===== 查询辅助 =====
export function getItem(id) { return CATALOG.find(i => i.id === id) }
export function getSkin(id) { return SKINS.find(s => s.id === id) || SKINS[0] }
export function count(id) { return state.inventory[id] || 0 }
export function formatCoins(v) { return Number(v || 0).toLocaleString('zh-CN') }
export function rarityKey(rarity) {
  return { 普通: 'common', 精良: 'rare', 稀有: 'epic', 史诗: 'legendary', 传说: 'mythic' }[rarity] || 'common'
}
export function currentRank() {
  let tier = RANK_TIERS[0]
  for (const t of RANK_TIERS) if (state.rank.points >= t.min) tier = t
  return tier
}
export function rankProgress() {
  const cur = currentRank()
  const idx = RANK_TIERS.indexOf(cur)
  const next = RANK_TIERS[idx + 1]
  if (!next) return { percent: 100, next: null, remain: 0 }
  const span = next.min - cur.min
  const percent = Math.min(100, Math.max(0, ((state.rank.points - cur.min) / span) * 100))
  return { percent, next, remain: next.min - state.rank.points }
}

// 计算改枪后的武器实战属性
export function weaponStats(weaponId = state.loadout.weapon) {
  const w = getItem(weaponId)
  if (!w || w.category !== '枪械') return null
  const s = { ...w.stats }
  const build = state.builds[weaponId] || {}
  for (const accId of Object.values(build)) {
    const acc = getItem(accId)
    if (acc && acc.mods) {
      for (const [k, v] of Object.entries(acc.mods)) s[k] = (s[k] || 0) + v
    }
  }
  // 穿甲弹加成
  if (count('ammo_bt') > 0) s.damage += (getItem('ammo_bt').stats?.damage || 0)
  s.mag = Math.max(1, Math.round(s.mag))
  s.damage = Math.max(1, Math.round(s.damage))
  s.accuracy = Math.min(100, Math.round(s.accuracy))
  s.stability = Math.min(100, Math.round(s.stability))
  return s
}

export function loadoutReady() {
  const w = getItem(state.loadout.weapon)
  return !!(w && w.category === '枪械' && count(state.loadout.weapon) > 0)
}

// ===== 状态变更操作 =====
function logOrder(type, itemId, name, qty, amount, gain = false) {
  state.orders.unshift({
    id: Date.now() + '-' + Math.floor(Math.random() * 1000),
    type, itemId, name, qty, amount, gain,
    time: new Date().toISOString()
  })
  if (state.orders.length > 60) state.orders.length = 60
}

export function addItem(id, qty = 1) {
  state.inventory[id] = (state.inventory[id] || 0) + qty
  save()
}

export function removeItem(id, qty = 1) {
  const have = state.inventory[id] || 0
  if (have < qty) return false
  if (have === qty) delete state.inventory[id]
  else state.inventory[id] = have - qty
  // 若装备的物品没有了，自动卸下
  for (const k of ['weapon', 'helmet', 'armor']) {
    if (state.loadout[k] === id && !state.inventory[id]) state.loadout[k] = null
  }
  save()
  return true
}

// 购买（单价、数量），支持折扣
export function buyItem(id, qty = 1, discount = 1) {
  const item = getItem(id)
  if (!item) return { ok: false, msg: '物品不存在' }
  const unit = Math.round(item.price * discount)
  const total = unit * qty
  if (state.coins < total) return { ok: false, msg: '科恩币不足' }
  state.coins -= total
  addItem(id, qty)
  logOrder('buy', id, item.name, qty, total)
  return { ok: true, msg: `购买成功：${item.name} ×${qty}（-${formatCoins(total)} 科恩币）`, total }
}

// 出售（回收价 70%，大金 85%）
export function sellItem(id, qty = 1, rate = null) {
  const item = getItem(id)
  if (!item) return { ok: false, msg: '物品不存在' }
  if (count(id) < qty) return { ok: false, msg: '库存不足' }
  const r = rate ?? (item.category === '大金' ? 0.85 : 0.7)
  const total = Math.round(item.price * r) * qty
  removeItem(id, qty)
  state.coins += total
  state.rank.totalEarned += total
  logOrder('sell', id, item.name, qty, total)
  return { ok: true, msg: `出售成功：${item.name} ×${qty}（+${formatCoins(total)} 科恩币）`, total }
}

export function equip(slot, id) {
  if (id && count(id) < 1) return { ok: false, msg: '仓库中没有该物品' }
  state.loadout[slot] = id
  save()
  return { ok: true }
}

// 装配配件：扣除配件费用并保存方案（配件本身作为"改装服务"消耗科恩币，不占仓库）
export function installAttachment(weaponId, slot, accId) {
  const w = getItem(weaponId)
  const acc = getItem(accId)
  if (!w || w.category !== '枪械') return { ok: false, msg: '请先选择枪械' }
  if (!acc || acc.slot !== slot) return { ok: false, msg: '配件不匹配' }
  if (!state.builds[weaponId]) state.builds[weaponId] = {}
  // 卸下不收费
  if (!accId) { delete state.builds[weaponId][slot]; save(); return { ok: true, msg: '已卸下配件' } }
  const prev = state.builds[weaponId][slot]
  if (prev === accId) return { ok: true, msg: '已装配该配件' }
  const cost = acc.price
  if (state.coins < cost) return { ok: false, msg: '科恩币不足，无法装配' }
  state.coins -= cost
  state.builds[weaponId][slot] = accId
  logOrder('mod', accId, `${w.name} · ${acc.name}`, 1, cost)
  save()
  return { ok: true, msg: `已装配 ${acc.name}（-${formatCoins(cost)} 科恩币）` }
}

// 购买皮肤
export function buySkin(skinId) {
  const skin = getSkin(skinId)
  if (state.skinsOwned.includes(skinId)) return { ok: false, msg: '已拥有该皮肤' }
  if (state.coins < skin.price) return { ok: false, msg: '科恩币不足' }
  state.coins -= skin.price
  state.skinsOwned.push(skinId)
  logOrder('skin', skinId, `皮肤 · ${skin.name}`, 1, skin.price)
  save()
  return { ok: true, msg: `解锁皮肤：${skin.name}` }
}

export function equipSkin(skinId) {
  if (!state.skinsOwned.includes(skinId)) return { ok: false, msg: '尚未拥有该皮肤' }
  state.loadout.skin = skinId
  save()
  return { ok: true }
}

// 购买礼包（一次获得多件物品）
export function buyBundle({ name, price, items }) {
  if (state.coins < price) return { ok: false, msg: '科恩币不足' }
  state.coins -= price
  for (const [id, qty] of Object.entries(items)) addItem(id, qty)
  logOrder('bundle', 'bundle', name, 1, price)
  save()
  return { ok: true, msg: `已开启「${name}」，物资已入库` }
}

export function addFriend(name, level = 1) {
  const n = String(name || '').trim()
  if (!n) return { ok: false, msg: '请输入玩家昵称' }
  if (state.friends.some(f => f.name.toLowerCase() === n.toLowerCase())) return { ok: false, msg: '该玩家已在好友列表' }
  state.friends.unshift({ id: 'f' + Date.now(), name: n, level, online: Math.random() > 0.4, rank: '黄金' })
  save()
  return { ok: true, msg: `已添加好友：${n}` }
}

export function removeFriend(id) {
  state.friends = state.friends.filter(f => f.id !== id)
  save()
}

// 一局行动结算
export function settleRaid({ success, kills, lootCoins, gold, usedMeds, lost = [] }) {
  const r = state.rank
  r.raids++
  r.kills += kills
  r.goldFound += gold
  if (success) {
    r.extracts++
    r.points += 120 + kills * 45 + gold * 200
    state.coins += lootCoins
    r.totalEarned += lootCoins
    for (const id of lost) removeItem(id, 1)
  } else {
    r.deaths++
    r.points = Math.max(0, r.points - 80)
    for (const id of lost) removeItem(id, 1)
  }
  save()
}

// 任务奖励（联络人）
export function claimTask(taskId, rewardCoins, name) {
  if (state.claimedTasks.includes(taskId)) return { ok: false, msg: '该任务奖励已领取' }
  state.claimedTasks.push(taskId)
  state.coins += rewardCoins
  state.rank.totalEarned += rewardCoins
  logOrder('task', taskId, name, 1, rewardCoins, true)
  save()
  return { ok: true, msg: `任务完成：+${formatCoins(rewardCoins)} 科恩币` }
}

export function resetGame() {
  Object.assign(state, defaultState())
  save()
}
