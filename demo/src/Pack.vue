<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Art from './Art.vue'
import { caseLabel, categories, plan, uid, weatherIcon, weatherSummary, type Category, type Item, type Trip } from './model'

const props = defineProps<{ trip: Trip, answers: Record<string, boolean>, items: Item[], packed: string[] }>()
const emit = defineEmits<{ update: [Item[]], packed: [string[]], wardrobe: [], retry: [] }>()
const result = computed(() => plan(props.trip, props.items, props.answers, props.packed))
const chosen = computed(() => result.value.rows.filter(r => r.selected.length))
const groups = computed(() => [
  { title: 'Packing checklist', rows: result.value.required, required: true },
  { title: 'Optional suggestions', rows: result.value.suggestions, required: false },
])
const formal = computed(() => result.value.rows.find(r => r.category === 'formal'))
const space = computed(() => caseLabel(result.value.pieces, !!formal.value, !!formal.value?.selected.length))
const w = computed(() => props.trip.weather)
const content = ref<HTMLElement>()
const focus = ref<Category | 'fit' | null>(null)
const current = computed(() => result.value.rows.find(r => r.category === focus.value))
const name = ref('')
let scrollPosition = 0

function open(category: Category | 'fit') {
  scrollPosition = content.value?.scrollTop ?? 0
  focus.value = category
  if (category !== 'fit') name.value = categories[category]
  content.value?.scrollTo(0, 0)
}
function back() {
  if (!focus.value) return false
  focus.value = null
  nextTick(() => content.value?.scrollTo(0, scrollPosition))
  return true
}
defineExpose({ back })
// A late weather response may replace the currently open recommendation.
watch(current, row => { if (!row && focus.value !== 'fit') back() })

function add() {
  const row = current.value
  if (!row?.missing || !name.value.trim()) return
  emit('update', [...props.items, { id: uid(), name: name.value.trim(), category: row.category }])
  back()
}
function toggle(id: string) {
  emit('packed', props.packed.includes(id) ? props.packed.filter(key => key !== id) : [...props.packed, id])
  if (current.value?.target === 1) back()
}
</script>

