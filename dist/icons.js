// One stroke-based icon system. Icons supplement visible labels.
const paths={
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
 'test-check':'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6m-12 6 3 3 5-6"/>',
 pill:'<rect x="2" y="7" width="20" height="10" rx="5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/><path d="m6.5 11.5 3-3" stroke-width="1.2"/>',
 question:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.85 2.85 0 0 1 5.65.5c0 2.2-2.85 2.2-2.85 4.25"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
 activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 book:'<path d="M12 5v16M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1Z"/>',
 clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 15h6M9 19h4"/>',
 wrench:'<path d="M14 5a6 6 0 0 0-7 7l-5 5a3 3 0 0 0 4 4l5-5a6 6 0 0 0 8-8l-4 4-3-3 4-4Z"/>',
 conduction:'<path d="M2 12h8M14 12h8M10 7v10M14 7v10"/><path d="M12 3v3M12 18v3" stroke-dasharray="1 2" stroke-width="1.2"/>',
 // Equal-height QRS complexes with unequal R–R spacing.
 arrhythmia:'<path d="M1 13h1l.5-1 .5 2 .5-7 .6 12 .5-10 .6 5 .5-9 .6 15 .6-12 .6 7 .7-4 .6 3 .6-6 .6 9 .6-14 .6 18 .6-12 .6 8 .6-5 .6 4 .6-8 .6 10 .6-6 .6 4 .6-7 .6 9 .6-5 .6 2 .6-4 .6 5 .6-2H23" stroke-width="1.15"/>',
 hypertrophy:'<path d="m7 4-3 4-1 8 5 3 4 3-2-9-3-9Zm3 9 4-7 3 3 4 8-3 5-5-2M3 16l7-3M17 9l-4 13" stroke-width="1.4"/><path d="m17 12 2 3m-3-1 3 3m-4-1 3 3m-4-1 3 3" stroke-width=".9"/><path d="M12 2v3M12 23v1" stroke-width="1" stroke-dasharray="1 2"/>',
 // One QRS followed by an elevated ST segment; the dotted line is baseline.
 coronary:'<path d="M2 12h5l2-4 2 4h2l2 5 2-3 2-2h3" stroke-width="1.4"/><circle cx="12" cy="12" r="6" stroke-width=".8" stroke-dasharray="1 2"/><path d="M12 3v4M11 6l1 2 1-2M12 18v3" stroke-width="1"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3" cy="6" r=".7"/><circle cx="3" cy="12" r=".7"/><circle cx="3" cy="18" r=".7"/>',
 ruler:'<path d="m3 16 13-13 5 5-13 13-5-5ZM12 7l2 2M9 10l2 2M6 13l2 2"/>',
 settings:'<path d="m9 3 1-1h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1V3Z"/><circle cx="12" cy="12" r="3"/>',
 pause:'<path d="M8 4v16M16 4v16"/>',
 play:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 panel:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 history:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/>',
 'menu-circle':'<circle cx="12" cy="12" r="10"/><path d="M7 8h10M7 12h10M7 16h10"/>',
 normal:'<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
 axis:'<path d="M12 3v18M3 12h18M6 18 18 6m-5 0h5v5"/>',
 intervals:'<path d="M4 5v14M20 5v14M4 12h16m-4-4 4 4-4 4m-8-8-4 4 4 4"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 fullscreen:'<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',
 restart:'<path d="M4 9a9 9 0 1 1 0 7M4 3v6h6"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 repeat:'<path d="m17 2 4 4-4 4M3 10V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4M21 14v2a2 2 0 0 1-2 2H3"/>',
 'player-start':'<path d="m8 5 11 7-11 7Z"/>',
 'player-end':'<path d="m5 5 11 7-11 7ZM20 5v14"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>'
};
export function icon(name){if(!paths[name])throw new Error('Unknown UI icon: '+name);return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;}
export function mountIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));}
