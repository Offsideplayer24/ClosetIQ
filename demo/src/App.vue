<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import CityCard from './CityCard.vue'
import TripForm from './TripForm.vue'
import Wardrobe from './Wardrobe.vue'
import Pack from './Pack.vue'
import Art from './Art.vue'
import {blankTrip,samplePrompt,sampleTrip,savedJacket,uid,type Item,type Trip} from './model'
import {parseTrip} from './ai'
import {getWeather,searchPlaces} from './weather'
import {drop,load,save} from './store'

// ?demo keeps the original offline walkthrough: any trip text opens the sample wedding and nothing is saved.
const demoOnly=new URLSearchParams(location.search).has('demo')
const SESSION='closetiq.session',CLOSET='closetiq.closet'
type Session={step:number,trip:Trip,answers:Record<string,boolean>,itemIds:string[],packed:string[]}

const mode=ref<'sample'|'real'>('real'),step=ref(0),draft=ref(''),busy=ref(''),tripView=ref<'card'|'form'>('card'),formNote=ref('')
const trip=ref<Trip|null>(null),answers=ref<Record<string,boolean>>({}),items=ref<Item[]>([]),packed=ref<string[]>([])
const closet=ref<Item[]>(demoOnly?[]:load<Item[]>(CLOSET,[])),sampleCloset=ref<Item[]>([savedJacket])
const saved=computed(()=>mode.value==='sample'?sampleCloset.value:closet.value)
const persist=computed(()=>!demoOnly&&mode.value==='real')
const restored=demoOnly?null:load<Session|null>(SESSION,null)
if(restored?.trip){trip.value=restored.trip;answers.value=restored.answers??{};packed.value=restored.packed??[]
 items.value=closet.value.filter(i=>restored.itemIds?.includes(i.id));step.value=Math.min(3,Math.max(0,restored.step|0))}
watch([step,trip,answers,items,packed],()=>{if(persist.value&&trip.value)save(SESSION,{step:step.value,trip:trip.value,answers:answers.value,itemIds:items.value.map(i=>i.id),packed:packed.value})},{deep:true})
watch(closet,v=>{if(!demoOnly)save(CLOSET,v)},{deep:true})

if(trip.value&&!trip.value.destination)tripView.value='form'
if(trip.value&&trip.value.weather==null)queueMicrotask(()=>loadWeather())
const unanswered=computed(()=>!!trip.value?.events.some(e=>e.optional&&answers.value[e.id]===undefined))
let weatherRun=0
async function loadWeather(){const t=trip.value,run=++weatherRun;if(!t||t.weather?.source==='sample')return
 if(!t.place){t.weather=null;return}
 t.weather=undefined
 try{const w=await getWeather(t.place,t.start,t.end);if(run===weatherRun&&trip.value===t)t.weather=w}
 catch{if(run===weatherRun&&trip.value===t)t.weather=null}}
function clearTrip(){answers.value={};items.value=[];packed.value=[];formNote.value=''}
function startSample(){mode.value='sample';clearTrip();sampleCloset.value=[savedJacket];trip.value=sampleTrip();tripView.value='card';step.value=1}
function startForm(note=''){mode.value='real';clearTrip();trip.value=blankTrip();formNote.value=note;tripView.value='form';step.value=1}
async function send(text:string){text=text.trim();if(!text||busy.value)return
 if(demoOnly){draft.value=text;startSample();return}
 busy.value='Reading your trip…'
 const parsed=await parseTrip(text)
 if(!parsed){busy.value='';startForm('We couldn’t read that automatically. Add the details below.');return}
 let place
 try{place=(await searchPlaces(parsed.destination))[0]}catch{/* offline */}
 busy.value=''
 mode.value='real';clearTrip()
 trip.value={...parsed,place,destination:place?.name??parsed.destination,events:parsed.events.map(e=>({...e,id:uid()}))}
 draft.value='';step.value=1
 if(place){tripView.value='card';loadWeather()}else{tripView.value='form';formNote.value='Check the destination, then save.'}}
function saveTrip(t:Trip){const keep=new Set(t.events.map(e=>e.id))
 answers.value=Object.fromEntries(Object.entries(answers.value).filter(([id])=>keep.has(id)))
 trip.value=t;tripView.value='card';formNote.value='';loadWeather()}
function reset(){if(persist.value)drop(SESSION);step.value=0;draft.value='';trip.value=null;clearTrip();mode.value='real'}
function update(next:Item[]){items.value=next;packed.value=packed.value.filter(id=>next.some(i=>i.id===id))
 if(mode.value==='real'){const byId=new Map(closet.value.map(i=>[i.id,i]));for(const i of next)byId.set(i.id,i);closet.value=[...byId.values()]}}
function forget(id:string){closet.value=closet.value.filter(i=>i.id!==id);update(items.value.filter(i=>i.id!==id))}
function back(){if(step.value===1&&tripView.value==='form'&&trip.value?.destination)tripView.value='card';else step.value--}
</script>
<template><main class="phone">
<header><button v-if="step" class="icon" aria-label="Previous step" @click="back">‹</button><span v-else class="brandmark">✳</span><b class="brand">Closet<span>IQ</span></b><button v-if="step" class="reset" @click="reset">Start over</button><span v-else-if="demoOnly" class="demo">Offline demo</span></header>
<div class="progress" aria-label="Trip progress"><i v-for="n in 4" :class="{active:n<=step+1}"></i></div>
<template v-if="!step"><section class="content greeting"><div class="heroart"><Art kind="bag"/></div><small class="kicker">TRIP CHAT</small><h1>Where to?</h1><div class="bubble">Tell me where you’re headed and what’s on your calendar. Let’s pack for it.</div>
<button class="suggestion" @click="demoOnly?send(samplePrompt):startSample()"><small>TRY THIS TRIP <span>↗</span></small>{{ samplePrompt }}</button></section>
<form class="foot" @submit.prevent="send(draft)"><label class="composer"><textarea aria-label="Describe your trip" rows="1" placeholder="Describe your trip…" v-model="draft" :disabled="!!busy" @keydown.enter.exact.prevent="send(draft)"></textarea><button aria-label="Send trip" :disabled="!draft.trim()||!!busy">↑</button></label>
<small v-if="demoOnly" class="note">Demo itinerary · New York wedding weekend</small><small v-else-if="busy" class="note" role="status">{{ busy }}</small><button v-else type="button" class="textbtn note" @click="startForm()">Plan with a form instead</button></form></template>
<template v-else-if="step===1&&trip"><section class="content"><TripForm v-if="tripView==='form'" :key="trip.start+trip.destination" :trip="trip" :note="formNote" @save="saveTrip"/><CityCard v-else :trip="trip" :answers="answers" :editable="mode==='real'" @choose="(id,v)=>answers={...answers,[id]:v}" @edit="tripView='form'"/></section>
<footer class="foot"><button v-if="tripView==='form'" class="primary" form="tripform">Save trip details <span>→</span></button><button v-else class="primary" :disabled="unanswered" @click="step=2">Confirm trip <span>→</span></button></footer></template>
<Wardrobe v-else-if="step===2" :items="items" :saved="saved" :sample="mode==='sample'" @update="update" @forget="forget" @next="step=3"/>
<Pack v-else-if="trip" :trip="trip" :answers="answers" :items="items" :packed="packed" @update="update" @packed="packed=$event" @wardrobe="step=2"/>
</main></template>
