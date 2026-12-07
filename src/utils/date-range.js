const DAY_MS = 86_400_000;

// Facturation : jour commencé = jour dû, minimum 1 jour
export const computeBillableDays = (start, end) =>
  Math.max(1, Math.ceil((end - start) / DAY_MS));

// Intervalles semi-ouverts : [début, fin[
export const rangesOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart;