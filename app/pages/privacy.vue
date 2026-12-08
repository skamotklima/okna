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
              :src="`/illustrations/photo_succ_optimized/900/${photo.src}`"
              :alt="photo.alt"
              :style="{ animationDelay: `${index * 5}s` }"
              :fetchpriority="index === 0 ? 'high' : 'low'"
              decoding="async"
              width="900"
              height="675"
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
  animation: showcase-frame 25s linear infinite;
}
.privacy-showcase img:first-child { opacity: 1; }
@keyframes showcase-frame {
  0%, 16% { opacity: 1; }
  20%, 96% { opacity: 0; }
  100% { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .privacy-showcase img { animation: none; }
}
</style>