<template>
  <section ref="content" class="content">
    <small class="kicker">PACKING PLAN</small>
    <h1>Your carry-on.</h1>
    <template v-if="current">
      <button class="textbtn" @click="back">‹ Back to case</button>
      <div class="detail">
        <img v-if="current.target === 1 && current.selected[0]?.photo" class="detailphoto" :src="current.selected[0].photo" alt="">
        <Art v-else :kind="current.category"/>
        <h2>{{ current.target === 1 && current.selected[0] ? current.selected[0].name : categories[current.category] }}</h2>
        <p>{{ current.uses.map(o => o.title).join(' + ') }}</p>
        <template v-if="current.target > 1">
          <p>Pack {{ current.target }} for a fresh change each day.{{ current.laundry ? ' Wash and reuse after a week.' : '' }}</p>
          <b>{{ current.selected.length }}/{{ current.target }} selected · {{ current.packed }} packed</b>
          <button v-for="(item,index) in current.selected" :key="item.id" class="row pack-item"
            :aria-pressed="packed.includes(item.id)" @click="toggle(item.id)">
            <b>{{ index + 1 }}. {{ item.name }}</b>
            <small>{{ packed.includes(item.id) ? '✓ Packed' : 'Mark as packed' }}</small>
          </button>
        </template>
        <p v-else-if="current.selected.length && current.uses.length > 1">Wear the same piece for these occasions. Pack one.</p>
        <p v-if="current.category === 'sleep'">One set covers every night.</p>
        <p v-if="current.category === 'formal'">Keep formalwear in a garment bag. Lay it flat over your folded clothes.</p>
        <p v-if="current.category === 'jacket'">Optional for cool evenings. Leave it out if you prefer.</p>
        <p v-if="current.category === 'coat'">Wear the coat on travel days so it doesn’t take space in the case.</p>
        <form v-if="current.missing" id="gapform" @submit.prevent="add">
          <label>{{ current.selected.length ? 'Add another item' : 'Item name' }}<input v-model="name" required></label>
        </form>
      </div>
    </template>
    <template v-else-if="focus === 'fit'">
      <button class="textbtn" @click="back">‹ Back to case</button>
      <h2>About the fit</h2>
      <p>The estimate counts selected pieces in one cabin-size case. A reused piece counts once. Up to 4 pieces leave room to spare, up to 8 are snug.</p>
      <p>Formalwear takes extra room to lay flat. Shoes, toiletries and airline size limits are not included.</p>
    </template>
    <template v-else>
      <div class="plan-weather" aria-live="polite">
        <span v-if="w">{{ weatherIcon(w.code) }} {{ w.max }}° / {{ w.min }}°C · {{ weatherSummary(w) }} · {{ w.source === 'sample' ? 'Sample' : w.source === 'typical' ? 'Historical' : 'Forecast' }}</span>
        <span v-else-if="w === undefined">Checking the forecast…</span>
        <template v-else>
          <span>Weather unavailable · Check layers before leaving.</span>
          <button class="textbtn" @click="emit('retry')">Retry</button>
        </template>
      </div>
      <div class="casecard">
        <div class="casetop"><small>CABIN CASE</small><button @click="open('fit')" aria-label="About the fit estimate">ⓘ</button></div>
        <div class="case">
          <div class="handle"></div>
          <div class="lining">
            <button v-for="r in chosen" :key="r.category" :aria-label="'Inspect ' + r.selected.map(i => i.name).join(', ')" @click="open(r.category)">
              <Art :kind="r.category"/>
              <em v-if="r.selected.length > 1">×{{ r.selected.length }}</em>
              <i v-if="r.packed === r.target">✓</i>
            </button>
          </div>
        </div>
        <div class="casecaption"><b>{{ space }}</b><small>{{ result.pieces }} {{ result.pieces === 1 ? 'piece' : 'pieces' }}</small></div>
      </div>
      <template v-for="group in groups" :key="group.title">
        <template v-if="group.rows.length">
          <h3 class="sectitle">{{ group.title }}
            <small v-if="group.required">{{ result.target - result.missing }}/{{ result.target }} selected · {{ result.missing }} missing</small>
          </h3>
          <ul class="checklist">
            <li v-for="r in group.rows" :key="r.category">
              <button :class="{missing: !r.optional && r.missing > 0}" @click="open(r.category)">
                <span>
                  <b>{{ categories[r.category] }} {{ r.target > 1 ? r.selected.length + '/' + r.target : '' }}</b>
                  <small>{{ r.selected.map(i => i.name).join(', ') || (r.optional ? 'For cool evenings' : 'Not in your travel wardrobe') }}</small>
                </span>
                <em>
                  {{ r.missing ? (r.optional ? '＋ Add' : '＋ Missing ' + r.missing) : r.packed === r.target ? '✓ Packed' : '✓ Selected' }}
                  <small v-if="r.target > 1 && r.packed < r.target">{{ r.packed }}/{{ r.target }} packed</small>
                </em>
              </button>
            </li>
          </ul>
        </template>
      </template>
      <h3 class="sectitle">Occasion coverage</h3>
      <div v-for="(o,index) in result.occasions" :key="index" class="occasion">
        <div><b>{{ o.title }}</b><small>{{ o.label }}</small></div>
        <div class="links">
          <button v-for="r in result.rows.filter(row => row.uses.includes(o))" :key="r.category"
            :class="{missing: !o.optional && !r.covers(o)}" @click="open(r.category)">
            {{ r.covers(o) ? '✓' : '＋' }} {{ categories[r.category] }}
          </button>
        </div>
      </div>
      <p class="hint" v-if="result.rows.some(r => r.laundry)">Over a week? Plan a laundry stop and rewear.</p>
      <p class="hint" v-if="formal?.selected.length">Garment bag · Lay formalwear flat.</p>
      <p class="hint" v-if="w && w.rain >= 50">Rain is likely · Pack a compact umbrella.</p>
      <p class="hint" v-if="w?.source === 'typical'">Weather is typical for these dates, not a forecast.</p>
    </template>
  </section>
  <footer class="foot">
    <button v-if="current?.missing" class="primary" form="gapform" :disabled="!name.trim()">I have one · Add item</button>
    <button v-else-if="current?.target === 1" class="primary" @click="toggle(current.selected[0].id)">{{ current.packed ? 'Mark unpacked' : 'Mark as packed' }}</button>
    <button v-else-if="focus" class="primary" @click="back">Back to packing plan</button>
    <button v-else class="primary" @click="emit('wardrobe')">Edit travel wardrobe <span>↗</span></button>
  </footer>
</template>

<style scoped>
.plan-weather{display:flex;align-items:center;justify-content:space-between;margin:-5px 0 12px;padding:7px 10px;font-size:12px;border-radius:9px;background:#faefd9}
.plan-weather button{padding:5px}
.pack-item{padding:10px}
.pack-item small{white-space:nowrap}
.pack-item[aria-pressed=true]{background:#dfeadc}
.checklist span{min-width:0;overflow-wrap:anywhere}
.checklist em{text-align:right}
</style>
