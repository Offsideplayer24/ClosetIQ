<script setup lang="ts">
import {computed,ref} from 'vue'
import Art from './Art.vue'
import {caseLabel,categories,MAX_FRESH,plan,uid,type Category,type Item,type Trip} from './model'
const props=defineProps<{trip:Trip,answers:Record<string,boolean>,items:Item[],packed:string[]}>(),emit=defineEmits<{update:[Item[]],packed:[string[]],wardrobe:[]}>()
const result=computed(()=>plan(props.trip,props.items,props.answers))
const chosen=computed(()=>Array.from(result.value.selections.values()))
const count=(c:Category)=>result.value.counts.get(c)??1
const needed=computed(()=>Array.from(result.value.counts.keys()))
const pieces=computed(()=>chosen.value.reduce((n,i)=>n+count(i.category),0))
const missing=computed(()=>needed.value.filter(c=>!result.value.selections.has(c)).length)
const focus=ref<Category|null>(null), estimate=ref(false), name=ref('')
const current=computed(()=>focus.value?result.value.selections.get(focus.value):undefined)
const usedFor=computed(()=>result.value.occasions.filter(o=>focus.value&&o.needs.includes(focus.value)).map(o=>o.title))
const formalNeeded=computed(()=>result.value.occasions.some(o=>o.needs.includes('formal')))
const full=computed(()=>result.value.selections.has('formal'))
const space=computed(()=>caseLabel(pieces.value,formalNeeded.value,full.value))
const w=computed(()=>props.trip.weather)
function open(c:Category){focus.value=c;name.value=categories[c]}
function add(){if(!focus.value||!name.value.trim())return
emit('update',[...props.items,{id:uid(),name:name.value.trim(),category:focus.value}]);focus.value=null}
function toggle(){if(!current.value)return;const id=current.value.id
emit('packed',props.packed.includes(id)?props.packed.filter(key=>key!==id):[...props.packed,id]);focus.value=null}
</script>
<template><section class="content"><small class="kicker">PACKING PLAN</small><h1>Your carry-on.</h1>
<template v-if="focus"><button class="textbtn" @click="focus=null">‹ Back to case</button><div class="detail"><img v-if="current?.photo" class="detailphoto" :src="current.photo" alt=""><Art v-else :kind="focus"/><h2>{{current?.name??categories[focus]}}</h2><p>{{ usedFor.join(' + ') }}</p><p v-if="focus&&count(focus)>1">Pack {{count(focus)}}: a fresh {{ categories[focus].replace(/^(?!T-)./,c=>c.toLowerCase()) }} for each day you wear one.</p><p v-else-if="current&&usedFor.length>1">Wear the same {{ current.name.toLowerCase() }} for {{ usedFor.slice(0,-1).join(', ').toLowerCase() }} and {{ usedFor.at(-1)!.toLowerCase() }}. Pack one.</p><p v-if="focus==='sleep'">One set covers every night.</p><p v-if="focus==='formal'">Keep formalwear in a garment bag. Lay it flat over your folded clothes.</p><p v-if="focus==='jacket'">A light layer is recommended for cool evenings.</p><p v-if="focus==='coat'">Wear the coat on travel days so it doesn’t take space in the case.</p><form id="gapform" v-if="!current" @submit.prevent="add"><label>Item name<input v-model="name" required></label></form></div></template>
<template v-else-if="estimate"><button class="textbtn" @click="estimate=false">‹ Back to case</button><h2>About the fit</h2><p>The estimate assumes one cabin-size case. The illustration counts every piece you pack: a reused piece counts once, and each extra T-shirt counts too. Up to 4 pieces leave room to spare, up to 8 are snug.</p><p>Formalwear takes extra room to lay flat. The estimate covers these clothes only. Shoes, toiletries and airline size limits are not included.</p></template>
<template v-else><div class="casecard"><div class="casetop"><small>CABIN CASE</small><button @click="estimate=true" aria-label="About the fit estimate">ⓘ</button></div><div class="case"><div class="handle"></div><div class="lining"><button v-for="i in chosen" :key="i.id" :aria-label="'Inspect '+i.name" @click="open(i.category)"><Art :kind="i.category"/><em v-if="count(i.category)>1">×{{count(i.category)}}</em><i v-if="packed.includes(i.id)">✓</i></button></div></div><div class="casecaption"><b>{{space}}</b><small>{{pieces}} {{ pieces===1?'piece':'pieces' }}</small></div></div>
<h3 class="sectitle">Packing checklist <small>{{needed.length-missing}} selected · {{missing}} missing</small></h3><ul class="checklist"><li v-for="c in needed" :key="c"><button :class="{missing:!result.selections.has(c)}" @click="open(c)"><span><b>{{categories[c]}} × {{count(c)}}</b><small>{{ result.selections.get(c)?.name??'Not in your travel wardrobe' }}</small></span><em>{{ !result.selections.has(c)?'＋ Missing':packed.includes(result.selections.get(c)!.id)?'✓ Packed':'✓ Selected' }}</em></button></li></ul>
<h3 class="sectitle">Occasion coverage</h3><div v-for="o in result.occasions" :key="o.title" class="occasion"><div><b>{{o.title}}</b><small>{{o.label}}</small></div><div class="links"><button v-for="c in o.needs" :key="c" :class="{missing:!result.selections.has(c)}" @click="open(c)">{{result.selections.has(c)?'✓':'＋'}} {{categories[c]}}</button></div></div>
<p class="hint" v-if="[...result.counts.values()].some(n=>n>=MAX_FRESH)">Over a week? Plan a laundry stop and rewear.</p><p class="hint" v-if="full">Garment bag · Lay formalwear flat.</p><p class="hint" v-if="w&&w.rain>=50">Rain is likely · Pack a compact umbrella.</p><p class="hint" v-if="w?.source==='typical'">Weather is typical for these dates, not a forecast.</p></template></section>
<footer class="foot"><button v-if="focus && !current" class="primary" form="gapform" :disabled="!name.trim()">I have one · Add item</button><button v-else-if="focus && current" class="primary" @click="toggle">{{ packed.includes(current.id)?'Mark unpacked':'Mark as packed' }}</button><button v-else-if="estimate" class="primary" @click="estimate=false">Back to packing plan</button><button v-else class="primary" @click="emit('wardrobe')">Edit travel wardrobe <span>↗</span></button></footer></template>
