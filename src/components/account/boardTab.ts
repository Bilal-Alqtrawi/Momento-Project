/** id لوحة الدعوات، عشان الأرقام فوق تنزل عليها */
export const BOARD_ID = 'invitation-board';

/** بيغيّر تبويب لوحة الدعوات بالرابط (?tab=) بدون طلب جديد للخادم */
export function selectBoardTab(tab: string, { scroll = false }: { scroll?: boolean } = {}) {
  const url = new URL(window.location.href);
  if (tab === 'all') url.searchParams.delete('tab');
  else url.searchParams.set('tab', tab);
  // useSearchParams بيتحدّث لحاله مع replaceState
  window.history.replaceState(null, '', url);
  if (scroll) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(BOARD_ID)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
}
