<template>
  <div class="raid" tabindex="0" @keydown="onKey" @keyup="onKeyUp">
    <!-- 顶部 HUD -->
    <div class="hud-top">
      <div class="hud-left">
        <span class="hud-map">{{ map.icon }} {{ map.name }}</span>
        <span class="hud-timer" :class="{ urgent: hud.timeLeft < 60 }">⏱ {{ fmtTime(hud.timeLeft) }}</span>
        <span class="hud-kills">💀 {{ hud.kills }}</span>
        <span class="hud-loot">🪙 {{ formatCoins(hud.lootCoins) }}</span>
        <span v-if="hud.gold" class="hud-gold">🏆 大金 ×{{ hud.gold }}</span>
      </div>
      <div class="hud-right">
        <span class="hud-extract" :class="{ open: hud.extractOpen }">
          {{ hud.extractOpen ? '✅ 撤离点已开启 · 前往绿色区域' : `🔒 撤离点：击杀 ${extractNeed} 名敌人后开启` }}
        </span>
        <button type="button" class="btn-ghost" @click="confirmQuit">退出行动</button>
      </div>
    </div>

    <!-- 游戏画布 -->
    <div class="stage" ref="stageRef">
      <canvas ref="canvasRef" :width="VW" :height="VH"
              @mousemove="onMouseMove" @mousedown="onMouseDown"
              @mouseup="onMouseUp" @mouseleave="onMouseUp" @contextmenu.prevent></canvas>

      <!-- 战前简报 -->
      <div v-if="phase === 'brief'" class="overlay">
        <div class="brief-card">
          <span class="eyebrow">TACTICAL RAID / 行动简报</span>
          <h2>{{ map.icon }} {{ map.name }} <small>{{ map.difficulty }}</small></h2>
          <p class="muted">{{ map.desc }}</p>
          <div class="brief-loadout">
            <div><span>主武器</span><b>{{ weaponName }}</b></div>
            <div><span>头盔</span><b>{{ armorName(state.loadout.helmet) }}</b></div>
            <div><span>盔甲</span><b>{{ armorName(state.loadout.armor) }}</b></div>
            <div><span>药品</span><b>{{ hud.medQty }} 份</b></div>
            <div><span>皮肤</span><b>{{ skin.name }}</b></div>
            <div><span>火力</span><b>伤害 {{ ws?.damage }} · 弹容 {{ ws?.mag }}</b></div>
          </div>
          <div class="brief-keys">
            <span><kbd>WASD</kbd> 移动</span><span><kbd>鼠标</kbd> 瞄准</span>
            <span><kbd>左键</kbd> 射击</span><span><kbd>R</kbd> 换弹</span>
            <span><kbd>H</kbd> 用药</span><span><kbd>E</kbd> 拾取 / 撤离</span>
          </div>
          <button type="button" class="raid-btn" @click="startGame">⚔ 开始行动</button>
        </div>
      </div>

      <!-- 结算 -->
      <div v-else-if="phase === 'end'" class="overlay">
        <div class="brief-card end-card" :class="result?.success ? 'win' : 'lose'">
          <span class="eyebrow">{{ result?.success ? 'EXTRACTION SUCCESS' : 'MISSION FAILED' }}</span>
          <h2>{{ result?.success ? '✅ 撤离成功' : '💀 行动阵亡' }}</h2>
          <p class="muted">{{ result?.success ? '成功带出战利品，物资已入库。' : '你倒在了暗区，带入的装备已损失。' }}</p>
          <div class="end-stats">
            <div><b>{{ hud.kills }}</b><span>击杀</span></div>
            <div><b>🪙 {{ formatCoins(result?.coins || 0) }}</b><span>带出科恩币</span></div>
            <div><b>{{ hud.gold }}</b><span>大金</span></div>
            <div><b>{{ result?.pointDelta >= 0 ? '+' : '' }}{{ result?.pointDelta }}</b><span>段位积分</span></div>
          </div>
          <div v-if="result?.lootNames?.length" class="loot-summary">
            带出物资：{{ result.lootNames.join('、') }}
          </div>
          <div v-if="result?.lostNames?.length" class="loot-summary lost">
            损失装备：{{ result.lostNames.join('、') }}
          </div>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:20px">
            <button type="button" class="raid-btn" @click="restart">⚔ 再来一局</button>
            <button type="button" class="btn-ghost" style="padding:11px 24px" @click="$emit('exit')">返回大厅</button>
          </div>
        </div>
      </div>

      <!-- 提示条 -->
      <div v-if="hint" class="hint">{{ hint }}</div>
    </div>

    <!-- 底部 HUD -->
    <div class="hud-bottom">
      <div class="vitals">
        <div class="vital">
          <span>生命 <b>{{ Math.ceil(hud.hp) }}/{{ hud.maxHp }}</b></span>
          <div class="vbar"><div class="vfill hp" :style="{ width: hpPct + '%' }"></div></div>
        </div>
        <div class="vital">
          <span>护甲 <b>{{ Math.ceil(hud.armor) }}/{{ hud.maxArmor }}</b></span>
          <div class="vbar"><div class="vfill ar" :style="{ width: armorPct + '%' }"></div></div>
        </div>
      </div>
      <div class="weapon-hud">
        <div class="w-name" :style="{ color: skin.accent }">{{ weaponName }}</div>
        <div class="ammo"><b>{{ hud.ammo }}</b> <span>/ {{ hud.reserve }}</span>
          <em v-if="reloading">换弹中…</em></div>
      </div>
      <div class="med-hud">
        <button type="button" class="med-btn" :disabled="hud.medQty < 1 || hud.hp >= hud.maxHp" @click="useMed">
          🩹 使用药品 (H) <b>×{{ hud.medQty }}</b>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import {
  state, getItem, getSkin, MAPS, weaponStats, formatCoins,
  removeItem, addItem, settleRaid, save
} from '../store/game'

