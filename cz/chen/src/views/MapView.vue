<template>
  <div class="mod">
    <div class="mod-head">
      <div>
        <span class="eyebrow">TACTICAL MAPS / 游戏地图</span>
        <h2>游戏地图</h2>
        <p class="mod-sub">选择行动区域，难度越高，大金与高级物资的产出越丰厚</p>
      </div>
      <div class="head-right">
        <button type="button" class="raid-btn" :disabled="!loadoutReady()" @click="$emit('enter')">
          <span>⚔</span> 进入行动
        </button>
      </div>
    </div>

    <div class="map-grid">
      <article v-for="m in MAPS" :key="m.id" class="map-card"
               :class="{ selected: state.selectedMap === m.id }"
               :style="{ '--map-color': m.color }" @click="state.selectedMap = m.id; save()">
        <div class="map-visual" :style="{ background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${m.color} 22%, #101417), #0d1012)` }">
          <!-- 该地图专属布局缩略图（1600×1000 → 160×100）-->
          <svg class="map-mini" viewBox="0 0 160 100" aria-hidden="true">
            <rect x="0" y="0" width="160" height="100" :fill="m.layout.ground" />
            <g :fill="m.layout.wall" :stroke="m.layout.wallEdge" stroke-width=".5">
              <rect v-for="(o, i) in m.layout.obstacles" :key="i"
                    :x="o[0]/10" :y="o[1]/10" :width="o[2]/10" :height="o[3]/10" />
            </g>
            <circle :cx="m.layout.spawn.x/10" :cy="m.layout.spawn.y/10" r="3" fill="#63b3ed" />
            <circle :cx="m.layout.extract.x/10" :cy="m.layout.extract.y/10" r="3.4" fill="#49d17a" />
          </svg>
          <span class="map-emoji">{{ m.icon }}</span>
          <span class="map-diff" :class="'d-' + m.difficulty">{{ m.difficulty }}</span>
          <span v-if="state.selectedMap === m.id" class="map-sel">✓ 已选择</span>
          <span class="map-legend"><i class="lg-spawn"></i>出生 <i class="lg-ext"></i>撤离</span>
          <div class="map-en">{{ m.en }}</div>
        </div>
        <div class="map-body">
          <h3>{{ m.name }}</h3>
          <p class="muted">{{ m.desc }}</p>
          <div class="map-meta">
            <span>🕒 {{ m.time }}</span>
            <span>👾 游荡者 ×{{ m.enemyCount }}</span>
            <span>🪙 大金率 {{ Math.round(m.goldRate * 100) }}%</span>
          </div>
          <div class="g-stats">
            <span v-for="l in m.loot" :key="l">{{ l }}</span>
          </div>
          <button type="button" class="btn-sm" style="width:100%;margin-top:14px;padding:10px"
                  @click.stop="enter(m)">部署到 {{ m.name }}</button>
        </div>
      </article>
    </div>

    <div class="panel" style="margin-top:22px">
      <div class="panel-title">行动规则 <small>暗区突围核心玩法</small></div>
      <div class="rules-grid">
        <div><b>1. 战前准备</b><p class="muted">在「交易」买枪/头盔/盔甲/药品/大金，在「仓库」装备，在「改枪处」装配配件。</p></div>
        <div><b>2. 带装进图</b><p class="muted">携带的枪械、护甲、药品决定你在战局中的火力、防护与续航。</p></div>
        <div><b>3. 搜刮与交战</b><p class="muted">WASD 移动、鼠标瞄准射击、R 换弹、H 用药、E 拾取物资箱，可搜出大金。</p></div>
        <div><b>4. 撤离带出</b><p class="muted">清空敌人或等待撤离点开启后抵达撤离，战利品与科恩币入库；阵亡则损失带入装备。</p></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { MAPS, state, save, loadoutReady } from '../store/game'

const emit = defineEmits(['enter'])
function enter(m) {
  state.selectedMap = m.id
  save()
  if (!loadoutReady()) { emit('enter'); return }
  emit('enter')
}
</script>

<style scoped>
.map-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}
.map-card{background:var(--panel);border:1px solid var(--line);cursor:pointer;transition:.22s;overflow:hidden}
.map-card:hover{transform:translateY(-4px);border-color:var(--map-color)}
.map-card.selected{border-color:var(--accent);box-shadow:0 0 0 1px rgba(255,107,26,.35),0 16px 40px rgba(0,0,0,.5)}
.map-visual{height:150px;position:relative;border-bottom:1px solid var(--line);overflow:hidden}
.map-mini{position:absolute;inset:0;width:100%;height:100%;opacity:.92}
.map-emoji{position:absolute;bottom:8px;left:12px;font-size:30px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.7));z-index:2}
.map-diff{position:absolute;top:11px;left:12px;font-size:10px;font-weight:800;letter-spacing:1px;
  padding:3px 9px;background:rgba(0,0,0,.6);border:1px solid var(--line);z-index:2}
.d-简单{color:#49d17a}.d-普通{color:#63b3ed}.d-困难{color:#ffab2e}.d-极限{color:#ff5b3d}
.map-sel{position:absolute;top:11px;right:12px;font-size:10px;font-weight:800;color:#1b120a;
  background:linear-gradient(100deg,var(--accent),var(--accent2));padding:3px 9px;z-index:2}
.map-legend{position:absolute;bottom:10px;right:12px;font-size:9px;color:#cbd5e0;z-index:2;
  background:rgba(0,0,0,.5);padding:2px 7px;display:flex;align-items:center;gap:5px}
.map-legend i{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:2px}
.lg-spawn{background:#63b3ed}.lg-ext{background:#49d17a;margin-left:5px}
.map-en{position:absolute;bottom:26px;right:12px;font-size:24px;font-weight:900;letter-spacing:4px;
  color:rgba(255,255,255,.1);z-index:1}
.map-body{padding:16px 18px 18px}
.map-body h3{font-size:17px;letter-spacing:2px}
.map-body p{line-height:1.6;margin-top:8px;min-height:56px}
.map-meta{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px;font-size:10px;color:var(--accent2)}
.rules-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}
.rules-grid b{font-size:13px;color:var(--accent2);letter-spacing:1px}
.rules-grid p{margin-top:7px;line-height:1.65}
</style>
