<script setup>
import { settings, waLink } from '../data/store.js'
</script>

<template>
  <section id="contact" class="pt-28 pb-space-xl">
    <div class="max-w-3xl mx-auto px-gutter-mobile md:px-gutter text-center">
      <h1 class="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface font-extrabold tracking-tight">
        Contactez-nous
      </h1>
      <p class="font-body-md text-on-surface-variant mt-2">
        Pour une commande ou un devis, écrivez-nous sur WhatsApp ou par e-mail.
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-space-md mt-space-lg">
        <a
          :href="waLink('Bonjour EPI Electronics, je souhaite des informations.')"
          target="_blank"
          rel="noopener"
          class="flex flex-col items-center gap-2 p-space-lg rounded-2xl bg-surface-container-lowest border border-surface-container-highest/60 shadow-sm hover:border-primary transition-colors"
        >
          <span class="material-symbols-outlined text-3xl text-emerald-600">chat</span>
          <span class="font-title-md font-bold text-on-surface">WhatsApp</span>
          <span class="text-sm text-on-surface-variant">+{{ settings.contact.whatsapp.replace(/^(257)(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5') }}</span>
        </a>
        <a
          :href="`mailto:${settings.contact.email}`"
          class="flex flex-col items-center gap-2 p-space-lg rounded-2xl bg-surface-container-lowest border border-surface-container-highest/60 shadow-sm hover:border-primary transition-colors"
        >
          <span class="material-symbols-outlined text-3xl text-primary">mail</span>
          <span class="font-title-md font-bold text-on-surface">E-mail</span>
          <span class="text-sm text-on-surface-variant break-all">{{ settings.contact.email }}</span>
        </a>
      </div>
    </div>
  </section>
</template>
