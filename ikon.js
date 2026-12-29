// Ikon garis 24x24, dipakai bersama oleh index.html dan form.html.
const IKON = {
  beranda:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  ajukan:'<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4M12 11v6M9 14h6"/>',
  biaya:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
  kontak:'<path d="M4 20l1.3-4A8 8 0 1 1 8.300 18.900z"/><path d="M8.500 11.500h7M8.500 14.500h4"/>',
  uji:'<path d="M9.500 3h5M10.500 3v6.500L5.300 18a2 2 0 0 0 1.700 3h10a2 2 0 0 0 1.700-3l-5.200-8.500V3M7.800 15h8.400"/>',
  informasi:'<circle cx="12" cy="12" r="9"/><path d="M9.600 9.300a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1.100.8-1.100 1.600v.3M12 16.800h.01"/>',
  pengaduan:'<path d="M12 4l9 16H3z"/><path d="M12 10v4.500M12 17.300h.01"/>',
  umkm:'<path d="M4 9l1.500-5h13L20 9M4 9a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M5.500 12v8h13v-8M10 20v-4.500h4V20"/>',
  bintang:'<path d="M12 4l2.500 5.100 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z"/>',
  saran:'<path d="M4 5h16v11h-8l-4.500 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  lampu:'<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1.200-.8 3H9.300c0-1.800-.2-2.500-.8-3z"/>',
  dokumen:'<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  bagan:'<rect x="9" y="3.500" width="6" height="5" rx="1"/><rect x="3" y="15.500" width="6" height="5" rx="1"/><rect x="15" y="15.500" width="6" height="5" rx="1"/><path d="M12 8.500V12M6 15.500V12h12v3.500"/>',
};
const ikon = n => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;
document.querySelectorAll("[data-ikon]").forEach(e => e.insertAdjacentHTML("afterbegin", ikon(e.dataset.ikon)));
