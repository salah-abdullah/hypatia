<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="app-btn"
    :class="[
      `app-btn--${variant}`,
      `app-btn--${size}`,
      { 'app-btn--icon': icon, 'app-btn--fab': fab, 'app-btn--block': block, 'app-btn--loading': loading },
    ]"
  >
    <span v-if="loading" class="app-btn__spinner" aria-hidden="true"></span>
    <slot />
  </button>
</template>

<script setup lang="ts">
/**
 * Global button used across the whole app (registered in main.ts, so no import needed).
 *
 *   <AppButton>Save</AppButton>                                  primary / md
 *   <AppButton variant="secondary" size="sm">Add</AppButton>
 *   <AppButton variant="ghost" @click="close">Cancel</AppButton>
 *   <AppButton variant="danger-subtle" icon title="Remove"><svg/></AppButton>
 *   <AppButton fab class="my-position"><svg/></AppButton>       round floating action button
 *
 * All native attributes / listeners (id, title, @click, aria-*) fall through to the <button>.
 */
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'subtle' | 'danger' | 'danger-subtle';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  /** Square button for a single icon */
  icon?: boolean;
  /** Large round floating action button */
  fab?: boolean;
  block?: boolean;
  loading?: boolean;
  disabled?: boolean;
}>(), { variant: 'primary', size: 'md', type: 'button' });
</script>

<style scoped>
.app-btn {
  --btn-h: 44px;
  --btn-px: 1.4rem;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: var(--btn-h);
  padding: 0 var(--btn-px);
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 0.85rem;
  cursor: pointer;
  user-select: none;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}
.app-btn:active:not(:disabled) { transform: scale(0.96); }
.app-btn:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.4); }
.app-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* Sizes */
.app-btn--sm { --btn-h: 36px; --btn-px: 1rem; font-size: 0.85rem; border-radius: 0.7rem; }
.app-btn--lg { --btn-h: 52px; --btn-px: 1.8rem; font-size: 1.05rem; border-radius: 1rem; }

/* Icon-only (square) */
.app-btn--icon { width: var(--btn-h); padding: 0; flex-shrink: 0; }
.app-btn--icon :slotted(svg) { width: 1.25rem; height: 1.25rem; }
.app-btn--sm.app-btn--icon :slotted(svg) { width: 1.1rem; height: 1.1rem; }

/* Floating action button */
.app-btn--fab {
  --btn-h: 56px;
  width: 56px;
  padding: 0;
  border-radius: 50%;
}
.app-btn--fab :slotted(svg) { width: 1.5rem; height: 1.5rem; }
.app-btn--fab:hover:not(:disabled) { transform: scale(1.08) rotate(90deg); }
.app-btn--fab:active:not(:disabled) { transform: scale(0.94); }

.app-btn--block { display: flex; width: 100%; }

/* Variants */
.app-btn--primary {
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 6px 18px rgba(99, 102, 241, 0.35);
}
.app-btn--primary:hover:not(:disabled) {
  box-shadow: 0 10px 24px rgba(99, 102, 241, 0.5);
  transform: translateY(-1px);
}

.app-btn--secondary {
  color: rgb(79 70 229);
  background: rgba(99, 102, 241, 0.1);
}
.app-btn--secondary:hover:not(:disabled) { background: rgba(99, 102, 241, 0.2); }
:global(.dark) .app-btn--secondary { color: rgb(165 180 252); }

.app-btn--ghost {
  color: rgb(71 85 105);
  background: rgb(241 245 249);
}
.app-btn--ghost:hover:not(:disabled) { background: rgb(226 232 240); }
:global(.dark) .app-btn--ghost { color: rgb(203 213 225); background: rgb(51 65 85); }
:global(.dark) .app-btn--ghost:hover:not(:disabled) { background: rgb(71 85 105); }

.app-btn--subtle {
  color: rgb(100 116 139);
  background: transparent;
}
.app-btn--subtle:hover:not(:disabled) { color: rgb(79 70 229); background: rgba(99, 102, 241, 0.12); }
:global(.dark) .app-btn--subtle { color: rgb(148 163 184); }
:global(.dark) .app-btn--subtle:hover:not(:disabled) { color: rgb(165 180 252); }

.app-btn--danger {
  color: #fff;
  background: linear-gradient(135deg, #f87171, #ef4444);
  box-shadow: 0 6px 18px rgba(239, 68, 68, 0.35);
}
.app-btn--danger:hover:not(:disabled) {
  box-shadow: 0 10px 24px rgba(239, 68, 68, 0.5);
  transform: translateY(-1px);
}

.app-btn--danger-subtle {
  color: rgb(148 163 184);
  background: transparent;
}
.app-btn--danger-subtle:hover:not(:disabled) { color: rgb(239 68 68); background: rgba(239, 68, 68, 0.12); }

/* Loading spinner */
.app-btn--loading { cursor: progress; }
.app-btn__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: app-btn-spin 0.7s linear infinite;
}
@keyframes app-btn-spin { to { transform: rotate(360deg); } }
</style>
