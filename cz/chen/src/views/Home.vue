<template>
  <!-- 全屏行动战局 -->
  <RaidGame v-if="inRaid" @exit="exitRaid" />

  <!-- 作战大厅 -->
  <div v-else class="lobby">
    <div class="bg"></div>
    <div class="deco ring ring-right"></div>
    <div class="deco ring ring-left"></div>

    <!-- 侧边栏 -->
    <aside class="side">
      <div class="side-brand">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M24 2 44 12v20L24 46 4 32V12Z" fill="none" stroke="#ff6b1a" stroke-width="2"/>
          <path d="M14 30 30 14M18 34l16-16" stroke="#ff6b1a" stroke-width="2.5" stroke-linecap="square"/>
          <path d="M4 12 24 22 44 12" fill="none" stroke="#ffb454" stroke-width="1.4" opacity=".7"/>
        </svg>
        <div><b>暗区突围</b><small>ARENA BREAKOUT</small></div>
      </div>

      <nav class="side-menu">
        <button v-for="n in navItems" :key="n.key" type="button" class="side-item"
                :class="{ active: activeNav === n.key }" @click="activeNav = n.key">
          <span class="si-ico">{{ n.icon }}</span>
          <span>{{ n.label }}</span>
          <span class="si-key">{{ n.key }}</span>
        </button>
      </nav>

      <div class="side-foot">
        <div class="side-wallet">
          <span>科恩币</span>
          <b>🪙 {{ formatCoins(state.coins) }}</b>
        </div>
        <div class="side-user">
          <div class="avatar">{{ (session.username || '玩').slice(0, 1).toUpperCase() }}</div>
          <div class="u-info">
            <b>{{ session.username }}</b>
            <small>{{ rankTier.icon }} {{ rankTier.name }} · {{ state.rank.points }} 分</small>
          </div>
          <button class="side-logout" type="button" title="退出登录" @click="logout">⏻</button>
        </div>
      </div>
    </aside>

    <!-- 主内容 -->
    <div class="lobby-main">
      <header class="lobby-top">
        <div class="crumb">OPERATION HUB <b>{{ currentNav.label }}</b></div>
        <div class="top-right">
          <div class="top-coins"><span>🪙</span> {{ formatCoins(state.coins) }} <small>科恩币</small></div>
          <button class="raid-btn" type="button" :disabled="!loadoutReady()" @click="enterRaid">
            <span>⚔</span> {{ loadoutReady() ? '进入行动' : '先装备枪械' }}
          </button>
        </div>
      </header>

      <main class="lobby-body">
        <!-- 作战准备条 -->
        <div class="loadout-bar">
          <span class="lb-label">当前作战配置</span>
          <div class="loadout-slot" :class="{ empty: !state.loadout.weapon }">
            <span class="ls-ico">🔫</span>
            <div><small>主武器</small><b>{{ itemName(state.loadout.weapon) || '未装备' }}</b></div>
          </div>
          <div class="loadout-slot" :class="{ empty: !state.loadout.helmet }">
            <span class="ls-ico">🪖</span>
            <div><small>头盔</small><b>{{ itemName(state.loadout.helmet) || '未装备' }}</b></div>
          </div>
          <div class="loadout-slot" :class="{ empty: !state.loadout.armor }">
            <span class="ls-ico">🦺</span>
            <div><small>盔甲</small><b>{{ itemName(state.loadout.armor) || '未装备' }}</b></div>
          </div>
          <div class="loadout-slot">
            <span class="ls-ico">🩹</span>
            <div><small>药品</small><b>{{ medCount }} 份</b></div>
          </div>
          <div class="loadout-slot">
            <span class="ls-ico">🗺️</span>
            <div><small>目标地图</small><b>{{ mapName }}</b></div>
          </div>
          <button class="btn-ghost" type="button" style="margin-left:auto" @click="activeNav = 'gunsmith'">🔧 改枪</button>
          <button class="btn-ghost" type="button" @click="activeNav = 'trade'">💰 补给</button>
        </div>

        <!-- 9 大功能模块 -->
        <MallView v-if="activeNav === 'mall'" @go="activeNav = $event" />
        <StashView v-else-if="activeNav === 'stash'" @go="activeNav = $event" />
        <SkinsView v-else-if="activeNav === 'skins'" />
        <TradeView v-else-if="activeNav === 'trade'" />
        <ContactsView v-else-if="activeNav === 'contacts'" @go="activeNav = $event" />
        <RankView v-else-if="activeNav === 'rank'" />
        <MapView v-else-if="activeNav === 'maps'" @enter="enterRaid" />
        <FriendsView v-else-if="activeNav === 'friends'" />
        <GunsmithView v-else-if="activeNav === 'gunsmith'" />
      </main>

      <div class="lobby-legal">© 2026 暗区突围 · 本页面为演示作品　<span>16+</span></div>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { clearSession, loadSession } from '../api/auth'
import {
  state, getItem, getSkin, MAPS, formatCoins, currentRank, loadoutReady
} from '../store/game'
import MallView from './MallView.vue'
import StashView from './StashView.vue'
import SkinsView from './SkinsView.vue'
import TradeView from './TradeView.vue'
import ContactsView from './ContactsView.vue'
import RankView from './RankView.vue'
import MapView from './MapView.vue'
import FriendsView from './FriendsView.vue'
import GunsmithView from './GunsmithView.vue'
import RaidGame from './RaidGame.vue'

const router = useRouter()
const session = loadSession() || { username: '先锋', demo: true }

const navItems = [
  { key: 'mall', label: '商场', icon: '🏬' },
  { key: 'stash', label: '仓库', icon: '📦' },
  { key: 'skins', label: '皮肤', icon: '🎨' },
  { key: 'trade', label: '交易', icon: '💰' },
  { key: 'contacts', label: '联络人', icon: '🤝' },
  { key: 'rank', label: '段位', icon: '🏅' },
  { key: 'maps', label: '游戏地图', icon: '🗺️' },
  { key: 'friends', label: '添加好友', icon: '👥' },
  { key: 'gunsmith', label: '改枪处', icon: '🔧' }
]
const activeNav = ref('mall')
const inRaid = ref(false)
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

const currentNav = computed(() => navItems.find(n => n.key === activeNav.value) || navItems[0])
const rankTier = computed(() => currentRank())
const medCount = computed(() => ['med_bandage', 'med_kit', 'med_surgical', 'med_painkiller']
  .reduce((s, id) => s + (state.inventory[id] || 0), 0))
const mapName = computed(() => (MAPS.find(m => m.id === state.selectedMap) || MAPS[0]).name)

function itemName(id) { return id ? (getItem(id)?.name || '') : '' }
function enterRaid() {
  if (!loadoutReady()) {
    notify('请先在交易或仓库装备一把枪械')
    activeNav.value = 'trade'
    return
  }
  inRaid.value = true
}
function exitRaid() { inRaid.value = false }
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2400)
}
function logout() {
  clearSession()
  router.push('/login')
}
</script>
