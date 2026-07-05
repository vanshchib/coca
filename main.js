// Constants
const frameCount = 150;
const currentFrame = index => (
  `./sequence/ezgif-split/frame_${index.toString().padStart(3, '0')}_delay-0.033s.png`
);

// Fallback for names like delay-0.034s.png which exist in the directory
// Let's just create an array of all exact filenames to be safe, but since I can't easily hardcode all 150 with mixed 0.033s/0.034s,
// I'll write a small fetch or just try both.
// Wait, a better approach for loading a sequence where filenames slightly differ:
// In the list_dir output, they were alternating between 0.033s and 0.034s.
// Actually, it's safer to just fetch the list or since I don't have a backend returning a list, I will pre-generate the array of filenames here using a pattern, but I don't know the exact pattern.
// Let's implement an image loader that just tries 0.033s, if it fails, tries 0.034s.

const getImagePath = (index, suffix = '0.033s') => `./sequence/ezgif-split/frame_${index.toString().padStart(3, '0')}_delay-${suffix}.png`;

const images = [];
const variants = [
  {
    id: '01',
    name: 'CHERRY SODA',
    subtitle: 'A MODERN TAKE ON A CLASSIC SODA',
    desc: 'With the perfect balance of sweet and tart nostalgia.',
  },
  {
    id: '02',
    name: 'GRAPE SODA',
    subtitle: 'INSPIRED BY CLASSIC GRAPE FLAVORS',
    desc: 'A modern functional soda with better ingredients.',
  },
  {
    id: '03',
    name: 'LEMON GINGER',
    subtitle: 'BRIGHT AND REFRESHING CITRUS',
    desc: 'Crisp bubbles and natural lemon spark.',
  }
];

let currentVariantIndex = 0;
const canvas = document.getElementById('hero-canvas');
const context = canvas.getContext('2d');

// Elements
const loader = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');

// State
let loadedImages = 0;

// Preload Images
const preloadImages = () => {
  return new Promise((resolve) => {
    let loaded = 0;
    
    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      
      img.onload = () => {
        loaded++;
        const percent = Math.floor((loaded / frameCount) * 100);
        progressBar.style.width = `${percent}%`;
        progressText.innerText = `${percent}%`;
        
        if (loaded === frameCount) {
          resolve();
        }
      };
      
      img.onerror = () => {
        // Fallback for 0.034s
        if(img.src.includes('0.033s')) {
          img.src = getImagePath(i, '0.034s');
        } else {
          // If still fails, just increment to avoid hanging
          loaded++;
          if (loaded === frameCount) resolve();
        }
      };
      
      img.src = getImagePath(i, '0.033s');
      images.push(img);
    }
  });
};

// Canvas Drawing
const resizeCanvas = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if(images.length > 0) renderFrame(getCurrentFrameIndex());
};

window.addEventListener('resize', resizeCanvas);

const renderFrame = (index) => {
  if(!images[index] || !images[index].complete || images[index].naturalWidth === 0) return;
  
  // Draw image covering the canvas (object-fit: cover equivalent)
  const img = images[index];
  const cw = canvas.width;
  const ch = canvas.height;
  const iw = img.width;
  const ih = img.height;
  
  const scale = Math.max(cw / iw, ch / ih);
  const x = (cw / 2) - (iw / 2) * scale;
  const y = (ch / 2) - (ih / 2) * scale;
  
  context.clearRect(0, 0, cw, ch);
  context.drawImage(img, x, y, iw * scale, ih * scale);
};

const getCurrentFrameIndex = () => {
  const html = document.documentElement;
  // We only want the animation to happen within the header section height
  const hero = document.getElementById('hero');
  const maxScroll = hero.scrollHeight - window.innerHeight;
  const scrollTop = html.scrollTop;
  
  if (scrollTop > maxScroll) return frameCount - 1;
  if (scrollTop < 0) return 0;
  
  const scrollFraction = scrollTop / maxScroll;
  const frameIndex = Math.min(
    frameCount - 1,
    Math.ceil(scrollFraction * frameCount)
  );
  
  return frameIndex;
};

// Scroll Listener
window.addEventListener('scroll', () => {
  requestAnimationFrame(() => renderFrame(getCurrentFrameIndex()));
});

// Variant Switching
const updateVariant = (index) => {
  const v = variants[index];
  document.body.setAttribute('data-variant', v.id);
  
  const els = [
    document.getElementById('drink-name'),
    document.getElementById('drink-subtitle'),
    document.getElementById('drink-desc'),
    document.getElementById('variant-index')
  ];
  
  // Fade out
  els.forEach(el => el.classList.add('fade-out'));
  
  setTimeout(() => {
    // Update text
    els[0].innerText = v.name;
    els[1].innerText = v.subtitle;
    els[2].innerText = v.desc;
    els[3].innerText = v.id;
    
    // Fade in
    els.forEach(el => el.classList.remove('fade-out'));
  }, 400);
};

document.getElementById('prev-btn').addEventListener('click', () => {
  currentVariantIndex = (currentVariantIndex - 1 + variants.length) % variants.length;
  updateVariant(currentVariantIndex);
});

document.getElementById('next-btn').addEventListener('click', () => {
  currentVariantIndex = (currentVariantIndex + 1) % variants.length;
  updateVariant(currentVariantIndex);
});

// Theme Toggle
document.getElementById('theme-toggle').addEventListener('click', () => {
  const currentTheme = document.body.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.body.setAttribute('data-theme', newTheme);
  
  const icon = document.querySelector('.theme-toggle .icon');
  icon.innerText = newTheme === 'light' ? '🌙' : '☀️';
});

// Accordion
document.querySelectorAll('.accordion-header').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.parentElement;
    const isActive = item.classList.contains('active');
    
    document.querySelectorAll('.accordion-item').forEach(el => el.classList.remove('active'));
    
    if (!isActive) {
      item.classList.add('active');
    }
  });
});

// Initialize
const init = async () => {
  resizeCanvas();
  await preloadImages();
  
  // Hide loader
  loader.style.opacity = '0';
  setTimeout(() => {
    loader.style.visibility = 'hidden';
    resizeCanvas(); // Initial render
  }, 1000);
  
  // Set initial variant
  updateVariant(0);
};

init();
