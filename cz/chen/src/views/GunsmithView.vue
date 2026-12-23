<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">GUNSMITH / 改枪处</span>
        <h2>枪械改装台</h2>
        <p class="mod-sub">装配瞄具、枪口、握把、枪托与弹匣，用科恩币打造趁手武器</p>
      </div>
      <div class="head-right">
        <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
      </div>
    </div>

    <div class="two-col">
      <!-- 左侧：选枪 + 配件槽 -->
      <div class="stack">
        <div class="panel">
          <div class="panel-title">选择枪械 <small>仅可改装仓库中持有的枪</small></div>
          <div v-if="ownedGuns.length === 0" class="empty" style="padding:28px">
            <span class="big">🔫</span> 仓库里还没有枪械，先去 <b style="color:var(--accent2);cursor:pointer" @click="$emit('go','trade')">交易行</b> 买一把
          </div>
          <div v-else class="gun-picker">
            <button v-for="g in ownedGuns" :key="g.id" type="button" class="gun-chip"
                    :class="{ active: selectedGun === g.id }" @click="selectedGun = g.id">
              <span>{{ g.icon }}</span> {{ g.name }}
              <em v-if="state.loadout.weapon === g.id">装备中</em>
            </button>
          </div>
        </div>

        <div v-if="weapon" class="panel">
          <div class="panel-title">
            {{ weapon.name }} · 配件槽
            <small>已装 {{ installedCount }} / {{ weapon.slots.length }}</small>
          </div>

          <!-- 枪械预览 -->
          <div class="gun-preview" :style="{ '--skin-color': skin.color, '--skin-accent': skin.accent }">
            <div class="gun-art">🔫</div>
            <div class="gun-preview-name">{{ weapon.name }}</div>
            <div class="gun-preview-skin">涂装：{{ skin.name }}</div>
          </div>

          <div class="slot-list">
            <div v-for="slot in weapon.slots" :key="slot" class="slot-row" :class="{ open: openSlot === slot }">
              <div class="slot-head" @click="openSlot = openSlot === slot ? null : slot">
                <span class="slot-name">{{ slotLabel(slot) }}</span>
                <span class="slot-cur" :class="{ none: !build[slot] }">
                  {{ build[slot] ? getItem(build[slot]).name : '未装配' }}
                </span>
                <span class="slot-arrow">{{ openSlot === slot ? '▴' : '▾' }}</span>
              </div>
              <div v-if="openSlot === slot" class="slot-opts">
                <button type="button" class="opt" :class="{ active: !build[slot] }" @click="install(slot, null)">
                  <span>不装配</span><span class="muted">拆除</span>
                </button>
                <button v-for="acc in accForSlot(slot)" :key="acc.id" type="button" class="opt"
                        :class="{ active: build[slot] === acc.id }" @click="install(slot, acc.id)">
                  <span>
                    <b>{{ acc.icon }} {{ acc.name }}</b>
                    <small>{{ modText(acc) }}</small>
                  </span>
                  <span class="opt-price">🪙 {{ formatCoins(acc.price) }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：属性面板 -->
      <aside class="stack">
        <div class="panel" v-if="weapon && stats">
          <div class="panel-title">实战属性 <small>含配件加成</small></div>
          <div class="stat-list">
            <div v-for="s in statRows" :key="s.key" class="stat-row">
              <div class="row-between"><span>{{ s.label }}</span>
                <b class="mono">{{ s.val }} <em v-if="s.delta" :class="s.delta > 0 ? 'up' : 'down'">({{ s.delta > 0 ? '+' : '' }}{{ s.delta }})</em></b>
              </div>
              <div class="bar"><div class="bar-fill" :style="{ width: s.pct + '%' }"></div></div>
            </div>
          </div>
          <button type="button" class="btn-sm" style="width:100%;margin-top:18px;padding:11px"
                  :disabled="state.loadout.weapon === selectedGun"
                  @click="equipGun">
            {{ state.loadout.weapon === selectedGun ? '✓ 已设为出战主武器' : '装备为出战主武器' }}
          </button>
        </div>

        <div class="panel">
          <div class="panel-title">改枪说明</div>
          <p class="muted" style="line-height:1.8">
            · 装配配件会直接消耗<b style="color:var(--accent2)">科恩币</b>，拆除不收费。<br>
            · 改装效果会实时带入枪战行动，精准与稳定影响命中，弹匣决定持续火力。<br>
            · 携带穿甲弹可额外提升伤害，可在交易行或商场获取。<br>
            · 皮肤可在「皮肤」页解锁，改变枪械外观配色。
          </p>
        </div>
      </aside>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import {
  state, CATALOG, getItem, getSkin, ATTACH_SLOTS, formatCoins, installAttachment, equip
} from '../store/game'

defineEmits(['go'])
const ownedGuns = computed(() => CATALOG.filter(i => i.category === '枪械' && (state.inventory[i.id] || 0) > 0))
const selectedGun = ref(ownedGuns.value[0]?.id || null)
watch(ownedGuns, list => { if (list.length && !list.some(g => g.id === selectedGun.value)) selectedGun.value = list[0].id })

const weapon = computed(() => selectedGun.value ? getItem(selectedGun.value) : null)
const build = computed(() => state.builds[selectedGun.value] || {})
const installedCount = computed(() => Object.keys(build.value).length)
const skin = computed(() => getSkin(state.loadout.skin))
const stats = computed(() => weapon.value ? ({
  damage: weapon.value.stats.damage,
  fireRate: weapon.value.stats.fireRate,
  mag: weapon.value.stats.mag,
  accuracy: weapon.value.stats.accuracy,
  stability: weapon.value.stats.stability,
  range: weapon.value.stats.range
}) : null)

// 动态计算含配件的属性
const finalStats = computed(() => {
  if (!weapon.value) return null
  const s = { ...weapon.value.stats }
  for (const accId of Object.values(build.value)) {
    const acc = getItem(accId)
    if (acc?.mods) for (const [k, v] of Object.entries(acc.mods)) s[k] = (s[k] || 0) + v
  }
  if ((state.inventory.ammo_bt || 0) > 0) s.damage += 6
  return s
})
const statRows = computed(() => {
  if (!finalStats.value || !stats.value) return []
  const f = finalStats.value, b = stats.value
  const mk = (key, label, max) => ({
    key, label, val: Math.round(f[key] * 10) / 10,
    delta: Math.round((f[key] - b[key]) * 10) / 10,
    pct: Math.min(100, Math.max(4, (f[key] / max) * 100))
  })
  return [
    mk('damage', '单发伤害', 90),
    mk('fireRate', '射速 (发/秒)', 16),
    mk('mag', '弹匣容量', 50),
    mk('accuracy', '精准度', 100),
    mk('stability', '稳定性', 100),
    mk('range', '有效射程', 850)
  ]
})

const openSlot = ref(null)
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

function slotLabel(key) { return (ATTACH_SLOTS.find(s => s.key === key) || {}).label || key }
function accForSlot(slot) { return CATALOG.filter(i => i.category === '配件' && i.slot === slot) }
function modText(acc) {
  return Object.entries(acc.mods || {}).map(([k, v]) => {
    const n = { damage: '伤害', fireRate: '射速', mag: '弹容', accuracy: '精准', stability: '稳定', range: '射程' }[k] || k
    return `${n} ${v > 0 ? '+' : ''}${v}`
  }).join(' · ')
}
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2200)
}
function install(slot, accId) {
  const res = installAttachment(selectedGun.value, slot, accId)
  notify(res.msg)
}
function equipGun() {
  const res = equip('weapon', selectedGun.value)
  notify(res.ok ? `已装备：${weapon.value.name}` : res.msg)
}
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.gun-picker{display:flex;gap:10px;flex-wrap:wrap}
.gun-chip{display:flex;align-items:center;gap:7px;padding:9px 14px;background:rgba(255,255,255,.04);
  border:1px solid var(--line);color:var(--muted);font-family:inherit;font-size:12px;cursor:pointer;transition:.2s}