const emit = defineEmits(['exit'])

const VW = 1000, VH = 600
const WORLD_W = 1600, WORLD_H = 1000
const canvasRef = ref(null)
const stageRef = ref(null)
const phase = ref('brief') // brief | playing | end
const result = ref(null)
const hint = ref('')
const reloading = ref(false)

const map = computed(() => MAPS.find(m => m.id === state.selectedMap) || MAPS[0])
const skin = computed(() => getSkin(state.loadout.skin))
const ws = computed(() => weaponStats())
const weaponName = computed(() => getItem(state.loadout.weapon)?.name || '未装备')
const armorName = id => id ? (getItem(id)?.name || '无') : '无'
const extractNeed = computed(() => Math.max(2, Math.ceil(map.value.enemyCount * 0.5)))
const hpPct = computed(() => Math.max(0, (hud.hp / hud.maxHp) * 100))
const armorPct = computed(() => hud.maxArmor ? Math.max(0, (hud.armor / hud.maxArmor) * 100) : 0)
const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const hud = reactive({
  hp: 100, maxHp: 100, armor: 0, maxArmor: 0,
  ammo: 0, reserve: 0, medQty: 0, kills: 0,
  timeLeft: 720, lootCoins: 0, gold: 0, extractOpen: false
})

// ===== 纯 JS 运行时状态（不进 Vue 响应式，保证帧率）=====
let ctx = null, raf = null, lastTs = 0, hintTimer = null
const keys = new Set()
const mouse = { x: VW / 2, y: VH / 2, down: false }
let cam = { x: 0, y: 0 }
let player = null
let enemies = [], bullets = [], loots = [], obstacles = [], extracts = []
let kills = 0, lootCoins = 0, goldCount = 0, timeLeft = 720, extractOpen = false
let fireCd = 0, reloadTimer = 0, rafActive = false
let gainedItems = [] // 本局拾取并成功带出的物资 id
let usedMeds = []    // 本局消耗的药品 id

function rand(a, b) { return a + Math.random() * (b - a) }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)) }
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by) }
function showHint(msg, ms = 1800) {
  hint.value = msg
  clearTimeout(hintTimer)
  hintTimer = setTimeout(() => { hint.value = '' }, ms)
}

function medsInBag() {
  return ['med_surgical', 'med_kit', 'med_painkiller', 'med_bandage']
    .reduce((s, id) => s + (state.inventory[id] || 0), 0)
}
function syncMedHud() { hud.medQty = medsInBag() }

