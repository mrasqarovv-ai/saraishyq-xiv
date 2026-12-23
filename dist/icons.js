const paths={
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
 close:'M6 6l12 12M18 6 6 18',screen:'M3 9V4h6M15 4h6v5M3 15v5h6m6 0h6v-5',
 settings:'M5 6h5m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10M14 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M10 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 play:'M6.5 3.9v16.2L20 12Z', skip:'M4 5v14l12-7Zm15 0v14',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2Zm7-2v15m6-12v15',
 move:'M5 15l7-7 7 7',pin:'M12 2 21 12 12 22 3 12ZM12 9l3 3-3 3-3-3Z',
 search:'M17.3 10.1a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 1 1 14.4 0ZM15.3 15.3 21.5 21.5',
 tick:'M4 12l5 5L20 6',
 compass:'M12 2l5 16-5-3-5 3Z',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.45',
};
export function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','skip','compass'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg>'}
export const emblem='<svg viewBox="-26 -26 52 52" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+')" d="M0-24 6-14 0-4-6-14ZM0-19 2.6-14 0-10-2.6-14Z"/>').join('')+'<circle r="3.5" fill="currentColor"/></svg>';
