<template>
  <a v-if="revealed" :href="phoneHref" class="phone-reveal" aria-label="Позвонить в РемДом22">
    {{ siteData.phoneDisplay }}
  </a>
  <button v-else type="button" class="phone-reveal" aria-label="Показать номер телефона" @click="reveal">
    <span class="phone-reveal-mask" aria-hidden="true">{{ siteData.phoneDisplay }}</span>
  </button>
</template>

<script setup lang="ts">
import { siteData } from "@/data";
import { reachMetrikaGoal } from "@/utils/metrika";
const revealed = useState("phone-revealed", () => false);
const phoneHref = `tel:${siteData.phone.replace(/[^+\d]/g, "")}`;
function reveal() {
  if (revealed.value) return;
  revealed.value = true;
  reachMetrikaGoal("phone_reveal");
}
</script>

<style scoped>
.phone-reveal { font-family: inherit; cursor: pointer; }
.phone-reveal.phone-link { color: #242424; }
button.phone-reveal { border: 0; display: inline-flex; align-items: center; justify-content: center; }
.phone-reveal-mask { mask-image: linear-gradient(to right, #000 25%, rgba(0,0,0,.8) 44%, rgba(0,0,0,.25) 76%, transparent 98%); -webkit-mask-image: linear-gradient(to right, #000 25%, rgba(0,0,0,.8) 44%, rgba(0,0,0,.25) 76%, transparent 98%); white-space: nowrap; }
.phone-reveal:not(.phone-link) { background: transparent; padding: 0; color: inherit; font: inherit; line-height: inherit; display: inline-flex; align-items: center; justify-content: flex-start; text-decoration: none; }
button.phone-reveal:focus-visible { outline: 2px solid #ffc96a; outline-offset: 4px; }
</style>
