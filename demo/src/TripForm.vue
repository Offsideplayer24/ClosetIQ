<script setup lang="ts">
import {computed,ref,watch,onUnmounted} from 'vue'
import {dressCodes,MAX_NIGHTS,nightsBetween,toDate,tripDays,tripInput,uid,type Place,type Trip,type TripEvent} from './model'
import {placeLabel,searchPlaces} from './weather'
const props=defineProps<{trip:Trip,note?:string,draft?:string}>(),emit=defineEmits<{save:[Trip]}>()
const initial=tripInput(props.draft ?? '')
const notes=ref(props.trip.notes ?? initial.notes ?? '')
const query=ref(props.trip.place?.name ?? (props.trip.destination || initial.destination)),place=ref<Place|undefined>(props.trip.place)
const title=ref(props.trip.title),start=ref(props.trip.start),end=ref(props.trip.end)
const events=ref<TripEvent[]>(props.trip.events.map(e=>({...e})))
const suggestions=ref<Place[]>([]),error=ref(''),busy=ref(false)
const days=computed(()=>start.value&&end.value&&end.value>=start.value?tripDays({start:start.value,end:end.value}):[])
const dayName=(d:string)=>toDate(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
let timer:ReturnType<typeof setTimeout>|undefined
onUnmounted(()=>clearTimeout(timer))
watch(query,q=>{clearTimeout(timer);suggestions.value=[];if(place.value)return
 timer=setTimeout(async()=>{
   try{const matches=await searchPlaces(q);if(query.value===q&&!place.value)suggestions.value=matches}
   catch{/* Offline entry still works. */}
 },350)},{immediate:!place.value&&!!query.value})
function choose(p:Place){place.value=p;query.value=p.name;suggestions.value=[]}
function addEvent(){events.value.push({id:uid(),title:'',date:days.value[0]??start.value,dress:'casual'})}
function validDates(){
 if(!start.value||!end.value||end.value<start.value){error.value='The return date must be on or after the leaving date.';return}
 if(nightsBetween(start.value,end.value)>MAX_NIGHTS){error.value=`Trips can be up to ${MAX_NIGHTS} nights.`;return}
 const conflict=events.value.find(e=>!days.value.includes(e.date))
 if(conflict){
   document.getElementById('day-'+conflict.id)?.focus()
   return false
 }
 return true
}
async function submit(){error.value=''
 if(busy.value||!validDates())return
 const destination=query.value.trim()
 if(!destination){error.value='Enter a city or town.';return}
 let p=place.value
 if(!p){busy.value=true
  try{p=(await searchPlaces(destination))[0]
   if(!p){error.value='We couldn’t find that destination. Check the spelling or pick one from the list.';return}}
  catch{/* offline: keep the typed name, skip weather */}
  finally{busy.value=false}}
 if(destination!==query.value.trim()||!validDates())return
 emit('save',{destination:p?.name??destination,place:p,notes:notes.value.trim()||undefined,title:title.value.trim(),start:start.value,end:end.value,
  events:events.value.filter(e=>e.title.trim()).map(e=>({...e,title:e.title.trim()}))})}
</script>
<template><form id="tripform" class="tripform" @submit.prevent="submit"><small class="kicker">TRIP DETAILS</small><h1>Plan your trip.</h1>
<p v-if="note" class="hint" role="status">{{ note }}</p>
<label v-if="initial.notes || trip.notes">Trip notes<textarea rows="2" v-model="notes"></textarea></label>
<label>Destination<input v-model="query" required autocomplete="off" placeholder="City or town" @input="place=undefined"></label>
<div v-if="suggestions.length&&!place" class="suggest"><button v-for="p in suggestions" :key="p.lat+','+p.lon" type="button" @click="choose(p)">{{ placeLabel(p) }}</button></div>
<p v-if="place" class="hint picked">✓ {{ placeLabel(place) }}</p>
<label>Trip name<input v-model="title" maxlength="40" placeholder="e.g. Wedding weekend"></label>
<div class="twocol"><label>Leave<input v-model="start" type="date" required></label><label>Return<input v-model="end" type="date" :min="start" required></label></div>
<h3 class="sectitle">Events <small>{{ events.length }}</small></h3>
<p class="hint">Travel days are added for you. Add dinners, meetings, ceremonies or activities that need different clothes.</p>
<fieldset v-for="(e,i) in events" :key="e.id" class="eventrow"><legend>Event {{ i+1 }}</legend>
<label>Name<input v-model="e.title" required maxlength="60" placeholder="e.g. Team dinner"></label>
<p class="error" role="alert" v-if="!days.includes(e.date)" :id="'error-'+e.id">
  {{ e.date ? dayName(e.date) + ' is outside this trip.' : 'This event needs a date.' }} Choose a new day or remove the event.
</p>
<div class="twocol"><label>Day<select v-model="e.date" :id="'day-'+e.id" :aria-invalid="!days.includes(e.date)" :aria-describedby="!days.includes(e.date)?'error-'+e.id:undefined">
<option v-if="!days.includes(e.date)" :value="e.date" disabled>Choose a day</option>
<option v-for="d in days" :key="d" :value="d">{{ dayName(d) }}</option></select></label>
<label>Dress code<select v-model="e.dress"><option v-for="(name,k) in dressCodes" :key="k" :value="k">{{ name }}</option></select></label></div>
<label class="check"><input v-model="e.optional" type="checkbox"> Not sure I’ll go yet</label>
<button type="button" class="textbtn" @click="events.splice(i,1)">Remove event</button></fieldset>
<button type="button" class="addevent" @click="addEvent">＋ Add event</button>
<p v-if="busy" class="hint" role="status">Looking up the destination…</p>
<p v-if="error" class="error" role="alert">{{ error }}</p></form></template>
<style scoped>
textarea{display:block;width:100%;padding:10px;border:1px solid #b7c5b8;border-radius:9px;margin-top:5px;resize:vertical}
select[aria-invalid=true]{border-color:#9b3b2a}
</style>
