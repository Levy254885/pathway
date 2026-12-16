const mk = (d: string) =>
  function Icon({ size = 24 }: { size?: number }) {
    return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>);
  };
export const HomeIcon = mk("M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10");
export const ExploreIcon = mk("M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5 5-2z");
export const LearnIcon = mk("M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16zM4 19.5A2.5 2.5 0 016.5 17H20");
export const ArenaIcon = mk("M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3");
export const ProfileIcon = mk("M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0");
export const ChevronIcon = mk("M9 5l7 7-7 7");
export const FlagIcon = mk("M5 21V4M5 4h11l-2 4 2 4H5");
export const CalendarIcon = mk("M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z");
export const BulbIcon = mk("M9 18h6M10 21h4M12 3a6 6 0 00-3 11.2V16h6v-1.8A6 6 0 0012 3z");