function initWorld() {
  const layout = map.value.layout
  const wsNow = ws.value || { damage: 25, fireRate: 8, mag: 30, accuracy: 75, stability: 70, range: 420 }
  const hel = getItem(state.loadout.helmet)
  const arm = getItem(state.loadout.armor)
  const maxArmor = (hel?.stats?.armor || 0) + (arm?.stats?.armor || 0)
  const mag = wsNow.mag
  player = {
    x: layout.spawn.x, y: layout.spawn.y, r: 14, angle: 0,
    hp: 100, maxHp: 100, armor: maxArmor, maxArmor,
    ammo: mag, mag, reserve: mag * 8, speed: 2.9,
    damage: wsNow.damage, fireRate: wsNow.fireRate, accuracy: wsNow.accuracy,
    stability: wsNow.stability, range: wsNow.range
  }
  kills = 0; lootCoins = 0; goldCount = 0; timeLeft = 720; extractOpen = false
  fireCd = 0; reloadTimer = 0; reloading.value = false
  gainedItems = []; usedMeds = []
  bullets = []; enemies = []; loots = []; obstacles = []; extracts = []

  // 当前地图专属障碍物（掩体 / 建筑 / 墙体）
  for (const [x, y, w, h] of layout.obstacles) obstacles.push({ x, y, w, h })

  const freeSpot = (r, minDistFromSpawn, minDistFromExtract = 0) => {
    for (let t = 0; t < 60; t++) {
      const x = rand(r + 20, WORLD_W - r - 20), y = rand(r + 20, WORLD_H - r - 20)
      if (dist(x, y, player.x, player.y) < minDistFromSpawn) continue
      if (minDistFromExtract && dist(x, y, layout.extract.x, layout.extract.y) < minDistFromExtract) continue
      if (obstacles.some(o => rectHitCircle(x, y, r + 8, o))) continue
      return { x, y }
    }
    return { x: rand(200, WORLD_W - 200), y: rand(200, WORLD_H - 200) }
  }

  // 敌人（避开玩家出生点与墙体）
  const n = map.value.enemyCount
  for (let i = 0; i < n; i++) {
    const p = freeSpot(13, 380)
    enemies.push({
      x: p.x, y: p.y, r: 13, hp: 55 + i * 3, maxHp: 55 + i * 3,
      speed: rand(1.0, 1.55), cd: rand(0.5, 1.6), dmg: rand(6, 12),
      range: rand(240, 340), angle: rand(0, Math.PI * 2), wander: rand(0, 6.28)
    })
  }

  // 物资箱（数量与分布随地图变化，避开墙体）
  for (let i = 0; i < layout.lootCount; i++) {
    const p = freeSpot(11, 110)
    const isGold = Math.random() < map.value.goldRate
    loots.push({
      x: p.x, y: p.y, r: 11, opened: false,
      coins: isGold ? Math.round(rand(8000, 22000)) : Math.round(rand(1200, 6000)),
      goldItem: isGold ? ['gold_bar', 'gold_ingot', 'gold_watch', 'gold_chain'][Math.floor(rand(0, 4))] : null,
      extra: !isGold && Math.random() < 0.55
        ? ['med_kit', 'med_bandage', 'ammo_bt', 'nade_frag'][Math.floor(rand(0, 4))] : null
    })
  }

  // 撤离点（每张地图位置不同）
  extracts.push({ x: layout.extract.x, y: layout.extract.y, r: 54 })
  cam.x = clamp(player.x - VW / 2, 0, WORLD_W - VW)
  cam.y = clamp(player.y - VH / 2, 0, WORLD_H - VH)
  syncMedHud()
  syncHud()
}

function syncHud() {
  if (!player) return
  hud.hp = player.hp; hud.maxHp = player.maxHp
  hud.armor = player.armor; hud.maxArmor = player.maxArmor
  hud.ammo = player.ammo; hud.reserve = player.reserve
  hud.kills = kills; hud.timeLeft = timeLeft
  hud.lootCoins = lootCoins; hud.gold = goldCount
  hud.extractOpen = extractOpen
}

function rectHitCircle(cx, cy, r, o) {
  const nx = clamp(cx, o.x, o.x + o.w), ny = clamp(cy, o.y, o.y + o.h)
  return dist(cx, cy, nx, ny) < r
}
function moveWithCollision(ent, dx, dy) {
  const nx = clamp(ent.x + dx, ent.r + 10, WORLD_W - ent.r - 10)
  if (!obstacles.some(o => rectHitCircle(nx, ent.y, ent.r, o))) ent.x = nx
  const ny = clamp(ent.y + dy, ent.r + 10, WORLD_H - ent.r - 10)
  if (!obstacles.some(o => rectHitCircle(ent.x, ny, ent.r, o))) ent.y = ny
}

