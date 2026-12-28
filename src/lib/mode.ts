/** Pilihan terang/gelap disimpan di perangkat dan dipasang di <html data-mode>. Bawaannya terang. */
export const MODE_KEY = 'mode';

// data-lama: browser tanpa color-mix() tidak bisa menukar warna transparan, jadi dashboard-nya tetap gelap
export const MODE_SCRIPT = `(function(){var d=document.documentElement.dataset;try{if(localStorage.getItem('${MODE_KEY}')==='gelap')d.mode='gelap'}catch(e){}if(!(window.CSS&&CSS.supports('color','color-mix(in oklab, red, blue)')))d.lama=''})()`;
