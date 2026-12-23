// Bikin kotak lightbox otomatis
const lightbox = document.createElement('div');
lightbox.id = 'lightbox';
lightbox.innerHTML = `
  <span class="close-btn">&times;</span>
  <img id="fotoBesar" src="">
  <p id="captionFoto"></p>
`;
document.body.appendChild(lightbox);

const fotoBesar = document.getElementById('fotoBesar');
const captionFoto = document.getElementById('captionFoto');

// Kalau klik foto di galeri, munculin lightbox
document.querySelectorAll('.galeri img').forEach(img => {
  img.style.cursor = 'pointer';
  img.addEventListener('click', () => {
    fotoBesar.src = img.src;
    captionFoto.innerText = img.alt;
    lightbox.style.display = 'flex';
  });
});

// Kalau klik di mana aja di lightbox, tutup
lightbox.addEventListener('click', () => {
  lightbox.style.display = 'none';
});