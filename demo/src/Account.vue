<script setup lang="ts">
import {ref} from 'vue'
import {accountsEnabled,signIn,signOut,signUp,type User} from './cloud'
defineProps<{user:User|null,sync:''|'syncing'|'error',count:number}>()
const emit=defineEmits<{close:[]}>()
const mode=ref<'signin'|'signup'>('signin'),email=ref(''),password=ref(''),busy=ref(false),error=ref(''),info=ref('')
async function submit(){error.value='';info.value='';busy.value=true
 try{if(mode.value==='signin'){await signIn(email.value.trim(),password.value);password.value='';emit('close')}
  else if(await signUp(email.value.trim(),password.value)){info.value='Check your email and open the confirmation link, then sign in here.';mode.value='signin';password.value=''}
  else{password.value='';emit('close')}}
 catch(e){error.value=e instanceof Error?e.message:'Something went wrong. Try again.'}
 finally{busy.value=false}}
async function leave(){busy.value=true;await signOut();busy.value=false;emit('close')}
</script>
<template><section class="content"><small class="kicker">ACCOUNT</small><h1>{{ user?'Your closet.':mode==='signin'?'Sign in.':'Create an account.' }}</h1>
<template v-if="!accountsEnabled"><p class="subtext">Accounts aren’t set up on this copy of ClosetIQ. Your clothes are saved on this device only.</p></template>
<template v-else-if="user"><p class="subtext">Signed in as <b>{{ user.email }}</b>.</p>
<p aria-live="polite">{{ sync==='syncing'?'Syncing your closet…':sync==='error'?'Couldn’t reach your account. Changes will sync when the connection is back.':`${count} ${count===1?'piece':'pieces'} saved to your account.` }}</p>
<p class="hint">Your closet follows you to any phone or computer where you sign in. Signing out removes it from this device; it stays in your account.</p></template>
<form v-else id="authform" @submit.prevent="submit"><p class="subtext">Save your closet to an account and open it on any device. Clothes already on this device move into your account.</p>
<label>Email<input v-model="email" type="email" required autocomplete="email"></label>
<label>Password<input v-model="password" type="password" required minlength="6" :autocomplete="mode==='signin'?'current-password':'new-password'"></label>
<p v-if="info" class="hint" role="status">{{ info }}</p><p v-if="error" class="error" role="alert">{{ error }}</p>
<button type="button" class="textbtn" @click="mode=mode==='signin'?'signup':'signin';error=''">{{ mode==='signin'?'New here? Create an account':'Have an account? Sign in' }}</button></form></section>
<footer class="foot"><button class="textbtn" @click="emit('close')">Back</button><button v-if="accountsEnabled&&user" class="primary" :disabled="busy" @click="leave">Sign out</button><button v-else-if="accountsEnabled" class="primary" form="authform" :disabled="busy">{{ busy?'Please wait…':mode==='signin'?'Sign in':'Create account' }}</button></footer></template>
