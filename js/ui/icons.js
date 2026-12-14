const line = (d) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const PREV = line('M12.500 4L6.500 10l6 6');
export const NEXT = line('M7.500 4l6 6-6 6');
export const PAUSE = line('M6.500 4v12M13.500 4v12');
export const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5 3.500a1.500 1.500 0 0 1 2.300-1.300l9 6.500a1.500 1.500 0 0 1 0 2.600l-9 6.500A1.500 1.500 0 0 1 5 16.500z"/></svg>';
export const CLOSE = line('M4.500 4.500l11 11m0-11l-11 11');
export const CHECK = line('M3.500 10.500l4.500 4.500 8.500-10');