function startGame() {
  initWorld()
  phase.value = 'playing'
  showHint('行动开始！拾取物资箱，击杀敌人，前往撤离点', 2800)
  rafActive = true
  lastTs = performance.now()
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(loop)
}

function restart() { result.value = null; phase.value = 'brief' }

function onKey(e) {
  const k = e.key.toLowerCase()
  keys.add(k)
  if (phase.value !== 'playing') return
  if (k === 'r') reload()
  if (k === 'h') useMed()
  if (k === 'e') interact()
}
function onKeyUp(e) { keys.delete(e.key.toLowerCase()) }
function onMouseMove(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  mouse.x = (e.clientX - rect.left) * (VW / rect.width)
  mouse.y = (e.clientY - rect.top) * (VH / rect.height)
}
function onMouseDown(e) { if (e.button === 0) mouse.down = true }
function onMouseUp() { mouse.down = false }

function shoot() {
  if (player.ammo <= 0) { reload(); return }
  player.ammo--
  const spread = (100 - player.accuracy) / 100 * 0.18 + (100 - player.stability) / 100 * 0.06
  const a = player.angle + rand(-spread, spread)
  const speed = 13
  bullets.push({
    x: player.x + Math.cos(player.angle) * 18,
    y: player.y + Math.sin(player.angle) * 18,
    vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
    dmg: player.damage * rand(0.88, 1.12), from: 'player', life: player.range / speed
  })
  if (player.ammo === 0) reload()
}
function reload() {
  if (reloading.value || player.ammo >= player.mag || player.reserve <= 0) return
  reloading.value = true
  reloadTimer = 1.15
  showHint('换弹中…', 900)
}
function useMed() {
  if (phase.value !== 'playing' || player.hp >= player.maxHp || medsInBag() < 1) return
  const order = ['med_surgical', 'med_kit', 'med_painkiller', 'med_bandage']
  const id = order.find(m => (state.inventory[m] || 0) > 0)
  if (!id) return
  const item = getItem(id)
  removeItem(id, 1)
  usedMeds.push(id)
  player.hp = Math.min(player.maxHp, player.hp + (item.stats?.heal || 25))
  syncMedHud()
  showHint(`使用 ${item.name} · 恢复 ${item.stats?.heal} 生命`)
}
function interact() {
  if (phase.value !== 'playing') return
  // 拾取附近物资箱
  for (const l of loots) {
    if (!l.opened && dist(player.x, player.y, l.x, l.y) < 46) {
      l.opened = true
      lootCoins += l.coins
      if (l.goldItem) {
        goldCount++
        gainedItems.push(l.goldItem)
        showHint(`🪙 搜出大金：${getItem(l.goldItem).name}！+${formatCoins(l.coins)} 科恩币`, 2600)
      } else {
        if (l.extra) gainedItems.push(l.extra)
        showHint(`拾取 +${formatCoins(l.coins)} 科恩币${l.extra ? ' · ' + getItem(l.extra).name : ''}`, 1800)
      }
      syncHud()
      return
    }
  }
  // 撤离
  if (extractOpen && extracts.some(e => dist(player.x, player.y, e.x, e.y) < e.r)) {
    finish(true)
  }
}

function damagePlayer(dmg) {
  if (player.armor > 0) {
    const absorb = Math.min(player.armor, dmg * 0.75)
    player.armor -= absorb
    dmg -= absorb
  }
  player.hp -= dmg
  if (player.hp <= 0) { player.hp = 0; finish(false) }
}

