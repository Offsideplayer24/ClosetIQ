<script setup lang="ts">
import {ref,computed} from 'vue'
import Art from './Art.vue'
import samplePhoto from './sample.jpg?inline'
import {categories,sampleItems,uid,type Item} from './model'
import {recognizeClothes} from './ai'
import {shrink} from './store'
const props=defineProps<{items:Item[],saved:Item[],sample:boolean}>(),emit=defineEmits<{update:[Item[]],forget:[string],next:[]}>()
const view=ref<'list'|'photo'|'edit'|'saved'>('list'),fromPhoto=ref(false)
const photo=ref(samplePhoto),photoAlt=ref('A sage T-shirt and navy trousers'),status=ref('Sample recognition · Tap an item to edit.'),reading=ref(false),uploadError=ref('')
const drafts=ref<Item[]>(sampleItems.map(i=>({...i})))
const pending=computed(()=>drafts.value.filter(i=>!props.items.some(e=>e.id===i.id)))
const entry=ref<Item>({id:'',name:'',category:'shirt'})
const inTrip=(id:string)=>props.items.some(i=>i.id===id)
function edit(i?:Item,from=false){fromPhoto.value=from;entry.value=i?{...i}:{id:uid(),name:'',category:'shirt'};view.value='edit'}
function save(){const data={...entry.value,name:entry.value.name.trim()};if(!data.name)return
if(fromPhoto.value){drafts.value=drafts.value.map(i=>i.id===data.id?data:i);view.value='photo';return}
emit('update',inTrip(data.id)?props.items.map(i=>i.id===data.id?data:i):[...props.items,data]);view.value='list'}
function confirm(){emit('update',[...props.items,...pending.value]);view.value='list'}
function openSample(){photo.value=samplePhoto;photoAlt.value='A sage T-shirt and navy trousers';status.value='Sample recognition · Tap an item to edit.';view.value='photo'}
async function upload(ev:Event){const input=ev.target as HTMLInputElement,file=input.files?.[0];input.value='';uploadError.value='';if(!file)return
 let big:string,thumb:string
 try{[big,thumb]=await Promise.all([shrink(file,1024),shrink(file,160,.7)])}catch{uploadError.value='That file could not be opened as a photo. Try a JPEG or PNG.';return}
 photo.value=big;photoAlt.value='Your uploaded photo';drafts.value=[];view.value='photo';reading.value=true;status.value='Recognizing clothes…'
 const found=await recognizeClothes(big);reading.value=false
 drafts.value=found?.length?found.map(f=>({id:uid(),name:f.name,category:f.category,photo:thumb})):[{id:uid(),name:'',category:'shirt',photo:thumb}]
 status.value=found?.length?'Recognized · Tap an item to fix its name or category.':found?'No clothes recognized · Tap the item to name it.':'Automatic recognition is unavailable · Tap the item to name it.'}
</script>
<template><section class="content"><small class="kicker">TRAVEL WARDROBE</small><h1>{{ {list:'Your clothes.',photo:'Photo review.',edit:'Item details.',saved:'Saved clothes.'}[view] }}</h1>
<template v-if="view==='list'"><p class="subtext">Start with the pieces you might bring.</p>
<button v-if="sample" class="photoentry" @click="openSample"><img :src="samplePhoto" alt=""><span><b>Use sample photo</b><small>T-shirt & trousers</small></span><i>↗</i></button>
<label v-else class="photoentry upload"><input type="file" accept="image/*" @change="upload"><span class="camera" aria-hidden="true">📷</span><span><b>Take or upload a photo</b><small>We’ll suggest names and categories</small></span><i>↗</i></label>
<p v-if="uploadError" class="error" role="alert">{{ uploadError }}</p><div class="pair"><button @click="edit()">＋ Add manually</button><button @click="view='saved'">Saved clothes</button></div>
<h3 class="sectitle">Packing for this trip <small>{{ items.length }}</small></h3><p v-if="!items.length" class="hint">Clothes you add or pick from Saved clothes will appear here.</p><button class="row" v-for="i in items" :key="i.id" @click="edit(i)"><img v-if="i.photo" class="thumb" :src="i.photo" alt=""><Art v-else :kind="i.category"/><b>{{ i.name }}</b><small>Edit</small></button></template>
<template v-else-if="view==='photo'"><img class="reviewphoto" :src="photo" :alt="photoAlt"><p class="subtext" aria-live="polite">{{ status }}</p><button class="row" v-for="i in pending" :key="i.id" @click="edit(i,true)"><Art :kind="i.category"/><b>{{ i.name||'Unnamed item' }}</b><small>Edit</small></button><p v-if="!pending.length&&!reading">{{ sample?'Both photo items are already added.':'All items from this photo are added.' }}</p></template>
<form v-else-if="view==='edit'" id="itemform" @submit.prevent="save"><label>Item name<input required v-model="entry.name" placeholder="e.g. Oxford shirt"></label><label>Category<select v-model="entry.category"><option v-for="(name,k) in categories" :key="k" :value="k">{{ name }}</option></select></label><button v-if="!fromPhoto && inTrip(entry.id)" type="button" class="textbtn" @click="emit('update',items.filter(i=>i.id!==entry.id));view='list'">Remove from trip</button></form>
<template v-else><p class="subtext">Clothes you’ve saved before. Tap one to pack it for this trip.</p><p v-if="!saved.length" class="hint">Clothes you add are saved here for your next trip.</p><div v-for="i in saved" :key="i.id" class="saverow"><button class="row" :disabled="inTrip(i.id)" @click="emit('update',[...items,i]);view='list'"><img v-if="i.photo" class="thumb" :src="i.photo" alt=""><Art v-else :kind="i.category"/><b>{{ i.name }}</b><small>{{ inTrip(i.id)?'Added':'Add' }}</small></button><button v-if="!sample" class="textbtn" :aria-label="'Delete '+i.name+' from saved clothes'" @click="emit('forget',i.id)">Delete</button></div></template></section>
<footer class="foot"><button v-if="view!=='list'" class="textbtn" @click="view=view==='edit'&&fromPhoto?'photo':'list'">Back</button><button v-if="view==='list'" class="primary" @click="emit('next')">View packing plan <span>→</span></button><button v-if="view==='photo'&&pending.length" class="primary" :disabled="pending.some(i=>!i.name)" @click="confirm">Confirm {{pending.length}} {{ pending.length===1?'item':'items' }}</button><button v-if="view==='edit'" class="primary" form="itemform" :disabled="!entry.name.trim()">Save item</button></footer></template>
