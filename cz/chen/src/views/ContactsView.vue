<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">CONTACTS / 暗区联络人</span>
        <h2>联络人</h2>
        <p class="mod-sub">与各具特色的商人交易专属物资，完成委托赚取额外科恩币</p>
      </div>
      <div class="head-right">
        <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
      </div>
    </div>

    <div class="two-col">
      <!-- 联络人列表 + 专属商品 -->
      <div>
        <div class="contact-tabs">
          <button v-for="c in CONTACTS" :key="c.id" type="button" class="contact-tab"
                  :class="{ active: activeId === c.id }" @click="activeId = c.id">
            <span class="ct-avatar">{{ c.avatar }}</span>
            <span><b>{{ c.name }}</b><small>{{ c.role }}</small></span>
          </button>
        </div>

        <div v-if="contact" class="panel contact-panel">
          <div class="contact-dialog">
            <div class="cd-avatar">{{ contact.avatar }}</div>
            <div>
              <div class="row-between">
                <b style="font-size:16px;letter-spacing:2px">{{ contact.name }}</b>
                <span class="pill">{{ contact.tag }}</span>
              </div>
              <p style="margin-top:8px;color:var(--accent2);font-size:13px">{{ contact.desc }}</p>
              <p class="muted" style="margin-top:6px">
                专属折扣：<b style="color:var(--txt)">{{ Math.round((1 - contact.discount) * 100) }}%</b>
                · 以科恩币结算
              </p>
            </div>
          </div>

          <div class="panel-title" style="margin-top:20px">专属货架 <small>较交易行更优惠</small></div>
          <div class="card-grid">
            <article v-for="id in contact.items" :key="id" class="g-card" :class="'r-' + rarityKey(getItem(id).rarity)">
              <div class="g-top"><div class="g-icon">{{ getItem(id).icon }}</div>
                <span class="g-rarity">{{ getItem(id).rarity }}</span></div>
              <div class="g-name">{{ getItem(id).name }}</div>
              <p class="g-desc">{{ getItem(id).desc }}</p>
              <div class="g-bottom">
                <div>
                  <div class="g-price">🪙 {{ formatCoins(priceOf(id)) }}</div>
                  <div class="g-stock">原价 {{ formatCoins(getItem(id).price) }}</div>
                </div>
                <button type="button" class="btn-sm" :disabled="state.coins < priceOf(id)" @click="doBuy(id)">购买</button>
              </div>
            </article>
          </div>
        </div>
      </div>

      <!-- 委托任务 -->
      <aside class="panel">
        <div class="panel-title">联络人委托 <small>达成条件领科恩币</small></div>
        <div class="stack" style="gap:12px">
          <div v-for="t in tasks" :key="t.id" class="task-card" :class="{ done: isClaimed(t.id) }">
            <div class="row-between">
              <b style="font-size:13px">{{ t.title }}</b>
              <span class="pill" style="background:rgba(255,180,84,.12)">🪙 {{ formatCoins(t.reward) }}</span>
            </div>
            <p class="muted" style="margin:6px 0 10px;line-height:1.5">{{ t.desc }}</p>
            <div class="row-between">
              <div class="task-prog">
                <div class="bar"><div class="bar-fill" :style="{ width: progress(t) + '%' }"></div></div>
                <small class="muted">{{ t.current() }} / {{ t.target }}</small>
              </div>
              <button type="button" class="btn-sm" :disabled="!ready(t) || isClaimed(t.id)"
                      @click="doClaim(t)">
                {{ isClaimed(t.id) ? '已领取' : (ready(t) ? '领取奖励' : '进行中') }}
              </button>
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
  state, CONTACTS, getItem, formatCoins, rarityKey, buyItem, claimTask
} from '../store/game'

defineEmits(['go'])
const activeId = ref(CONTACTS[0].id)
const contact = computed(() => CONTACTS.find(c => c.id === activeId.value))
const priceOf = id => Math.round(getItem(id).price * contact.value.discount)

const tasks = [
  { id: 't_extract', title: '初次撤离', desc: '成功从任意地图撤离 1 次', target: 1,
    current: () => state.rank.extracts, reward: 30000 },
  { id: 't_kill', title: '清剿游荡者', desc: '累计击杀 10 名敌人', target: 10,
    current: () => state.rank.kills, reward: 60000 },
  { id: 't_gold', title: '大金猎手', desc: '带出 1 块大金收藏品', target: 1,
    current: () => state.rank.goldFound, reward: 120000 },
  { id: 't_raids', title: '暗区老兵', desc: '累计参与 5 次行动', target: 5,
    current: () => state.rank.raids, reward: 50000 }
]

const isClaimed = id => state.claimedTasks.includes(id)
const ready = t => t.current() >= t.target
const progress = t => Math.min(100, (t.current() / t.target) * 100)

const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2300)
}
function doBuy(id) { notify(buyItem(id, 1, contact.value.discount).msg) }
function doClaim(t) { notify(claimTask(t.id, t.reward, t.title).msg) }
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.contact-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:16px}
.contact-tab{display:flex;align-items:center;gap:11px;padding:11px 13px;background:var(--panel);
  border:1px solid var(--line);color:var(--txt);font-family:inherit;text-align:left;cursor:pointer;transition:.2s}
.contact-tab:hover{border-color:rgba(255,107,26,.5)}
.contact-tab.active{border-color:var(--accent);background:rgba(255,107,26,.1)}
.ct-avatar{font-size:26px;flex:none}
.contact-tab b{display:block;font-size:13px}
.contact-tab small{display:block;font-size:10px;color:var(--muted);margin-top:2px}
.contact-dialog{display:flex;gap:16px;align-items:center;padding-bottom:18px;border-bottom:1px solid var(--line)}
.cd-avatar{width:60px;height:60px;flex:none;display:grid;place-items:center;font-size:32px;
  background:rgba(255,107,26,.1);border:1px solid rgba(255,107,26,.35)}
.task-card{padding:14px;background:rgba(255,255,255,.025);border:1px solid var(--line)}
.task-card.done{opacity:.6}
.task-prog{flex:1}
.task-prog small{display:block;margin-top:4px}
@media(max-width:640px){.contact-tabs{grid-template-columns:1fr}}
</style>
