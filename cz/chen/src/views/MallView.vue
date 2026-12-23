<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">MALL / 暗区商场</span>
        <h2>商场</h2>
        <p class="mod-sub">官方补给礼包、限时特惠与武器皮肤，全部使用 <b style="color:var(--accent2)">科恩币</b> 购买</p>
      </div>
      <div class="head-right">
        <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
      </div>
    </div>

    <div class="tab-row">
      <button v-for="t in tabs" :key="t" type="button" class="tab"
              :class="{ active: activeTab === t }" @click="activeTab = t">{{ t }}</button>
    </div>

    <!-- 精选礼包 -->
    <template v-if="activeTab === '精选礼包'">
      <div class="card-grid">
        <article v-for="b in bundles" :key="b.id" class="g-card r-legendary">
          <div class="g-badge">限时特惠</div>
          <div class="g-top"><div class="g-icon">{{ b.icon }}</div><span class="g-rarity">礼包</span></div>
          <div class="g-name">{{ b.name }}</div>
          <p class="g-desc">{{ b.desc }}</p>
          <div class="g-stats">
            <span v-for="(qty, id) in b.items" :key="id">{{ getItem(id)?.icon }} {{ getItem(id)?.name }} ×{{ qty }}</span>
          </div>
          <div class="g-bottom">
            <div>
              <div class="g-price">🪙 {{ formatCoins(b.price) }}</div>
              <div class="g-stock">原价 {{ formatCoins(b.origin) }} 科恩币</div>
            </div>
            <button type="button" class="btn-sm" :disabled="state.coins < b.price" @click="doBundle(b)">购买</button>
          </div>
        </article>
      </div>
    </template>

    <!-- 皮肤专柜 -->
    <template v-else-if="activeTab === '皮肤专柜'">
      <div class="card-grid">
        <article v-for="s in SKINS" :key="s.id" class="g-card" :class="'r-' + rarityKey(s.rarity)">
          <div v-if="state.loadout.skin === s.id" class="g-badge">使用中</div>
          <div class="skin-swatch" :style="{ background: `linear-gradient(135deg, ${s.color}, ${s.accent})` }">
            <span>🔫</span>
          </div>
          <div class="g-name">{{ s.name }}</div>
          <div class="g-meta">{{ s.rarity }} · 武器涂装</div>
          <p class="g-desc">{{ s.desc }}</p>
          <div class="g-bottom">
            <div class="g-price" v-if="s.price">{{ s.price ? '🪙 ' + formatCoins(s.price) : '免费' }}</div>
            <div class="g-price" v-else>默认</div>
            <button v-if="state.skinsOwned.includes(s.id)" type="button" class="btn-sm"
                    :disabled="state.loadout.skin === s.id" @click="doEquipSkin(s)">
              {{ state.loadout.skin === s.id ? '已装备' : '装备' }}
            </button>
            <button v-else type="button" class="btn-sm" :disabled="state.coins < s.price" @click="doBuySkin(s)">购买</button>
          </div>
        </article>
      </div>
    </template>

    <!-- 每日特惠 -->
    <template v-else>
      <div class="panel" style="margin-bottom:18px">
        <div class="panel-title">每日免费补给 <small>每日可领一次 · 科恩币补贴</small></div>
        <div class="row-between">
          <div>
            <b style="font-size:14px">🪙 先锋作战补贴</b>
            <p class="muted" style="margin-top:5px">领取 50,000 科恩币启动资金，助你更快配齐装备</p>
          </div>
          <button type="button" class="btn-sm" :disabled="claimedToday" @click="claimDaily">
            {{ claimedToday ? '今日已领取' : '立即领取 +50,000' }}
          </button>
        </div>
      </div>
      <div class="card-grid">
        <article v-for="d in daily" :key="d.id" class="g-card" :class="'r-' + rarityKey(getItem(d.id).rarity)">
          <div class="g-badge" style="background:#49d17a">7 折</div>
          <div class="g-top"><div class="g-icon">{{ getItem(d.id).icon }}</div>
            <span class="g-rarity">{{ getItem(d.id).rarity }}</span></div>
          <div class="g-name">{{ getItem(d.id).name }}</div>
          <p class="g-desc">{{ getItem(d.id).desc }}</p>
          <div class="g-bottom">
            <div><div class="g-price">🪙 {{ formatCoins(Math.round(getItem(d.id).price * 0.7)) }}</div>
              <div class="g-stock">原价 {{ formatCoins(getItem(d.id).price) }}</div></div>
            <button type="button" class="btn-sm" :disabled="state.coins < Math.round(getItem(d.id).price * 0.7)"
                    @click="doDailyBuy(d.id)">购买</button>
          </div>
        </article>
      </div>
    </template>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import {
  state, SKINS, getItem, formatCoins, rarityKey, buyItem, buyBundle, buySkin, equipSkin, save
} from '../store/game'

defineEmits(['go'])
const tabs = ['精选礼包', '皮肤专柜', '每日特惠']
const activeTab = ref('精选礼包')

const bundles = [
  { id: 'b_start', name: '新兵作战补给包', icon: '🎒', price: 118000, origin: 168000,
    desc: '一把趁手的步枪、基础护甲与足量药品，开包即战。',
    items: { ak74n: 1, armor_545: 1, med_kit: 3 } },
  { id: 'b_med', name: '战地医疗补给箱', icon: '🧰', price: 42000, origin: 60000,
    desc: '长线作战的续航保障，急救包与手术包一应俱全。',
    items: { med_kit: 3, med_surgical: 1, med_bandage: 5 } },
  { id: 'b_elite', name: '精英全装礼包', icon: '💼', price: 398000, origin: 520000,
    desc: '顶级枪械 + 六甲全罩 + 大金，土豪的一键毕业装。',
    items: { hk416: 1, armor_gold: 1, helmet_k6: 1, gold_watch: 1 } },
  { id: 'b_gold', name: '大金寻宝礼盒', icon: '🎁', price: 288000, origin: 360000,
    desc: '内含一块价值不菲的大金，开箱稳赚不赔。',
    items: { gold_chain: 1, ammo_bt: 3 } },
  { id: 'b_supp', name: '弹药与投掷物箱', icon: '📦', price: 56000, origin: 80000,
    desc: '穿甲弹、手雷与烟雾弹，火力压制拉满。',
    items: { ammo_bt: 8, nade_frag: 2, smoke: 2 } }
]
const daily = ['m4a1', 'helmet_altyn', 'med_surgical', 'gold_watch', 'nade_frag']

const claimedToday = ref(localStorage.getItem('abq_daily_claim') === new Date().toDateString())
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2300)
}
function doBundle(b) { notify(buyBundle(b).msg) }
function doBuySkin(s) { notify(buySkin(s.id).msg) }
function doEquipSkin(s) { notify(equipSkin(s.id).msg) }
function doDailyBuy(id) {
  const res = buyItem(id, 1, 0.7)
  notify(res.msg)
}
function claimDaily() {
  if (claimedToday.value) return
  state.coins += 50000
  save()
  claimedToday.value = true
  localStorage.setItem('abq_daily_claim', new Date().toDateString())
  notify('已领取 50,000 科恩币作战补贴')
}
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.skin-swatch{height:78px;display:grid;place-items:center;margin-bottom:4px;border:1px solid var(--line);
  clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))}
.skin-swatch span{font-size:38px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.5))}
</style>
