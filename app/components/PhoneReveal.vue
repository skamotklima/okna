<template>
  <a v-if="revealed" :href="phoneHref" class="phone-reveal" aria-label="Позвонить в РемДом22">
    {{ siteData.phoneDisplay }}
  </a>
  <button v-else type="button" class="phone-reveal" aria-label="Показать номер телефона" @click="reveal">
    <span aria-hidden="true">+7 (913) 220-••-••</span>
    <span class="phone-reveal-hint">Показать номер</span>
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
.phone-reveal { font: inherit; color: inherit; cursor: pointer; }
button.phone-reveal { border: 0; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; }
.phone-reveal-hint { display: block; font-size: 0.65em; line-height: 1.2; font-weight: 500; }
button.phone-reveal:focus-visible { outline: 2px solid #ffc96a; outline-offset: 4px; }
</style>