.gun-chip:hover{color:var(--txt);border-color:rgba(255,107,26,.5)}
.gun-chip.active{color:var(--accent2);border-color:var(--accent);background:rgba(255,107,26,.1);font-weight:700}
.gun-chip em{font-style:normal;font-size:9px;color:#1b120a;background:var(--accent2);padding:1px 5px}
.gun-preview{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;
  margin-bottom:18px;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--skin-accent) 18%,transparent),rgba(10,12,14,.9));
  border:1px solid var(--line);position:relative;overflow:hidden}
.gun-preview::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.02) 0 1px,transparent 1px 6px);pointer-events:none}
.gun-art{font-size:62px;filter:drop-shadow(0 0 18px var(--skin-color))}
.gun-preview-name{font-size:15px;font-weight:800;margin-top:10px;letter-spacing:1px}
.gun-preview-skin{font-size:11px;color:var(--skin-accent);margin-top:4px}
.slot-list{display:flex;flex-direction:column;gap:8px}
.slot-row{border:1px solid var(--line);background:rgba(255,255,255,.02)}
.slot-head{display:flex;align-items:center;gap:12px;padding:11px 14px;cursor:pointer;user-select:none}
.slot-head:hover{background:rgba(255,107,26,.05)}
.slot-name{width:56px;flex:none;font-size:12px;font-weight:800;letter-spacing:1px;color:var(--accent)}
.slot-cur{flex:1;font-size:12px;color:var(--txt)}
.slot-cur.none{color:var(--muted)}
.slot-arrow{color:var(--muted);font-size:12px}
.slot-opts{padding:4px 10px 10px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:6px}
.opt{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;
  padding:9px 12px;background:rgba(255,255,255,.03);border:1px solid var(--line);
  color:var(--txt);font-family:inherit;cursor:pointer;transition:.2s}
.opt:hover{border-color:var(--accent);background:rgba(255,107,26,.07)}
.opt.active{border-color:var(--accent);background:rgba(255,107,26,.12)}
.opt b{font-size:12px;display:block}
.opt small{display:block;font-size:10px;color:var(--muted);margin-top:3px}
.opt-price{font-size:11px;color:var(--accent2);font-family:Consolas,monospace;flex:none}
.stat-list{display:flex;flex-direction:column;gap:14px}
.stat-row span{font-size:11px;color:var(--muted)}
.stat-row b{font-size:12px;color:var(--txt)}
.stat-row em{font-style:normal;font-size:10px;margin-left:3px}
.stat-row em.up{color:#49d17a}.stat-row em.down{color:var(--err)}
.bar{height:5px;background:rgba(255,255,255,.08);margin-top:6px;overflow:hidden}
.bar-fill{height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .3s}
</style>
