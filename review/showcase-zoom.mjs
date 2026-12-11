import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const root=process.argv[2];
if(!root)throw new Error('Provide the unpacked v25 demo directory');
async function edit(file,transform){const p=join(root,file);await writeFile(p,transform(await readFile(p,'utf8')));}
function once(text,match,replacement=''){
 if(text.split(match).length!==2)throw new Error(`Unexpected v25 source: ${String(match)}`);
 return text.replace(match,replacement);
}
await edit('motion/template.mjs',s=>once(s,'<div class="product-unfold" aria-hidden="true" hidden><img alt="" draggable="false"></div>\n'));
await edit('motion/controller.mjs',s=>{
 s=once(s,"const unfold = root.querySelector('.product-unfold');\n");
 s=once(s,"const galleryBottom = root.querySelector('.gallery-bottom');\n");
 s=once(s,'let previewIsHeld = false;','let previewMode;');
 s=once(s,"  if (card.hasAttribute('data-repeat')) button.tabIndex = -1;","  button.setAttribute('aria-pressed', 'false');\n  if (card.hasAttribute('data-repeat')) button.tabIndex = -1;");
 const start=s.indexOf('const galleryReveal = createPhotoReveal(unfold,');
 const end=s.indexOf('const galleryHold = bindPhotoHold(gallery',start);
 if(start<0||end<=start)throw new Error('Unexpected showcase zoom bounds');
 s=s.slice(0,start)+`const galleryReveal = {
  get blocking() { return previewMode === 'hold' || previewMode === 'click'; },
  get pinned() { return previewMode === 'click'; },
  close: closePreview,
};

function updateInlineZoom(card, zoomed, pinned = false) {
  if (!card) return;
  const photo = card.querySelector('.product-photo');
  const button = photo.querySelector('.photo-zoom');
  photo.classList.toggle('is-inline-zoomed', zoomed);
  button.setAttribute('aria-pressed', String(pinned));
  button.setAttribute('aria-label', (pinned ? 'Уменьшить фото — ' : 'Увеличить фото — ') + card.dataset.name);
}

function showPreview(card, mode = 'hover') {
  if (!card || card.hidden || (mode === 'hover' && galleryReveal.blocking)) return false;
  if (previewCard === card && previewMode === mode) {
    if (mode === 'click') closePreview();
    return false;
  }
  if (previewCard !== card) updateInlineZoom(previewCard, false);
  previewCard = card;
  previewMode = mode;
  updateInlineZoom(card, true, mode === 'click');
  if (mode !== 'hover') markZoomDiscovered();
  return true;
}

function closePreview() {
  if (!previewCard) return;
  updateInlineZoom(previewCard, false);
  previewCard = undefined;
  previewMode = undefined;
  if (!disposed) resumeGallery();
}

listen(document, 'keydown', (event) => {
  if (event.key !== 'Escape' || !galleryReveal.pinned) return;
  event.preventDefault();
  closePreview();
});

`+s.slice(end);
 s=once(s,"  const source = previewCard === product && !unfold.hidden ? unfold : photo.parentElement;","  const source = photo.parentElement;");
 s=once(s,"  if (zoom) showPreview(trigger, 'click', zoom);\n  else if (!galleryReveal.blocking) openProduct(trigger);","  if (zoom) showPreview(trigger, 'click');\n  else openProduct(trigger);");
 return s;
});
await edit('assets/site.css',s=>s+`

/* Showcase only. The original image enlarges inside its own rounded media slot. */
body .sd-motion-home .equipment#showcase .gallery-track .product-photo {
  overflow:hidden; isolation:isolate;
}
body .sd-motion-home .equipment#showcase .gallery-track .product-photo > img {
  transform-origin:center; transition:transform 300ms cubic-bezier(.2,.8,.2,1);
}
body .sd-motion-home .equipment#showcase .gallery-track .product-photo.is-inline-zoomed > img {
  transform:scale(1.24);
}
@media(max-width:760px){
  body .sd-motion-home .equipment#showcase .gallery-track .product-photo.is-inline-zoomed > img {transform:scale(1.2)}
}
@media(prefers-reduced-motion:reduce){
  body .sd-motion-home .equipment#showcase .gallery-track .product-photo > img {transition:none}
}
`);
