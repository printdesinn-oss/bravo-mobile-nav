import type { TLocaleOption } from "@/types/language.types";

export const splitLocalesIntoColumns = (options: TLocaleOption[], columns: number): TLocaleOption[][] => {
  const size = Math.floor(options.length / columns);
  const extra = options.length % columns;

  return Array.from({ length: columns }, (_, index) => {
    const start = index * size + Math.min(index, extra);

    return options.slice(start, start + size + (index < extra ? 1 : 0));
  });
};
