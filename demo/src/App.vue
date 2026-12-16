<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import CityCard from './CityCard.vue'
import TripForm from './TripForm.vue'
import Wardrobe from './Wardrobe.vue'
import Pack from './Pack.vue'
import Art from './Art.vue'
import Account from './Account.vue'
import {blankTrip,samplePrompt,sampleTrip,savedJacket,uid,type Item,type Trip} from './model'
import {parseTrip} from './ai'
import {getWeather,searchPlaces} from './weather'
import {drop,load,save} from './store'
import {accountsEnabled,deleteItems,fetchCloset,onUserChange,upsertItems,type User} from './cloud'

// ?demo keeps the original offline walkthrough: any trip text opens the sample wedding and nothing is saved.
const demoOnly=new URLSearchParams(location.search).has('demo')
const SESSION='closetiq.session',CLOSET='closetiq.closet'
type Session={step:number,trip:Trip,answers:Record<string,boolean>,itemIds:string[],packed:string[]}

const resetDialog=ref<HTMLDialogElement>()
const pack=ref<InstanceType<typeof Pack>>()
const mode=ref<'sample'|'real'>('real'),step=ref(0),draft=ref(''),busy=ref(''),tripView=ref<'card'|'form'>('card'),formNote=ref('')
const trip=ref<Trip|null>(null),answers=ref<Record<string,boolean>>({}),items=ref<Item[]>([]),packed=ref<string[]>([])
const closet=ref<Item[]>(demoOnly?[]:load<Item[]>(CLOSET,[])),sampleCloset=ref<Item[]>([savedJacket])
const saved=computed(()=>mode.value==='sample'?sampleCloset.value:closet.value)
const persist=computed(()=>!demoOnly&&mode.value==='real')
const restored=demoOnly?null:load<Session|null>(SESSION,null)
if(restored?.trip){trip.value=restored.trip;answers.value=restored.answers??{};packed.value=restored.packed??[]
 const byId=new Map(closet.value.map(item=>[item.id,item]))
 items.value=(restored.itemIds??[]).flatMap(id=>byId.get(id)??[])
 step.value=Math.min(3,Math.max(0,restored.step|0))}
watch([step,trip,answers,items,packed],()=>{if(persist.value&&trip.value)save(SESSION,{step:step.value,trip:trip.value,answers:answers.value,itemIds:items.value.map(i=>i.id),packed:packed.value})},{deep:true})
watch(closet,v=>{if(!demoOnly)save(CLOSET,v)},{deep:true})

// Accounts: the closet is cached on the device and mirrored to the signed-in user's rows.
const showAccount=ref(false),user=ref<User|null>(null),sync=ref<''|'syncing'|'error'>('')
let synced=new Map<string,string>(),attached=false,pushing=false
const fingerprint=(i:Item)=>JSON.stringify([i.name,i.category,i.photo??null])
async function pushChanges(){const u=user.value;if(!u||!attached||pushing)return
 const now=new Map(closet.value.map(i=>[i.id,i]))
 const changed=closet.value.filter(i=>synced.get(i.id)!==fingerprint(i)),removed=[...synced.keys()].filter(id=>!now.has(id))
 if(!changed.length&&!removed.length){if(sync.value!=='syncing')sync.value='';return}
 pushing=true;sync.value='syncing'
 try{if(changed.length)await upsertItems(u.id,changed);if(removed.length)await deleteItems(u.id,removed)
  changed.forEach(i=>synced.set(i.id,fingerprint(i)));removed.forEach(id=>synced.delete(id));sync.value=''}
 catch{sync.value='error'}
 finally{pushing=false}
 const ids=new Set(closet.value.map(i=>i.id))
 if(sync.value===''&&(closet.value.some(i=>synced.get(i.id)!==fingerprint(i))||[...synced.keys()].some(id=>!ids.has(id))))pushChanges()}
async function attach(u:User){user.value=u;attached=false;sync.value='syncing'
 try{const remote=await fetchCloset();if(user.value?.id!==u.id)return
  synced=new Map(remote.map(i=>[i.id,fingerprint(i)]))
  const byId=new Map(remote.map(i=>[i.id,i]));for(const i of closet.value)if(!byId.has(i.id))byId.set(i.id,i)
  closet.value=[...byId.values()];attached=true;sync.value='';pushChanges()}
 catch{if(user.value?.id===u.id)sync.value='error'}}
function detach(){user.value=null;attached=false;synced=new Map();sync.value=''
 closet.value=[];if(mode.value==='real')reset()}
if(accountsEnabled&&!demoOnly){onUserChange(u=>{if(u&&u.id!==user.value?.id)attach(u);else if(!u&&user.value)detach()})
 window.addEventListener('online',()=>{if(user.value&&!attached)attach(user.value);else pushChanges()})}
watch(closet,()=>pushChanges(),{deep:true})

if(trip.value&&!trip.value.destination)tripView.value='form'
if(trip.value&&trip.value.weather==null)queueMicrotask(()=>loadWeather())
const unanswered=computed(()=>!!trip.value?.events.some(e=>e.optional&&answers.value[e.id]===undefined))
let weatherRun=0
async function loadWeather(retry=false){
 const t=trip.value,run=++weatherRun
 if(!t||t.weather?.source==='sample')return
 const active=()=>run===weatherRun&&trip.value===t
 t.weather=undefined
 try{
   if(retry&&!t.place){
     const [place]=await searchPlaces(t.destination)
     if(!active())return
     t.place=place
   }
   if(!t.place){t.weather=null;return}
   const weather=await getWeather(t.place,t.start,t.end)
   if(active())t.weather=weather
 }catch{if(active())t.weather=null}
}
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
function saveTrip(t:Trip){draft.value='';const keep=new Set(t.events.map(e=>e.id))
 answers.value=Object.fromEntries(Object.entries(answers.value).filter(([id])=>keep.has(id)))
 trip.value=t;tripView.value='card';formNote.value='';loadWeather()}
