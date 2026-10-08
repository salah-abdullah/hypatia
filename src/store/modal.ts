import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface ModalField {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'list' | 'select' | 'checklist';
  placeholder?: string;
  required?: boolean;
  value?: any;
  options?: { value: string; label: string }[];
}

export interface ModalOptions {
  title: string;
  message?: string;
  fields?: ModalField[];
  confirmText?: string;
  cancelText?: string;
}

export type ModalResult = Record<string, any>;

export const useModalStore = defineStore('modal', () => {
  const modalOptions = ref<ModalOptions | null>(null);
  const modalValues = ref<ModalResult>({});

  let resolver: ((value: ModalResult | null) => void) | null = null;

  const openModal = (options: ModalOptions): Promise<ModalResult | null> => {
    resolver?.(null);

    modalValues.value = Object.fromEntries((options.fields ?? []).map(f => [
      f.key,
      f.type === 'list'
        ? [...((f.value as string[]) ?? [])]
        : f.type === 'checklist'
          ? ((f.value as any[]) ?? []).map((item: any) => ({ ...item }))
          : (f.value as string) ?? '',
    ]));
    modalOptions.value = options;

    return new Promise(resolve => {
      resolver = resolve;
    });
  };

  const closeModal = (confirmed: boolean) => {
    const result = confirmed ? { ...modalValues.value } : null;
    modalOptions.value = null;
    resolver?.(result);
    resolver = null;
  };

  return {
    modalOptions,
    modalValues,
    openModal,
    closeModal
  };
});
