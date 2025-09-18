document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('produkList');
  if (!container) return;

  // konfigurasi
  const TOTAL = 100;
  const PAGE_SIZE = 20;

  const hargaOpts = ['murah', 'sedang', 'mahal', 'sangatmahal'];
  const warnaOpts = ['nevi', 'armi', 'merah', 'biru', 'hitam'];
  const genderOpts = ['pria', 'wanita', 'baby'];
  const tipeOpts = ['pribadi', 'kelompok'];

  const hargaLabel = (h) => {
    switch (h) {
      case 'murah':
        return 'Rp50K';
      case 'sedang':
        return 'Rp300K';
      case 'mahal':
        return 'Rp800K';
      case 'sangatmahal':
        return 'Rp1.500K';
      default:
        return '-';
    }
  };

  // generate data (array objek)
  const productsData = [];
  for (let i = 1; i <= TOTAL; i++) {
    const h = hargaOpts[(i - 1) % hargaOpts.length];
    const w = warnaOpts[(i - 1) % warnaOpts.length];
    const g = genderOpts[(i - 1) % genderOpts.length];
    const t = tipeOpts[(i - 1) % tipeOpts.length];

    productsData.push({
      id: i,
      harga: h,
      warna: w,
      gender: g,
      tipe: t,
      label: `Produk ${i} - ${hargaLabel(h)}`,
    });
  }

  // helpers DOM
  function createProductElement(p) {
    const el = document.createElement('div');
    el.className = 'product';
    el.dataset.harga = p.harga;
    el.dataset.warna = p.warna;
    el.dataset.gender = p.gender;
    el.dataset.tipe = p.tipe;
    el.textContent = p.label;
    return el;
  }

  // ambil selects / tombol bila ada (robust terhadap variasi HTML)
  const selectsMap = {
    product: document.getElementById('product'),
    filterwarna: document.getElementById('filterwarna'),
    filtergender: document.getElementById('filtergender'),
    filtertipe: document.getElementById('filtertipe'),
    category: document.getElementById('category'),
    priceRange: document.getElementById('priceRange'),
    rating: document.getElementById('rating'),
  };

  const applyBtn = document.getElementById('applyFilters');
  const resetBtn = document.getElementById('resetFilters');

  // mapping priceRange (jika ada) ke kategori harga yang kita gunakan
  function mapPriceRangeToKategori(value) {
    if (!value) return '';
    if (value === '0-100' || value === 'murah') return 'murah';
    if (value === '100-500' || value === 'sedang') return 'sedang';
    if (value === '500+' || value === 'mahal') return 'mahal';
    // fallback
    return value;
  }

  // filter produk (mengembalikan array yang cocok)
  function getFilteredData() {
    const filters = {
      harga:
        (selectsMap.priceRange
          ? mapPriceRangeToKategori(selectsMap.priceRange.value)
          : selectsMap.product
          ? selectsMap.product.value
          : '') || '',
      warna: (selectsMap.filterwarna ? selectsMap.filterwarna.value : '') || '',
      gender: (selectsMap.filtergender ? selectsMap.filtergender.value : '') || '',
      tipe: (selectsMap.filtertipe ? selectsMap.filtertipe.value : '') || '',
      // category & rating ada di HTML lain — di sini diabaikan karena data dummy tidak punya atribut itu
      category: (selectsMap.category ? selectsMap.category.value : '') || '',
      rating: (selectsMap.rating ? selectsMap.rating.value : '') || '',
    };

    return productsData.filter((p) => {
      if (filters.harga && p.harga !== filters.harga) return false;
      if (filters.warna && p.warna !== filters.warna) return false;
      if (filters.gender && p.gender !== filters.gender) return false;
      if (filters.tipe && p.tipe !== filters.tipe) return false;
      // category & rating ignored for dummy data
      return true;
    });
  }

  // pagination / render
  let currentPage = 1;
  let lastFiltered = productsData.slice();

  const pagerEl = document.createElement('div');
  pagerEl.className = 'pager';
  pagerEl.style.marginTop = '12px';
  container.insertAdjacentElement('afterend', pagerEl); // letakkan pager setelah daftar produk

  function renderPage(page = 1) {
    container.innerHTML = '';
    currentPage = Math.max(1, page);
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = lastFiltered.slice(start, start + PAGE_SIZE);
    if (pageItems.length === 0 && currentPage > 1) {
      // jika page kosong karena perubahan filter, kembali ke halaman 1
      return renderPage(1);
    }
    const frag = document.createDocumentFragment();
    pageItems.forEach((p) => frag.appendChild(createProductElement(p)));
    container.appendChild(frag);
    renderPagerControls();
  }

  function renderPagerControls() {
    const totalPages = Math.max(1, Math.ceil(lastFiltered.length / PAGE_SIZE));
    pagerEl.innerHTML = `
      <button data-action="prev" ${currentPage === 1 ? 'disabled' : ''}>Prev</button>
      <span style="margin:0 8px">Halaman ${currentPage} / ${totalPages} — ${
      lastFiltered.length
    } item</span>
      <button data-action="next" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>
    `;
    pagerEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const action = btn.dataset.action;
        if (action === 'prev') renderPage(currentPage - 1);
        if (action === 'next') renderPage(currentPage + 1);
      });
    });
  }

  // fungsi utama apply
  function applyFiltersAndRender() {
    lastFiltered = getFilteredData();
    renderPage(1);
  }

  // reset semua selects yang ada
  function resetFiltersAndRender() {
    Object.values(selectsMap).forEach((s) => {
      if (s && s.tagName === 'SELECT') s.value = '';
    });
    applyFiltersAndRender();
  }

  // event binding:
  // - jika ada tombol Apply/Reset gunakan itu
  // - jika tidak, pakai change event di semua select untuk live filter
  if (applyBtn) applyBtn.addEventListener('click', applyFiltersAndRender);
  if (resetBtn) resetBtn.addEventListener('click', resetFiltersAndRender);

  // attach change listeners untuk all selects (live update). jika ada tombol Apply, listener tetap ada
  Object.values(selectsMap).forEach((s) => {
    if (s && s.tagName === 'SELECT') {
      s.addEventListener('change', () => {
        // jika ada tombol Apply maka jangan render otomatis kecuali ingin live; di sini kita render live juga (lebih responsif)
        applyFiltersAndRender();
      });
    }
  });

  // initial render
  applyFiltersAndRender();
});
