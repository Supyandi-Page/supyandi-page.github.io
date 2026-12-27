/* ARTIKEL PORTAL OPEN DATA PU
   Untuk menambah artikel: salin satu baris { ... }, tempel PALING ATAS (di bawah "const ARTICLES = ["),
   lalu ganti isinya. Unggah gambarnya ke folder img, sebaiknya mendatar 4:3 (misalnya 900 x 675).
   Jangan hapus tanda kutip dan koma. */
const ARTICLES = [
  { title: "Building Today, Answering Tomorrow: Indonesia’s Infrastructure Needs, Condition and Direction", date: "Dec 2026", image: "img/pu-building-today.jpg", link: "https://data.pu.go.id/artikel/b8f5224c-7304-4c97-9abb-f61988a03118" },
  { title: "Why Are There “Haves” and “Haven’ts”? Inequality Seen Through Infrastructure", date: "Oct 2026", image: "img/pu-inequality.jpg", link: "https://data.pu.go.id/artikel/a45cdcdd-762f-4f61-800e-322fda7a8004" },
  { title: "How Satisfied Is the Public with Pusdatin’s Services in 2025?", date: "Jan 2026", image: "img/pu-satisfaction.jpg", link: "https://data.pu.go.id/artikel/2419fa61-19e4-4217-b8d8-e966fc5b47eb" },
  { title: "Landfills in Numbers: Tracking Indonesia’s Waste Management", date: "Sep 2025", image: "img/pu-landfills.jpg", link: "https://data.pu.go.id/artikel/4bd68ed3-60c5-4da1-95da-7b72c11af1f6" },
  { title: "Public Works Open Data Portal: Openness as the Breath of Bureaucracy", date: "Aug 2025", image: "img/pu-open-data.jpg", link: "https://data.pu.go.id/artikel/b213091c-392c-4973-a04a-20d3c063d814" },
];

/* Bagian di bawah ini tidak perlu diubah. */
(() => {
  const works = document.getElementById('works'), before = works && works.querySelector('[data-pu]');
  if (!works) return;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  for (const a of ARTICLES) {
    const card = el('a', 'w'), cover = el('span', 'cv'), img = el('img');
    card.dataset.k = 'article'; card.href = a.link; card.target = '_blank'; card.rel = 'noopener';
    img.loading = 'lazy'; img.alt = ''; img.src = a.image; cover.append(img);
    card.append(cover, el('span', 'mt', 'Data story, data.pu.go.id · ' + a.date), el('h3', '', a.title));
    works.insertBefore(card, before);
  }
})();
