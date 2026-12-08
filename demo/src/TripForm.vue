<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {dressCodes,MAX_NIGHTS,nightsBetween,toDate,tripDays,uid,type Place,type Trip,type TripEvent} from './model'
import {placeLabel,searchPlaces} from './weather'
const props=defineProps<{trip:Trip,note?:string}>(),emit=defineEmits<{save:[Trip]}>()
const query=ref(props.trip.place?.name??props.trip.destination),place=ref<Place|undefined>(props.trip.place)
const title=ref(props.trip.title),start=ref(props.trip.start),end=ref(props.trip.end)
const events=ref<TripEvent[]>(props.trip.events.map(e=>({...e})))
const suggestions=ref<Place[]>([]),error=ref(''),busy=ref(false)
const days=computed(()=>start.value&&end.value&&end.value>=start.value?tripDays({start:start.value,end:end.value}):[])
const dayName=(d:string)=>toDate(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
let timer:ReturnType<typeof setTimeout>|undefined
watch(query,q=>{clearTimeout(timer);if(place.value)return
 timer=setTimeout(async()=>{try{suggestions.value=await searchPlaces(q)}catch{suggestions.value=[]}},350)},{immediate:!props.trip.place&&!!props.trip.destination})
function choose(p:Place){place.value=p;query.value=p.name;suggestions.value=[]}
function addEvent(){events.value.push({id:uid(),title:'',date:days.value[0]??start.value,dress:'casual'})}
async function submit(){error.value=''
 if(!start.value||!end.value||end.value<start.value){error.value='The return date must be on or after the leaving date.';return}
 if(nightsBetween(start.value,end.value)>MAX_NIGHTS){error.value=`Trips can be up to ${MAX_NIGHTS} nights.`;return}
 let p=place.value
 if(!p){busy.value=true
  try{p=(await searchPlaces(query.value))[0]
   if(!p){error.value='We couldn’t find that destination. Check the spelling or pick one from the list.';return}}
  catch{/* offline: keep the typed name, skip weather */}
  finally{busy.value=false}}
 const ds=days.value
 emit('save',{destination:p?.name??query.value.trim(),place:p,title:title.value.trim(),start:start.value,end:end.value,
  events:events.value.filter(e=>e.title.trim()).map(e=>({...e,title:e.title.trim(),date:ds.includes(e.date)?e.date:ds[0]}))})}
</script>
<template><form id="tripform" class="tripform" @submit.prevent="submit"><small class="kicker">TRIP DETAILS</small><h1>Plan your trip.</h1>
<p v-if="note" class="hint" role="status">{{ note }}</p>
<label>Destination<input v-model="query" required autocomplete="off" placeholder="City or town" @input="place=undefined"></label>
<div v-if="suggestions.length&&!place" class="suggest"><button v-for="p in suggestions" :key="p.lat+','+p.lon" type="button" @click="choose(p)">{{ placeLabel(p) }}</button></div>
<p v-if="place" class="hint picked">✓ {{ placeLabel(place) }}</p>
<label>Trip name<input v-model="title" maxlength="40" placeholder="e.g. Wedding weekend"></label>
<div class="twocol"><label>Leave<input v-model="start" type="date" required></label><label>Return<input v-model="end" type="date" :min="start" required></label></div>
<h3 class="sectitle">Events <small>{{ events.length }}</small></h3>
<p class="hint">Travel days are added for you. Add dinners, meetings, ceremonies or activities that need different clothes.</p>
<fieldset v-for="(e,i) in events" :key="e.id" class="eventrow"><legend>Event {{ i+1 }}</legend>
<label>Name<input v-model="e.title" required maxlength="60" placeholder="e.g. Team dinner"></label>
<div class="twocol"><label>Day<select v-model="e.date"><option v-for="d in days" :key="d" :value="d">{{ dayName(d) }}</option></select></label>
<label>Dress code<select v-model="e.dress"><option v-for="(name,k) in dressCodes" :key="k" :value="k">{{ name }}</option></select></label></div>
<label class="check"><input v-model="e.optional" type="checkbox"> Not sure I’ll go yet</label>
<button type="button" class="textbtn" @click="events.splice(i,1)">Remove event</button></fieldset>
<button type="button" class="addevent" @click="addEvent">＋ Add event</button>
<p v-if="busy" class="hint" role="status">Looking up the destination…</p>
<p v-if="error" class="error" role="alert">{{ error }}</p></form></template>
