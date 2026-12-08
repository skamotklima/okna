<template>
  <div class="site-shell">
    <SiteHeader />

    <main class="inner-page">
      <section class="section-offset">
        <div class="container page-hero">
          <div>
            <p class="eyebrow">Документы</p>
            <h1>Политика конфиденциальности</h1>
            <p class="page-lead">
              Настоящая политика описывает, как мы обрабатываем данные,
              оставленные пользователями на сайте
            </p>
            <p>
              Оператор персональных данных — {{ siteData.requisites.fullName }},
              ИНН {{ siteData.requisites.inn }}, ОГРНИП {{ siteData.requisites.ogrnip }}.
              По вопросам обработки данных:
              <a :href="`mailto:${siteData.email}`">{{ siteData.email }}</a>.
            </p>
          </div>
          <div class="privacy-showcase" aria-label="Фотографии готовых работ РемДом22">
            <img
              v-for="(photo, index) in showcasePhotos"
              :key="photo.src"
              :src="`/illustrations/photo_succ_optimized/1400/${photo.src}`"
              :alt="photo.alt"
              :class="{ 'is-active': index === activePhoto, 'is-previous': index === previousPhoto }"
              :ref="(element) => { if (element) photoElements[index] = element as HTMLImageElement; }"
              :fetchpriority="index === 0 ? 'high' : 'low'"
              decoding="async"
              width="1400"
              height="1050"
            />
          </div>
        </div>
      </section>

      <section class="section-offset">
        <div class="container privacy-grid">
          <article
            v-for="section in privacyPolicySections"
            :key="section.title"
            class="privacy-card"
          >
            <h2>{{ section.title }}</h2>
            <p>{{ section.text }}</p>
          </article>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { privacyPolicySections, siteData } from "@/data";

const activePhoto = ref(0);
const previousPhoto = ref(-1);
const photoElements: HTMLImageElement[] = [];
let photoTimer: ReturnType<typeof setTimeout> | undefined;
let disposed = false;
async function advancePhoto() {
  const next = (activePhoto.value + 1) % showcasePhotos.length;
  try {
    await photoElements[next]?.decode();
    if (!disposed && photoElements[next]?.naturalWidth) {
      previousPhoto.value = activePhoto.value;
      activePhoto.value = next;
    }
  } catch { /* Keep the current image visible if the next one cannot load. */ }
  if (!disposed) photoTimer = setTimeout(advancePhoto, 6500);
}
onMounted(() => { photoTimer = setTimeout(advancePhoto, 6500); });
onBeforeUnmount(() => { disposed = true; clearTimeout(photoTimer); });

const showcasePhotos = [
  { src: "collection-03/v2-05.jpg", alt: "Готовый интерьер кафе с деревянной мебелью" },
  { src: "collection-04/v2-02.jpg", alt: "Спальня с черным встроенным шкафом" },
  { src: "collection-05/v2-02.jpg", alt: "Кухня с островом после ремонта" },
  { src: "collection-06/v2-06.jpg", alt: "Ванная комната с отделкой под камень" },
  { src: "collection-06/v2-01.jpg", alt: "Светлая деревянная лестница" },
];

const pageTitle = "Политика конфиденциальности | remdom22.ru";
const pageDescription =
  "Информация об обработке персональных данных пользователей сайта remdom22.ru.";

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogType: "website",
  ogUrl: `${siteData.siteUrl}/privacy`,
});

useHead({
  link: [{ rel: "canonical", href: `${siteData.siteUrl}/privacy` }],
});
</script>

<style scoped>
.privacy-showcase {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--card);
}
.privacy-showcase img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  z-index: 0;
  transition: opacity 1.8s ease-in-out;
}
.privacy-showcase img.is-previous {
  opacity: 1;
  z-index: 1;
  transition: none;
}
.privacy-showcase img.is-active {
  opacity: 1;
  z-index: 2;
}
@media (prefers-reduced-motion: reduce) {
  .privacy-showcase img { transition: none; }
}
</style>
