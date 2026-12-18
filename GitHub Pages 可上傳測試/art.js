// 內嵌圖示，投影時不依賴裝置上的彩色表情字型。
const iconPaths={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  prev:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  sound:'<path d="M11 4 6 9H2v6h4l5 5zM15 9q3 3 0 6M18 5q7 7 0 14"/>',
  mute:'<path d="M11 4 6 9H2v6h4l5 5zM16 9l6 6m0-6-6 6"/>',
  undo:'<path d="M3 10h11a6 6 0 0 1 0 12h-2M9 4l-6 6 6 6" transform="translate(0 -1)"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7" stroke-width="3"/>',
  tick:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  paw:'<g transform="rotate(-15 12 12)" fill="currentColor" stroke="none"><ellipse cx="8" cy="5.3" rx="2.6" ry="3.6"/><ellipse cx="16" cy="5.3" rx="2.6" ry="3.6"/><ellipse cx="3.7" cy="10.5" rx="2.4" ry="3.2"/><ellipse cx="20.3" cy="10.5" rx="2.4" ry="3.2"/><path d="M12 10C8 10 1 20 7 21c3 .5 3-1 5-1s3 1.5 5 1c6-1 0-11-5-11"/></g>',
  flag:'<path d="M5 22V4q3-3 8 0 4 3 8 0v10q-5 2-8 0-5-3-8 0"/>',
  spark:'<path d="M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1" fill="currentColor" stroke="none"/>',
  key:'<circle cx="7.5" cy="8" r="5.5"/><path d="m12 12 9 9m-3-3 3-3m-6 0 2-2"/>'
};
function icon(id){return '<svg aria-hidden="true" class="ico glyph-'+id+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+iconPaths[id]+'</svg>';}
function sprig(){
  return '<svg aria-hidden="true" class="sprig" viewBox="0 0 120 54" fill="currentColor"><path d="M117 48Q58 44 17 16Q52 46 117 51M37 30Q8 32 1 4Q26 5 37 30M58 39Q29 48 12 32Q34 31 58 39M78 46Q54 60 34 46Q58 40 78 46M51 33Q25 16 35 1Q50 12 51 33M76 42Q50 33 58 11Q73 19 76 42M105 47Q79 42 85 23Q98 26 105 47"/><circle cx="73" cy="10" r="4"/><circle cx="86" cy="14" r="2.5"/></svg>';
}
function crest(){
  return '<div class="crest" aria-hidden="true">'+sprig()+'<svg class="compass" viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" fill="#103e38" stroke="#ffdc84" stroke-width="3"/><circle cx="60" cy="60" r="36" fill="none" stroke="#ffedac" stroke-width="4" stroke-dasharray="1 6.07"/><path d="M23 23 60 47 97 23 73 60 97 97 60 73 23 97 47 60Z" fill="#eaa745"/><path d="M60 1 70 50 119 60 70 70 60 119 50 70 1 60 50 50Z" fill="#fff3bc"/><path d="M60 1V60L50 50ZM119 60H60L70 50ZM60 119V60L70 70ZM1 60H60L50 70Z" fill="#f7b943"/><circle cx="60" cy="60" r="7" fill="#1f6b56" stroke="#ffe7a0" stroke-width="3"/></svg>'+sprig()+'</div>';
}
function deco(){return '<span class="deco" aria-hidden="true">'+icon('spark')+icon('spark')+icon('spark')+'</span>'}
const tokens=[
  '<g transform="rotate(24 60 60)" stroke="#703820" stroke-linejoin="round" stroke-width="4"><path d="M32 51Q19 90 59 108Q98 95 89 50Z" fill="#df8737"/><path d="M41 62Q39 78 49 88" stroke="#ffcc7b" stroke-linecap="round" stroke-width="8" fill="none"/><path d="M58 41Q57 14 75 9" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M20 49C24 9 96 13 101 49Q65 68 20 49Z" fill="#a15c31"/><path d="m33 42 9 7 9-7 9 7 9-7 9 7 9-7M48 32l10 7 9-7" fill="none" stroke="#713d22" stroke-width="3"/></g>',
  '<ellipse cx="60" cy="92" rx="54" ry="16" fill="#60b68a" stroke="#236557" stroke-width="3"/><g stroke="#ad4064" stroke-width="3" stroke-linejoin="round"><path d="M60 87Q15 90 17 32Q54 42 60 87M60 87Q105 90 103 32Q66 42 60 87" fill="#f48398"/><path d="M60 90Q21 60 60 9Q99 60 60 90" fill="#ffced8"/><path d="M60 91Q13 94 6 55Q52 55 60 91Q68 55 114 55Q107 94 60 91" fill="#ff96b3"/></g><circle cx="60" cy="79" r="9" fill="#ffce4b"/>',
  '<path d="M25 91Q15 56 47 28L52 43L56 21Q79 6 107 10Q108 41 91 62L75 64L84 71Q52 100 25 91" fill="#273349" stroke="#192037" stroke-width="4"/><path d="M25 91Q22 69 47 34L51 53L58 25Q77 14 99 15Z" fill="#536385"/><path d="M10 110Q49 68 89 30" fill="none" stroke="#9598c5" stroke-width="6" stroke-linecap="round"/>',
  '<g stroke="#965027" stroke-linejoin="round" stroke-width="3"><path d="M62 60Q43 53 6 22Q4 50 26 56L15 55Q19 74 37 75L30 77Q43 95 63 88" fill="#ffdc77"/><path d="M58 60Q77 53 114 22Q116 50 94 56L105 55Q101 74 83 75L90 77Q77 95 57 88" fill="#ffdc77"/><circle cx="60" cy="72" r="24" fill="#eb9c38"/><path d="m60 48 18 24-18 24-18-24z" fill="#60c5d6"/></g><path d="M60 53V72H47Z" fill="white"/>'
];
function treasure(i){return '<svg class="gift" aria-hidden="true" viewBox="0 0 120 120">'+tokens[i]+'</svg>'}
