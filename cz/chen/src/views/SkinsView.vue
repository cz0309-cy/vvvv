<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">WEAPON SKINS / 武器涂装</span>
        <h2>皮肤</h2>
        <p class="mod-sub">解锁专属枪械涂装，装备后将在改枪台与枪战行动中生效</p>
      </div>
      <div class="head-right">
        <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
      </div>
    </div>

    <div class="skin-showcase" :style="{ '--c1': current.color, '--c2': current.accent }">
      <div class="ss-art">🔫</div>
      <div>
        <span class="eyebrow" style="margin-bottom:6px">EQUIPPED SKIN / 当前涂装</span>
        <h3>{{ current.name }}</h3>
        <p class="muted" style="margin-top:6px">{{ current.desc }}</p>
        <span class="pill" style="margin-top:10px;display:inline-block">{{ current.rarity }}</span>
      </div>
    </div>

    <div class="mod-head" style="margin-top:28px;margin-bottom:16px">
      <div><h2 style="font-size:17px">全部皮肤</h2></div>
      <span class="muted">已拥有 {{ state.skinsOwned.length }} / {{ SKINS.length }}</span>
    </div>

    <div class="card-grid">
      <article v-for="s in SKINS" :key="s.id" class="g-card" :class="['r-' + rarityKey(s.rarity), { active: state.loadout.skin === s.id }]">
        <div v-if="state.loadout.skin === s.id" class="g-badge">使用中</div>
        <div v-else-if="state.skinsOwned.includes(s.id)" class="g-badge" style="background:#49d17a">已拥有</div>
        <div class="skin-swatch" :style="{ background: `linear-gradient(135deg, ${s.color}, ${s.accent})` }">
          <span>🔫</span>
        </div>
        <div class="g-name">{{ s.name }}</div>
        <div class="g-meta">{{ s.rarity }} · 武器涂装</div>
        <p class="g-desc">{{ s.desc }}</p>
        <div class="g-bottom">
          <div class="g-price">{{ s.price ? '🪙 ' + formatCoins(s.price) : '默认免费' }}</div>
          <button v-if="state.skinsOwned.includes(s.id)" type="button" class="btn-sm"
                  :disabled="state.loadout.skin === s.id" @click="doEquip(s)">
            {{ state.loadout.skin === s.id ? '已装备' : '装备' }}
          </button>
          <button v-else type="button" class="btn-sm" :disabled="state.coins < s.price" @click="doBuy(s)">购买解锁</button>
        </div>
      </article>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import {
  state, SKINS, getSkin, formatCoins, rarityKey, buySkin, equipSkin
} from '../store/game'

const current = computed(() => getSkin(state.loadout.skin))
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2200)
}
function doBuy(s) { notify(buySkin(s.id).msg) }
function doEquip(s) { notify(equipSkin(s.id).msg) }
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.skin-showcase{display:flex;align-items:center;gap:28px;padding:26px 30px;margin-bottom:8px;
  background:linear-gradient(120deg,color-mix(in srgb,var(--c1) 24%,rgba(18,22,25,.95)),rgba(18,22,25,.9));
  border:1px solid var(--line);border-left:3px solid var(--c2)}
.ss-art{font-size:76px;filter:drop-shadow(0 0 24px var(--c2))}
.skin-showcase h3{font-size:22px;letter-spacing:2px}
.skin-swatch{height:78px;display:grid;place-items:center;margin-bottom:4px;border:1px solid var(--line);
  clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))}
.skin-swatch span{font-size:38px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.5))}
.g-card.active{border-color:var(--accent)}
@media(max-width:640px){.skin-showcase{flex-direction:column;text-align:center;gap:12px}}
</style>
