import type { PrintOrderLine, PrintProductDefinition } from '../types/site';

export interface PrintLineValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validatePrintLineInput(
  def: PrintProductDefinition,
  input: {
    sizeMode: 'preset' | 'custom';
    width: string;
    height: string;
    quantity: string;
  },
): PrintLineValidationResult {
  const errors: Record<string, string> = {};

  if (input.sizeMode === 'custom') {
    if (!def.allowsCustomSize) {
      errors.size = `${def.name} supports only the listed widths.`;
    } else {
      const w = Number(input.width);
      const h = Number(input.height);
      if (!input.width.trim() || !Number.isFinite(w) || w <= 0) {
        errors.width = `Enter a positive width in ${def.unit}.`;
      }
      if (!input.height.trim() || !Number.isFinite(h) || h <= 0) {
        errors.height = `Enter a positive height in ${def.unit}.`;
      }
    }
  }

  const trimmedQty = input.quantity.trim();
  const parsedQty = Number(trimmedQty);
  if (
    !trimmedQty ||
    !/^\d+$/.test(trimmedQty) ||
    !Number.isInteger(parsedQty) ||
    parsedQty < 1
  ) {
    errors.quantity = 'Enter a whole number quantity of 1 or more.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatPrintLineSize(line: PrintOrderLine): string {
  if (line.sizeMode === 'custom' && line.width && line.height) {
    return `${line.width} × ${line.height} ${line.unit} (custom)`;
  }
  return line.presetSize;
}

export function createStablePrintLineId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `print_${crypto.randomUUID()}`;
  }
  return `print_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
