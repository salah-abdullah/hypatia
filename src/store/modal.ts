import { ref } from 'vue';

export interface ModalField {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'list' | 'select' | 'checklist';
  placeholder?: string;
  required?: boolean;
  value?: any;
  /** Choices for `select` fields */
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

export const modalOptions = ref<ModalOptions | null>(null);
export const modalValues = ref<ModalResult>({});

let resolver: ((value: ModalResult | null) => void) | null = null;

/**
 * Opens the global modal dialog.
 * Resolves with the field values on confirm, or null if cancelled.
 */
export const openModal = (options: ModalOptions): Promise<ModalResult | null> => {
  // Cancel any dialog that's still open
  resolver?.(null);

  modalValues.value = Object.fromEntries((options.fields ?? []).map(f => [
    f.key,
    f.type === 'list'
      ? [...((f.value as string[]) ?? [])]
      : f.type === 'checklist'
        ? ((f.value as any[]) ?? []).map(item => ({ ...item }))
        : (f.value as string) ?? '',
  ]));
  modalOptions.value = options;

  return new Promise(resolve => {
    resolver = resolve;
  });
};

export const closeModal = (confirmed: boolean) => {
  const result = confirmed ? { ...modalValues.value } : null;
  modalOptions.value = null;
  resolver?.(result);
  resolver = null;
};
