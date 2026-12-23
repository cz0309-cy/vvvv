<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">FRIENDS / 联络战友</span>
        <h2>添加好友</h2>
        <p class="mod-sub">输入玩家昵称添加好友，组队进图，并肩带出大金</p>
      </div>
    </div>

    <div class="two-col">
      <!-- 添加好友 -->
      <div class="panel">
        <div class="panel-title">搜索并添加好友</div>
        <form class="add-form" @submit.prevent="doAdd">
          <input v-model="name" type="text" placeholder="输入玩家昵称，如：暗区枪神" maxlength="20">
          <button type="submit" class="btn-sm">＋ 添加好友</button>
        </form>
        <p class="muted" style="margin-top:10px">提示：也可点击下方「推荐战友」快速添加</p>

        <div class="panel-title" style="margin-top:24px">推荐战友</div>
        <div class="reco-list">
          <div v-for="r in recommended" :key="r.name" class="line-item">
            <span class="li-ico">{{ r.avatar }}</span>
            <div class="li-main">
              <b>{{ r.name }}</b>
              <small>Lv.{{ r.level }} · {{ r.rank }} · <span :class="r.online ? 'tag on' : 'tag off'">{{ r.online ? '在线' : '离线' }}</span></small>
            </div>
            <button type="button" class="btn-sm" :disabled="isFriend(r.name)" @click="quickAdd(r)">
              {{ isFriend(r.name) ? '已添加' : '添加' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 好友列表 -->
      <div class="panel">
        <div class="panel-title">我的好友 <small>{{ state.friends.length }} 位 · 在线 {{ onlineCount }}</small></div>
        <div v-if="state.friends.length === 0" class="empty" style="padding:34px 10px">
          <span class="big">👥</span> 暂无好友，快去添加战友吧
        </div>
        <div v-else class="line-list">
          <div v-for="f in state.friends" :key="f.id" class="line-item">
            <div class="friend-avatar">{{ f.name.slice(0, 1).toUpperCase() }}</div>
            <div class="li-main">
              <b>{{ f.name }} <span class="tag" :class="f.online ? 'on' : 'off'">{{ f.online ? '在线' : '离线' }}</span></b>
              <small>Lv.{{ f.level }} · {{ f.rank }} 段位</small>
            </div>
            <button type="button" class="btn-ghost btn-danger" title="删除好友" @click="doRemove(f)">移除</button>
          </div>
        </div>
      </div>
    </div>

    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { state, addFriend, removeFriend } from '../store/game'

const name = ref('')
const recommended = [
  { name: '暗区枪神', avatar: '🎖️', level: 33, rank: '王牌', online: true },
  { name: '大金搬运工', avatar: '🪙', level: 27, rank: '钻石', online: true },
  { name: '六套战神', avatar: '🛡️', level: 39, rank: '传奇', online: false },
  { name: '药到病除', avatar: '🩹', level: 22, rank: '铂金', online: true }
]
const onlineCount = computed(() => state.friends.filter(f => f.online).length)
const isFriend = n => state.friends.some(f => f.name.toLowerCase() === String(n).toLowerCase())
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null
function notify(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toastShow.value = false }, 2200)
}
function doAdd() {
  const res = addFriend(name.value)
  notify(res.msg)
  if (res.ok) name.value = ''
}
function quickAdd(r) { notify(addFriend(r.name, r.level).msg) }
function doRemove(f) { notify(`已移除好友：${f.name}`); removeFriend(f.id) }
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<style scoped>
.add-form{display:flex;gap:10px}
.add-form input{flex:1;min-width:0;background:rgba(255,255,255,.04);border:1px solid var(--line);
  color:var(--txt);font-family:inherit;font-size:13px;padding:10px 14px;outline:0;transition:.2s}
.add-form input:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(255,107,26,.1)}
.add-form input::placeholder{color:#5c6367}
.friend-avatar{width:36px;height:36px;flex:none;display:grid;place-items:center;font-weight:900;
  background:linear-gradient(135deg,var(--accent),var(--accent2));color:#1b120a;font-size:15px}
.reco-list .line-item{padding:10px 0}
</style>
