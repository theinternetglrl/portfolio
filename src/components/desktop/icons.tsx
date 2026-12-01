export const appNames = {
  finder: 'Finder', about: 'TextEdit', code: 'Visual Studio Code', figma: 'Figma', github: 'GitHub', notion: 'Notion', film: 'QuickTime Player', preview: 'Preview', mail: 'Mail', settings: 'System Settings',
};
export type AppId = keyof typeof appNames;
export const appIds = Object.keys(appNames) as AppId[];
export function Icon({ name }: { name: AppId | 'folder' | 'document' | 'home' }) {
  const ink = '#24487a';
  const art = {
    home: <><path fill="#fff3d2" d="M4 19h7v-7h7V5h12v7h7v7h7v14h-7v7H11v-7H4z"/><path fill="#648dc3" d="M15 22h6v6h-6zm12 0h6v6h-6zM21 31h6v3h-6z"/></>,
    folder: <><path fill="#2e5282" d="M3 10h16l5 5h21v25H3z"/><path fill="#dfaa58" d="M5 12h13l5 5h20v21H5z"/><path fill="#ffe1a0" d="M5 20h38v16H5z"/><path fill="#efbd69" d="M5 35h38v3H5z"/><path fill="#fff0bf" d="M7 21h34v2H7z"/></>,
    document: <><path fill={ink} d="M9 3h22l9 9v33H9z"/><path fill="#fff9e9" d="M11 5h19v10h8v28H11z"/><path fill="#9dbce2" d="M32 7l6 6h-6zM16 21h17v2H16zm0 6h17v2H16zm0 6h12v2H16z"/></>,
    finder: <><rect x="3" y="4" width="42" height="40" rx="10" fill="#80b7ef"/><path fill="#e4efff" d="M24 4h11a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-8l-4-15h5l-6-6z"/><path stroke={ink} strokeWidth="2" fill="none" d="M25 5l-6 21h7l1 17M12 30q12 11 25-1M14 16v5m19-5v5"/></>,
    about: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#f8ead1"/><path fill="#fffdf4" d="M12 8h24v32H12z"/><path fill="#83a6ce" d="M16 15h15v2H16zm0 6h15v2H16zm0 6h12v2H16zm0 6h9v2h-9z"/><path stroke="#c98754" strokeWidth="4" d="M38 12 25 33"/></>,
    code: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#e8f2ff"/><path fill="#237fc0" d="m34 10-12 11-7-6-4 3 7 6-7 7 4 3 7-6 12 11 5-2V12zm-1 9v11l-6-6z"/></>,
    figma: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#fff4eb"/><path fill="#ec7168" d="M19 9h5v10h-5a5 5 0 0 1 0-10"/><path fill="#f4a187" d="M24 9h5a5 5 0 0 1 0 10h-5"/><path fill="#ae88d6" d="M19 19h5v10h-5a5 5 0 0 1 0-10"/><circle cx="29" cy="24" r="5" fill="#73b4ec"/><path fill="#62bbaa" d="M19 29h5v5a5 5 0 1 1-5-5"/></>,
    github: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#283e61"/><path fill="#fff7e7" d="M12 17v-6l7 3h10l7-3v6c3 3 3 10-1 13-2 2-5 3-8 3l1 6h-7v-5c-5 1-8 0-10-5l3-1c2 3 4 4 7 3-6 0-10-3-10-8 0-2 0-4 1-6"/></>,
    notion: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#fff9ec"/><path fill="none" stroke={ink} strokeWidth="2" d="m11 12 22-2 5 5v22l-22 2-5-5zm0 0 5 5 22-2M16 17v22"/><text x="19" y="33" fill={ink} fontFamily="Georgia" fontSize="19" fontWeight="bold">N</text></>,
    film: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#344d73"/><circle cx="24" cy="23" r="12" fill="none" stroke="#9bcef6" strokeWidth="5"/><path stroke="#9bcef6" strokeWidth="5" d="m27 27 10 11"/></>,
    preview: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#e6efff"/><path fill="#75a8df" d="M11 11h25v24H11z"/><path fill="#eff5ee" d="m11 30 8-9 6 7 4-4 7 11H11z"/><circle cx="30" cy="17" r="3" fill="#ffe0a1"/><circle cx="32" cy="31" r="6" fill="none" stroke={ink} strokeWidth="2"/><path stroke={ink} strokeWidth="3" d="m36 36 5 5"/></>,
    mail: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#83b9ef"/><rect x="9" y="14" width="30" height="21" rx="2" fill="#fff9ec"/><path stroke="#5480b5" fill="none" strokeWidth="2" d="m10 16 14 11 14-11M10 33l9-9m19 9-9-9"/></>,
    settings: <><rect x="4" y="4" width="40" height="40" rx="9" fill="#e6ebf3"/><path fill="#5d7699" d="M20 9h8v5l4 2 4-2 4 7-4 3v4l4 3-4 6-5-2-3 2v4h-8v-4l-4-2-4 2-4-6 4-3v-4l-4-3 4-7 4 2 4-2z"/><circle cx="24" cy="25" r="6" fill="#e6ebf3"/></>,
  };
  return <svg viewBox="0 0 48 48" shapeRendering="crispEdges" aria-hidden="true">{art[name]}</svg>;
}