function finish(success) {
  if (phase.value === 'end') return
  phase.value = 'end'
  rafActive = false
  cancelAnimationFrame(raf)
  const before = state.rank.points
  const lost = []
  const lostNames = []
  if (!success) {
    for (const k of ['weapon', 'helmet', 'armor']) {
      const id = state.loadout[k]
      if (id && (state.inventory[id] || 0) > 0) {
        lost.push(id); lostNames.push(getItem(id)?.name || id)
      }
    }
  }
  const lootNames = []
  if (success) {
    for (const id of gainedItems) {
      addItem(id, 1)
      lootNames.push(getItem(id)?.name || id)
    }
  }
  settleRaid({
    success, kills, lootCoins: success ? lootCoins : 0,
    gold: success ? goldCount : 0, usedMeds, lost
  })
  const pointDelta = state.rank.points - before
  result.value = {
    success, coins: success ? lootCoins : 0, pointDelta,
    lootNames: [...new Set(lootNames)], lostNames
  }
  syncHud()
}

function confirmQuit() {
  if (phase.value === 'playing') {
    const ok = window.confirm('退出将视为放弃本次行动，带入装备不会损失，但也不会获得收益。确定退出？')
    if (!ok) return
    cancelAnimationFrame(raf)
    rafActive = false
  }
  emit('exit')
}

// ===== 主循环 =====
function loop(ts) {
  if (!rafActive) return
  const dt = Math.min(0.05, (ts - lastTs) / 1000)
  lastTs = ts
  update(dt)
  render()
  syncHud()
  raf = requestAnimationFrame(loop)
}

function update(dt) {
  timeLeft -= dt
  if (timeLeft <= 0) { timeLeft = 0; finish(false); return }
  // 撤离点条件
  if (!extractOpen && kills >= extractNeed.value) {
    extractOpen = true
    showHint('✅ 撤离点已开启！前往绿色撤离区域按 E 撤离', 3200)
  }
  // 移动
  let dx = 0, dy = 0
  if (keys.has('w') || keys.has('arrowup')) dy -= 1
  if (keys.has('s') || keys.has('arrowdown')) dy += 1
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1
  if (keys.has('d') || keys.has('arrowright')) dx += 1
  if (dx || dy) {
    const len = Math.hypot(dx, dy)
    moveWithCollision(player, (dx / len) * player.speed * dt * 60, (dy / len) * player.speed * dt * 60)
  }
  // 瞄准
  player.angle = Math.atan2(mouse.y + cam.y - player.y, mouse.x + cam.x - player.x)
  // 射击
  fireCd -= dt
  if (mouse.down && fireCd <= 0 && !reloading.value) {
    shoot()
    fireCd = 1 / Math.max(1, player.fireRate)
  }
  // 换弹
  if (reloading.value) {
    reloadTimer -= dt
    if (reloadTimer <= 0) {
      const need = player.mag - player.ammo
      const take = Math.min(need, player.reserve)
      player.ammo += take; player.reserve -= take
      reloading.value = false
    }
  }
  // 敌人 AI
  for (const e of enemies) {
    if (e.hp <= 0) continue
    const d = dist(e.x, e.y, player.x, player.y)
    if (d < 420) {
      e.angle = Math.atan2(player.y - e.y, player.x - e.x)
      if (d > 170) moveWithCollision(e, Math.cos(e.angle) * e.speed * dt * 60, Math.sin(e.angle) * e.speed * dt * 60)
      e.cd -= dt
      if (e.cd <= 0 && d < e.range) {
        e.cd = rand(0.9, 1.7)
        const a = e.angle + rand(-0.14, 0.14)
        bullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 7.5, vy: Math.sin(a) * 7.5,
          dmg: e.dmg, from: 'enemy', life: 1.4 })
      }
    } else {
      e.wander += dt
      moveWithCollision(e, Math.cos(e.wander) * 0.4 * dt * 60, Math.sin(e.wander) * 0.4 * dt * 60)
    }
  }
  // 子弹
  for (const b of bullets) {
    b.x += b.vx * dt * 60; b.y += b.vy * dt * 60; b.life -= dt
    if (obstacles.some(o => b.x > o.x && b.x < o.x + o.w && b.y > o.y && b.y < o.y + o.h)) { b.life = 0; continue }
    if (b.from === 'player') {
      for (const e of enemies) {
        if (e.hp > 0 && dist(b.x, b.y, e.x, e.y) < e.r + 3) {
          e.hp -= b.dmg; b.life = 0
          if (e.hp <= 0) { kills++; if (kills === extractNeed.value && !extractOpen) { /* handled next frame */ } }
          break
        }
      }
    } else if (dist(b.x, b.y, player.x, player.y) < player.r + 2) {
      damagePlayer(b.dmg); b.life = 0
    }
  }
  bullets = bullets.filter(b => b.life > 0 && b.x > 0 && b.x < WORLD_W && b.y > 0 && b.y < WORLD_H)
  enemies = enemies.filter(e => e.hp > 0)
  // 相机跟随
  cam.x = clamp(player.x - VW / 2, 0, WORLD_W - VW)
  cam.y = clamp(player.y - VH / 2, 0, WORLD_H - VH)
}