function reset(){resetDialog.value?.close();showAccount.value=false;if(persist.value)drop(SESSION);step.value=0;draft.value='';trip.value=null;clearTrip();mode.value='real'}
function update(next:Item[]){items.value=next;packed.value=packed.value.filter(id=>next.some(i=>i.id===id))
 if(mode.value==='real'){const byId=new Map(closet.value.map(i=>[i.id,i]));for(const i of next)byId.set(i.id,i);closet.value=[...byId.values()]}}
function forget(id:string){closet.value=closet.value.filter(i=>i.id!==id);update(items.value.filter(i=>i.id!==id))}
function back(){if(showAccount.value){showAccount.value=false;return}
 if(pack.value?.back())return
 if(step.value===1&&tripView.value==='form'&&trip.value?.destination)tripView.value='card';else step.value--}
</script>
<template><main class="phone">
<header><button v-if="step" class="icon" aria-label="Previous step" @click="back">‹</button><span v-else class="brandmark">✳</span><b class="brand">Closet<span>IQ</span></b><button v-if="!demoOnly" class="account" :class="{signedin:user}" :aria-label="user?'Account: '+user.email:'Sign in'" @click="showAccount=!showAccount">{{ user?user.email.slice(0,1).toUpperCase():'Sign in' }}</button><button v-if="step" class="reset" @click="resetDialog?.showModal()">Start over</button><span v-else-if="demoOnly" class="demo">Offline demo</span></header>
<dialog ref="resetDialog" aria-labelledby="reset-title" aria-describedby="reset-info">
  <h2 id="reset-title">Start over?</h2>
  <p id="reset-info">This clears your current trip and packing progress. {{ mode==='sample' ? 'The sample wardrobe will reset.' : 'Your saved clothes will stay in your closet.' }}</p>
  <div class="pair">
    <button autofocus @click="resetDialog?.close()">Keep trip</button>
    <button class="confirm-reset" @click="reset">Clear trip</button>
  </div>
</dialog>
<div class="progress" aria-label="Trip progress"><i v-for="n in 4" :class="{active:n<=step+1}"></i></div>
<Account v-if="showAccount" :user="user" :sync="sync" :count="closet.length" @close="showAccount=false"/>
<template v-else-if="!step"><section class="content greeting"><div class="heroart"><Art kind="bag"/></div><small class="kicker">TRIP CHAT</small><h1>Where to?</h1><p class="subtext lead">Enter your destination to start planning what to pack.</p><div class="bubble">Tell me where you’re headed and what’s on your calendar. Let’s pack for it.</div>
<button class="suggestion" @click="demoOnly?send(samplePrompt):startSample()"><small>TRY THIS TRIP <span>↗</span></small>{{ samplePrompt }}</button></section>
<form class="foot" @submit.prevent="send(draft)"><button type="button" class="primary" :disabled="!!busy" @click="demoOnly?send(samplePrompt):startForm()">Start Planning a Trip <span>→</span></button><label class="composer"><textarea aria-label="Describe your trip" rows="1" placeholder="Describe your trip…" v-model="draft" :disabled="!!busy" @keydown.enter.exact.prevent="send(draft)"></textarea><button aria-label="Send trip" :disabled="!draft.trim()||!!busy">↑</button></label>
<small v-if="demoOnly" class="note">Demo itinerary · New York wedding weekend</small><small v-else-if="busy" class="note" role="status">{{ busy }}</small><small v-else class="note">Use the button for the form or ↑ to read a trip description.</small></form></template>
<template v-else-if="step===1&&trip"><section class="content"><TripForm v-if="tripView==='form'" :key="trip.start+trip.destination" :trip="trip" :draft="trip.destination ? '' : draft" :note="formNote" @save="saveTrip"/><CityCard v-else :trip="trip" :answers="answers" :editable="mode==='real'" @choose="(id,v)=>answers={...answers,[id]:v}" @edit="tripView='form'"/></section>
<footer class="foot"><button v-if="tripView==='form'" class="primary" form="tripform">Save trip details <span>→</span></button><button v-else class="primary" :disabled="unanswered" @click="step=2">Confirm trip <span>→</span></button></footer></template>
<Wardrobe v-else-if="step===2" :items="items" :saved="saved" :sample="mode==='sample'" @update="update" @forget="forget" @next="step=3"/>
<Pack v-else-if="trip" ref="pack" @retry="loadWeather(true)" :trip="trip" :answers="answers" :items="items" :packed="packed" @update="update" @packed="packed=$event" @wardrobe="step=2"/>
</main></template>
<style scoped>
dialog{width:min(340px,90vw);border:1px solid #bdcbbd;background:#fcfaf3;color:inherit;border-radius:18px;padding:22px}
dialog::backdrop{background:#172d26a6}
dialog p{margin:12px 0 20px;font-size:15px}
dialog .pair{margin:0}
dialog button{min-height:44px;font-weight:bold}
.confirm-reset{background:#923c29;border-color:#923c29;color:#fff}
</style>
