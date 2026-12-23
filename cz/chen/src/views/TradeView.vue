<template>
  <div class="mod trade">
    <div class="mod-head">
      <div>
        <span class="eyebrow">BLACK MARKET / 暗区交易行</span>
        <h2>物资交易</h2>
        <p class="mod-sub">所有交易均以 <b style="color:var(--accent2)">科恩币</b> 结算 · 买入自动入库，卖出即时到账</p>
      </div>
      <div class="head-right">
        <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
      </div>
    </div>

    <div class="tab-row">
      <button v-for="c in buyCats" :key="c" type="button" class="tab"
              :class="{ active: activeCat === c }" @click="activeCat = c">{{ c }}</button>
      <span style="flex:1"></span>
      <div class="qty-pick" title="每次购买数量">
        <span class="muted" style="margin-right:6px">购买数量</span>
        <button type="button" @click="qty = Math.max(1, qty - 1)">−</button>
        <b>×{{ qty }}</b>
        <button type="button" @click="qty = Math.min(10, qty + 1)">+</button>
      </div>
    </div>

    <div class="two-col">
      <!-- 买入区 -->
      <section>
        <div class="panel-title" style="margin-bottom:14px">
          {{ activeCat === '全部' ? '在售物资' : activeCat + ' · 在售' }}
          <small>点击购买 · 消耗科恩币</small>
        </div>
        <div class="card-grid">
          <article v-for="item in goods" :key="item.id" class="g-card" :class="'r-' + rarityKey(item.rarity)">
            <div class="g-top">
              <div class="g-icon">{{ item.icon }}</div>
              <span class="g-rarity">{{ item.rarity }}</span>
            </div>
            <div class="g-name">{{ item.name }}</div>
            <div class="g-meta">{{ item.category }}</div>
            <p class="g-desc">{{ item.desc }}</p>
            <div class="g-stats" v-if="item.stats">
              <span v-if="item.stats.damage">伤害 {{ item.stats.damage }}</span>
              <span v-if="item.stats.armor">防护 {{ item.stats.armor }}</span>
              <span v-if="item.stats.heal">回复 {{ item.stats.heal }}</span>
              <span v-if="item.stats.mag">弹容 {{ item.stats.mag }}</span>
            </div>
            <div class="g-bottom">
              <div>
                <div class="g-price">🪙 {{ formatCoins(item.price * qty) }}</div>
                <div class="g-stock">单价 {{ formatCoins(item.price) }} 科恩币</div>
              </div>
              <button type="button" class="btn-sm" :disabled="state.coins < item.price * qty"
                      @click="doBuy(item)">购买 ×{{ qty }}</button>
            </div>
          </article>
        </div>
      </section>

      <!-- 右侧：出售 + 订单 -->
      <aside class="stack">
        <div class="panel">
          <div class="panel-title">出售仓库物资 <small>换回科恩币</small></div>
          <div v-if="sellable.length === 0" class="muted" style="padding:14px 0;text-align:center">仓库暂无可出售物资</div>
          <div v-else class="line-list" style="max-height:320px;overflow-y:auto">
            <div v-for="it in sellable" :key="it.id" class="line-item">
              <span class="li-ico">{{ it.icon }}</span>
              <div class="li-main">
                <b>{{ it.name }}</b>
                <small>持有 {{ it.qty }} · 回收 {{ formatCoins(recoverPrice(it)) }} 科恩币/件</small>
              </div>
              <button type="button" class="btn-ghost" @click="doSell(it)">卖1</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">交易记录 <small>最近 {{ Math.min(state.orders.length, 12) }} 条</small></div>
          <div v-if="state.orders.length === 0" class="muted" style="padding:14px 0;text-align:center">暂无交易记录</div>
          <div v-else class="line-list" style="max-height:340px;overflow-y:auto">
            <div v-for="o in state.orders.slice(0, 12)" :key="o.id" class="line-item">
              <span class="li-ico">{{ typeIcon(o.type) }}</span>
              <div class="li-main">
                <b>{{ o.name }} <span class="muted">×{{ o.qty }}</span></b>
                <small>{{ typeLabel(o.type) }} · {{ formatTime(o.time) }}</small>
              </div>
              <span class="mono" :style="{ color: o.type === 'sell' || o.gain ? '#49d17a' : 'var(--accent2)', fontSize: '12px', flex: 'none' }">
                {{ o.type === 'sell' || o.gain ? '+' : '−' }}{{ formatCoins(o.amount) }}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import {
  state, CATALOG, getItem, formatCoins, rarityKey, buyItem, sellItem
} from '../store/game'

const buyCats = ['全部', '枪械', '头盔', '盔甲', '药品', '大金']
const activeCat = ref('全部')
const qty = ref(1)
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

const goods = computed(() => CATALOG.filter(i => buyCats.includes(i.category) &&
  (activeCat.value === '全部' || i.category === activeCat.value)))

const sellable = computed(() => Object.entries(state.inventory)
  .filter(([id, n]) => n > 0 && getItem(id))
  .map(([id, qty]) => ({ ...getItem(id), qty })))

function recoverPrice(it) { return Math.round(it.price * (it.category === '大金' ? 0.85 : 0.7)) }
function typeIcon(t) { return { buy: '🛒', sell: '💰', mod: '🔧', skin: '🎨', bundle: '🎁', raid: '⚔️', task: '📋' }[t] || '📦' }
function typeLabel(t) { return { buy: '买入', sell: '卖出', mod: '改枪装配', skin: '皮肤', bundle: '商场礼包', raid: '行动带出', task: '任务奖励' }[t] || '交易' }
function formatTime(t) {
  if (!t) return ''
  return new Date(t).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2400)
}
function doBuy(item) {
  const res = buyItem(item.id, qty.value)
  notify(res.msg)
}
function doSell(it) {
  const res = sellItem(it.id, 1)
  notify(res.msg)
}
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>