// 每张地图的专属地面装饰（不参与碰撞，仅增强地形辨识度）
function drawDecor(kind) {
  ctx.save()
  if (kind === 'field') {
    // 农场：田垄条纹 + 作物点
    ctx.fillStyle = 'rgba(180,190,110,.045)'
    for (let y = 40; y < WORLD_H; y += 80) ctx.fillRect(0, y, WORLD_W, 34)
    ctx.fillStyle = 'rgba(160,175,95,.09)'
    for (let x = 60; x < WORLD_W; x += 90) {
      for (let y = 55; y < WORLD_H; y += 80) ctx.fillRect(x, y, 4, 8)
    }
  } else if (kind === 'stream') {
    // 山谷：斜穿的溪流 + 等高线
    ctx.strokeStyle = 'rgba(80,150,180,.16)'; ctx.lineWidth = 46; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(0, 220); ctx.bezierCurveTo(500, 340, 900, 560, WORLD_W, 760); ctx.stroke()
    ctx.strokeStyle = 'rgba(130,200,220,.12)'; ctx.lineWidth = 2
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.arc(220 + i * 290, 200 + (i % 2) * 480, 120 + i * 10, 0, Math.PI * 1.2)
      ctx.stroke()
    }
  } else if (kind === 'stripe') {
    // 要塞：中央跑道标线 + 警示斜纹带
    ctx.strokeStyle = 'rgba(240,190,60,.14)'; ctx.lineWidth = 3; ctx.setLineDash([40, 30])
    ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(WORLD_W, 500); ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = 'rgba(240,190,60,.07)'
    for (let x = 0; x < WORLD_W; x += 44) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x + 4, 26); ctx.lineTo(x - 16, 26); ctx.fill()
      ctx.beginPath(); ctx.moveTo(x, WORLD_H - 26); ctx.lineTo(x + 20, WORLD_H - 26); ctx.lineTo(x + 4, WORLD_H); ctx.lineTo(x - 16, WORLD_H); ctx.fill()
    }
  } else if (kind === 'floor') {
    // 电视台：室内地板大砖 + 走道线
    ctx.strokeStyle = 'rgba(150,130,200,.07)'; ctx.lineWidth = 1
    for (let x = 0; x < WORLD_W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke() }
    for (let y = 0; y < WORLD_H; y += 160) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke() }
    ctx.fillStyle = 'rgba(150,130,200,.05)'
    ctx.fillRect(0, 480, WORLD_W, 40)
    ctx.fillRect(600, 0, 40, WORLD_H)
  }
  ctx.restore()
}

