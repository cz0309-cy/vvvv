<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">RANK / 暗区段位</span>
        <h2>段位</h2>
        <p class="mod-sub">通过成功撤离、击杀敌人与带出大金提升段位积分</p>
      </div>
      <div class="head-right"><span class="pill">S1 赛季 · 突围之路</span></div>
    </div>

    <!-- 当前段位主卡 -->
    <div class="rank-hero" :style="{ '--tier-color': tier.color }">
      <div class="rh-badge">{{ tier.icon }}</div>
      <div class="rh-info">
        <span class="eyebrow" style="margin-bottom:4px">CURRENT RANK / 当前段位</span>
        <h2>{{ tier.name }}</h2>
        <p class="muted">{{ progress.next ? `距离 ${progress.next.name} 还需 ${progress.remain} 积分` : '已登顶最高段位，暗区传奇！' }}</p>
        <div class="rank-bar">
          <div class="rank-bar-fill" :style="{ width: progress.percent + '%' }"></div>
          <span class="rank-bar-txt">{{ state.rank.points }} 分</span>
        </div>
      </div>
      <div class="rh-score">
        <div><b>{{ state.rank.points }}</b><span>段位积分</span></div>
        <div><b>{{ extractRate }}%</b><span>撤离率</span></div>
      </div>
    </div>

    <div class="two-col" style="margin-top:22px">
      <!-- 段位阶梯 -->
      <div class="panel">
        <div class="panel-title">段位阶梯 <small>共 7 个段位</small></div>
        <div class="tier-list">
          <div v-for="(t, idx) in RANK_TIERS" :key="t.name" class="tier-row"
               :class="{ current: t.name === tier.name, locked: state.rank.points < t.min }">
            <span class="tier-no">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="tier-ic">{{ t.icon }}</span>
            <b :style="{ color: t.color }">{{ t.name }}</b>
            <span class="muted" style="margin-left:auto">{{ t.min }} 分起</span>
            <span v-if="t.name === tier.name" class="pill">当前</span>
          </div>
        </div>
      </div>

      <!-- 战绩统计 -->
      <div class="panel">
        <div class="panel-title">作战档案 <small>累计数据</small></div>
        <div class="stat-grid">
          <div><b>{{ state.rank.raids }}</b><span>总行动</span></div>
          <div><b>{{ state.rank.extracts }}</b><span>成功撤离</span></div>
          <div><b>{{ state.rank.kills }}</b><span>击杀敌人</span></div>
          <div><b>{{ state.rank.deaths }}</b><span>阵亡次数</span></div>
          <div><b>{{ state.rank.goldFound }}</b><span>带出大金</span></div>
          <div><b>🪙 {{ formatCoins(state.rank.totalEarned) }}</b><span>累计收益</span></div>
        </div>
        <p class="muted" style="margin-top:16px;line-height:1.7">
          计分规则：成功撤离 +120，每击杀一名敌人 +45，每带出一块大金 +200；阵亡 -80（最低 0 分）。
        </p>
      </div>
    </div>

    <!-- 段位奖励 -->
    <div class="panel" style="margin-top:22px">
      <div class="panel-title">段位奖励 <small>达成即解锁，自动计入战局收益加成</small></div>
      <div class="reward-row">
        <div v-for="t in RANK_TIERS" :key="t.name" class="reward-card" :class="{ got: state.rank.points >= t.min }">
          <span style="font-size:24px">{{ t.icon }}</span>
          <b :style="{ color: t.color }">{{ t.name }}</b>
          <small class="muted">物资收益 +{{ Math.round((t.min / 1000) * 5) }}%</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { state, RANK_TIERS, currentRank, rankProgress, formatCoins } from '../store/game'

const tier = computed(() => currentRank())
const progress = computed(() => rankProgress())
const extractRate = computed(() => state.rank.raids
  ? Math.round((state.rank.extracts / state.rank.raids) * 100) : 0)
</script>

<style scoped>
.rank-hero{display:flex;align-items:center;gap:26px;padding:26px 30px;
  background:linear-gradient(120deg,color-mix(in srgb,var(--tier-color) 22%,rgba(18,22,25,.96)),rgba(18,22,25,.9));
  border:1px solid var(--line);border-left:3px solid var(--tier-color);flex-wrap:wrap}
.rh-badge{font-size:64px;filter:drop-shadow(0 0 18px var(--tier-color))}
.rh-info{flex:1;min-width:220px}
.rh-info h2{font-size:30px;letter-spacing:4px;color:var(--tier-color)}
.rank-bar{height:9px;background:rgba(255,255,255,.1);margin-top:14px;position:relative;max-width:420px}
.rank-bar-fill{height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2))}
.rank-bar-txt{position:absolute;right:0;top:-18px;font-size:11px;color:var(--accent2);font-family:Consolas,monospace}
.rh-score{display:flex;gap:26px}
.rh-score div{text-align:center}
.rh-score b{display:block;font-size:24px;font-family:Consolas,monospace;color:var(--txt)}
.rh-score span{display:block;font-size:10px;color:var(--muted);margin-top:4px}
.tier-list{display:flex;flex-direction:column}
.tier-row{display:flex;align-items:center;gap:12px;padding:11px 8px;border-bottom:1px solid rgba(255,255,255,.06)}
.tier-row:last-child{border-bottom:0}
.tier-row.current{background:rgba(255,107,26,.09)}
.tier-row.locked{opacity:.55}
.tier-no{font-family:Consolas,monospace;font-size:11px;color:var(--muted);width:24px}
.tier-ic{font-size:20px}
.stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.stat-grid>div{background:rgba(255,255,255,.03);border:1px solid var(--line);padding:14px;text-align:center}
.stat-grid b{display:block;font-size:18px;font-family:Consolas,monospace;color:var(--accent2)}
.stat-grid span{display:block;font-size:10px;color:var(--muted);margin-top:6px}
.reward-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.reward-card{padding:14px 10px;text-align:center;background:rgba(255,255,255,.025);border:1px solid var(--line);opacity:.45}
.reward-card.got{opacity:1;border-color:rgba(255,107,26,.4);background:rgba(255,107,26,.07)}
.reward-card b{display:block;font-size:13px;margin-top:6px;letter-spacing:1px}
.reward-card small{display:block;margin-top:4px}
@media(max-width:640px){.stat-grid{grid-template-columns:repeat(2,1fr)}}
</style>
