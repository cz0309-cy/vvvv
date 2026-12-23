<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">STASH / 个人仓库</span>
        <h2>我的仓库</h2>
        <p class="mod-sub">管理带出的战利品与作战装备，可装备、出售或带进战局</p>
      </div>
      <div class="head-right">
        <button type="button" class="btn-ghost" @click="$emit('go', 'trade')">💰 去交易补给</button>
        <button type="button" class="btn-ghost" @click="$emit('go', 'gunsmith')">🔧 改枪处</button>
      </div>
    </div>

    <!-- 仓库概览 -->
    <div class="stash-summary">
      <div><span>仓库估值</span><b>🪙 {{ formatCoins(totalValue) }}</b><small>科恩币</small></div>
      <div><span>物资种类</span><b>{{ items.length }}</b><small>种</small></div>
      <div><span>物资总数</span><b>{{ totalCount }}</b><small>件</small></div>
      <div><span>大金收藏</span><b>{{ goldCount }}</b><small>块</small></div>
      <div><span>占用格数</span><b>{{ items.length }} / 48</b><small>格</small></div>
    </div>

    <div class="tab-row">
      <button v-for="c in cats" :key="c" type="button" class="tab"
              :class="{ active: activeCat === c }" @click="activeCat = c">{{ c }}</button>
    </div>

    <div v-if="filtered.length === 0" class="empty">
      <span class="big">📦</span>
      该分类暂无物资，去 <b style="color:var(--accent2);cursor:pointer" @click="$emit('go', 'trade')">交易行</b> 买点装备吧
    </div>

    <div v-else class="card-grid">
      <article v-for="it in filtered" :key="it.id" class="g-card" :class="['r-' + rarityKey(it.rarity), { equipped: isEquipped(it.id) }]">
        <div v-if="isEquipped(it.id)" class="g-badge">已装备</div>
        <div v-else-if="it.qty > 1" class="g-badge">×{{ it.qty }}</div>
        <div class="g-top">
          <div class="g-icon">{{ it.icon }}</div>
          <span class="g-rarity">{{ it.rarity }}</span>
        </div>
        <div class="g-name">{{ it.name }}</div>
        <div class="g-meta">{{ it.category }} · 持有 {{ it.qty }}</div>
        <p class="g-desc">{{ it.desc }}</p>
        <div class="g-bottom">
          <div class="g-price">🪙 {{ formatCoins(it.price) }}</div>
          <div style="display:flex;gap:6px">
            <button v-if="equipSlot(it)" type="button" class="btn-sm"
                    :disabled="isEquipped(it.id)" @click="doEquip(it)">
              {{ isEquipped(it.id) ? '使用中' : '装备' }}
            </button>
            <button type="button" class="btn-ghost btn-danger" @click="doSell(it)">出售</button>
          </div>
        </div>
      </article>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import {
  state, getItem, formatCoins, rarityKey, equip, sellItem
} from '../store/game'

defineEmits(['go'])
const cats = ['全部', '枪械', '头盔', '盔甲', '药品', '大金', '配件', '作战物品']
const activeCat = ref('全部')
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

const items = computed(() => Object.entries(state.inventory)
  .filter(([id, n]) => n > 0 && getItem(id))
  .map(([id, qty]) => ({ ...getItem(id), qty })))
const filtered = computed(() => activeCat.value === '全部'
  ? items.value : items.value.filter(i => i.category === activeCat.value))
const totalValue = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0))
const totalCount = computed(() => items.value.reduce((s, i) => s + i.qty, 0))
const goldCount = computed(() => items.value.filter(i => i.category === '大金').reduce((s, i) => s + i.qty, 0))

function equipSlot(it) {
  return { 枪械: 'weapon', 头盔: 'helmet', 盔甲: 'armor' }[it.category] || null
}
function isEquipped(id) {
  return state.loadout.weapon === id || state.loadout.helmet === id || state.loadout.armor === id
}
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2200)
}
function doEquip(it) {
  const slot = equipSlot(it)
  const res = equip(slot, it.id)
  notify(res.ok ? `已装备：${it.name}` : res.msg)
}
function doSell(it) {
  const res = sellItem(it.id, 1)
  notify(res.msg)
}
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.stash-summary{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:24px}
.stash-summary>div{background:var(--panel);border:1px solid var(--line);padding:15px 16px;position:relative}
.stash-summary>div::before{content:"";position:absolute;top:0;left:0;width:40px;height:2px;background:var(--accent)}
.stash-summary span{display:block;font-size:11px;color:var(--muted);letter-spacing:1px}
.stash-summary b{display:block;font-size:21px;margin-top:8px;color:var(--txt);font-family:Consolas,monospace}
.stash-summary div:first-child b{color:var(--accent2);font-size:18px}
.stash-summary small{font-size:10px;color:var(--muted);margin-left:4px}
.g-card.equipped{border-color:rgba(255,107,26,.55)}
@media(max-width:760px){.stash-summary{grid-template-columns:repeat(2,1fr)}}
</style>