function render() {
  if (!ctx) return
  ctx.clearRect(0, 0, VW, VH)
  ctx.save()
  ctx.translate(-cam.x, -cam.y)

  // 地面与网格（每地图专属配色）
  const layout = map.value.layout
  ctx.fillStyle = layout.ground; ctx.fillRect(0, 0, WORLD_W, WORLD_H)
  ctx.strokeStyle = layout.grid; ctx.lineWidth = 1
  for (let x = 0; x < WORLD_W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, WORLD_H); ctx.stroke() }
  for (let y = 0; y < WORLD_H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke() }
  drawDecor(layout.decor)
  ctx.strokeStyle = 'rgba(255,107,26,.22)'; ctx.lineWidth = 3
  ctx.strokeRect(6, 6, WORLD_W - 12, WORLD_H - 12)

  // 撤离区
  for (const ex of extracts) {
    ctx.beginPath(); ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2)
    ctx.fillStyle = extractOpen ? 'rgba(73,209,122,.18)' : 'rgba(120,130,135,.08)'
    ctx.fill()
    ctx.strokeStyle = extractOpen ? '#49d17a' : 'rgba(160,170,175,.35)'
    ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = extractOpen ? '#49d17a' : '#7b8286'
    ctx.font = 'bold 13px "Microsoft YaHei"'; ctx.textAlign = 'center'
    ctx.fillText(extractOpen ? '撤离点 · 按 E' : '撤离点(锁定)', ex.x, ex.y + 4)
  }

  // 障碍物（每地图专属配色）
  for (const o of obstacles) {
    ctx.fillStyle = layout.wall; ctx.fillRect(o.x, o.y, o.w, o.h)
    ctx.strokeStyle = layout.wallEdge; ctx.lineWidth = 2; ctx.strokeRect(o.x, o.y, o.w, o.h)
    ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, 6)
  }

  // 物资箱
  for (const l of loots) {
    if (l.opened) continue
    ctx.save(); ctx.translate(l.x, l.y)
    ctx.fillStyle = l.goldItem ? '#f6ad55' : '#ffb454'
    ctx.shadowColor = l.goldItem ? '#ffab2e' : 'rgba(255,180,84,.5)'; ctx.shadowBlur = l.goldItem ? 16 : 8
    ctx.fillRect(-9, -9, 18, 18)
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#1b120a'; ctx.lineWidth = 2; ctx.strokeRect(-9, -9, 18, 18)
    ctx.fillStyle = '#1b120a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'
    ctx.fillText(l.goldItem ? '金' : '箱', 0, 4)
    ctx.restore()
  }

  // 敌人
  for (const e of enemies) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle)
    ctx.fillStyle = '#e53e3e'; ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#ff9c9c'; ctx.lineWidth = 2; ctx.stroke()
    ctx.fillStyle = '#ffdcdc'; ctx.fillRect(6, -2.5, 13, 5)
    ctx.restore()
    // 血条
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - 15, e.y - 24, 30, 4)
    ctx.fillStyle = '#ff5b3d'; ctx.fillRect(e.x - 15, e.y - 24, 30 * Math.max(0, e.hp / e.maxHp), 4)
  }

  // 子弹
  for (const b of bullets) {
    ctx.strokeStyle = b.from === 'player' ? skin.value.accent : '#ff8a8a'
    ctx.lineWidth = b.from === 'player' ? 2.5 : 2
    ctx.beginPath(); ctx.moveTo(b.x, b.y)
    ctx.lineTo(b.x - b.vx * 1.4, b.y - b.vy * 1.4); ctx.stroke()
  }

  // 玩家
  ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle)
  ctx.fillStyle = skin.value.color; ctx.strokeStyle = skin.value.accent; ctx.lineWidth = 2.5
  ctx.beginPath(); ctx.arc(0, 0, player.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  // 枪
  ctx.fillStyle = skin.value.accent; ctx.fillRect(8, -3, 22, 6)
  ctx.restore()
  // 准星
  ctx.strokeStyle = skin.value.accent; ctx.lineWidth = 1.4
  const tx = mouse.x + cam.x, ty = mouse.y + cam.y
  ctx.beginPath(); ctx.arc(tx, ty, 8, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(tx - 13, ty); ctx.lineTo(tx - 5, ty)
  ctx.moveTo(tx + 5, ty); ctx.lineTo(tx + 13, ty)
  ctx.moveTo(tx, ty - 13); ctx.lineTo(tx, ty - 5)
  ctx.moveTo(tx, ty + 5); ctx.lineTo(tx, ty + 13); ctx.stroke()

  ctx.restore()
}

function onResize() {
  const el = stageRef.value
  if (!el) return
  const scale = Math.min(el.clientWidth / VW, el.clientHeight / VH)
  const c = canvasRef.value
  if (c) { c.style.width = VW * scale + 'px'; c.style.height = VH * scale + 'px' }
}

onMounted(() => {
  initWorld()
  ctx = canvasRef.value.getContext('2d')
  render()
  onResize()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  rafActive = false
  cancelAnimationFrame(raf)
  clearTimeout(hintTimer)
  window.removeEventListener('resize', onResize)
})
</script>

<style scoped>
.raid{position:fixed;inset:0;z-index:60;background:#0b0d0f;display:flex;flex-direction:column;outline:0}
.hud-top,.hud-bottom{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 22px;
  background:rgba(11,13,15,.96);border-bottom:1px solid var(--line);flex-wrap:wrap}
.hud-bottom{border-bottom:0;border-top:1px solid var(--line)}
.hud-left,.hud-right{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.hud-map{font-size:13px;font-weight:800;letter-spacing:2px;color:var(--accent2)}
.hud-timer,.hud-kills,.hud-loot,.hud-gold{font-size:12px;font-family:Consolas,monospace;color:var(--txt)}
.hud-timer.urgent{color:var(--err)}
.hud-gold{color:#f6ad55}
.hud-extract{font-size:11px;color:var(--muted);letter-spacing:.5px}
.hud-extract.open{color:#49d17a;font-weight:800}
.stage{flex:1;min-height:0;display:grid;place-items:center;position:relative;overflow:hidden;
  background:radial-gradient(circle at 50% 50%,#171c1f,#090b0d)}
.stage canvas{display:block;border:1px solid var(--line);cursor:none;box-shadow:0 0 60px rgba(0,0,0,.7)}
.overlay{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,10,12,.82);
  backdrop-filter:blur(6px);padding:20px;z-index:5}
.brief-card{width:min(560px,94vw);background:var(--panel);border:1px solid var(--line);
  border-top:3px solid var(--accent);padding:28px 32px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.7)}
.brief-card h2{font-size:26px;letter-spacing:3px;margin:8px 0 10px}
.brief-card h2 small{font-size:12px;color:var(--accent2);letter-spacing:1px;margin-left:8px}
.brief-card p{line-height:1.7}
.brief-loadout{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0;text-align:left}
.brief-loadout>div{background:rgba(255,255,255,.03);border:1px solid var(--line);padding:10px 12px}
.brief-loadout span{display:block;font-size:10px;color:var(--muted)}
.brief-loadout b{display:block;font-size:12px;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brief-keys{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:22px;font-size:11px;color:var(--muted)}
.brief-keys kbd{background:rgba(255,255,255,.08);border:1px solid var(--line);padding:2px 6px;
  color:var(--accent2);font-family:Consolas,monospace;margin-right:4px}
.end-card.win{border-top-color:#49d17a}.end-card.lose{border-top-color:var(--err)}
.end-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:20px 0}
.end-stats>div{background:rgba(255,255,255,.03);border:1px solid var(--line);padding:12px 6px}
.end-stats b{display:block;font-size:16px;color:var(--accent2);font-family:Consolas,monospace}
.end-stats span{display:block;font-size:10px;color:var(--muted);margin-top:5px}
.loot-summary{font-size:11px;color:#b8c0c4;margin-top:8px;line-height:1.6}
.loot-summary.lost{color:#ff8a8a}
.hint{position:absolute;top:18px;left:50%;transform:translateX(-50%);z-index:4;
  background:rgba(20,24,27,.94);border:1px solid var(--line);border-left:3px solid var(--accent);
  padding:9px 18px;font-size:12px;color:var(--txt);pointer-events:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
.vitals{display:flex;gap:22px;min-width:240px}
.vital{flex:1}
.vital span{font-size:11px;color:var(--muted)}
.vital b{color:var(--txt);font-family:Consolas,monospace;margin-left:4px}
.vbar{height:7px;background:rgba(255,255,255,.08);margin-top:5px;overflow:hidden}
.vfill{height:100%;transition:width .15s}
.vfill.hp{background:linear-gradient(90deg,#e53e3e,#ff8a8a)}
.vfill.ar{background:linear-gradient(90deg,#3182ce,#63b3ed)}
.weapon-hud{text-align:center}
.w-name{font-size:12px;letter-spacing:1px;font-weight:800}
.ammo{font-family:Consolas,monospace;margin-top:2px}
.ammo b{font-size:24px;color:var(--txt)}
.ammo span{font-size:13px;color:var(--muted)}
.ammo em{font-style:normal;font-size:11px;color:var(--accent2);margin-left:8px}
.med-btn{padding:9px 16px;background:rgba(255,107,26,.12);border:1px solid rgba(255,107,26,.4);
  color:var(--accent2);font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;transition:.2s}
.med-btn:hover:not(:disabled){background:rgba(255,107,26,.24)}
.med-btn:disabled{opacity:.4;cursor:not-allowed}
@media(max-width:640px){.brief-loadout{grid-template-columns:repeat(2,1fr)}.end-stats{grid-template-columns:repeat(2,1fr)}}
</style>
