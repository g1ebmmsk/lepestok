'use strict';
// Interface artwork is vector-based, never a platform emoji glyph.
function uiIcon(name){
  const paths={flower:'M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07 19.07 4.93',plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'m6 6 12 12M6 18 18 6'};
  return `<svg class="ui-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${paths[name]||paths.flower}"/></svg>`;
}
