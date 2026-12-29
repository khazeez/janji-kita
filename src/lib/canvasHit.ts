// Mencari isian mana yang menghasilkan tulisan atau foto di undangan.
// Dicocokkan lewat isinya, jadi berlaku untuk semua tema tanpa penanda khusus.
import type { EditorField } from './editorFields';

export interface Hit {
  field: EditorField;
  target: Range | Element;
}

const isWord = (char?: string) => !!char && /[\p{L}\p{N}]/u.test(char);
const flat = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim();
const COUNTDOWN = ['hari', 'jam', 'menit', 'detik'];

function rangeOf(node: Text, start = 0, end = node.data.length) {
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  return range;
}

/** Tulisan khusus pembaca layar (sr-only) */
const isHidden = (element: HTMLElement | null) => !!element && element.offsetWidth === 1 && element.offsetHeight === 1;

interface Match { field: EditorField; range: Range; length: number }

function matchText(node: Text, fields: EditorField[]): Match[] {
  const text = node.data.toLowerCase();
  if (!text.trim() || isHidden(node.parentElement)) return [];
  const found: Match[] = [];
  const words = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  for (const field of fields) {
    for (const shown of field.shown) {
      const needle = shown.toLowerCase();
      for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) {
        const end = at + needle.length;
        if (isWord(text[at - 1]) || isWord(text[end])) continue;
        found.push({ field, range: rangeOf(node, at, end), length: needle.length });
      }
    }
    const tokens = field.tokens?.filter(Boolean).map((t) => t.toLowerCase());
    if (tokens?.length && words.length && words.every((w) => tokens.includes(w) || (field.kind === 'time' && COUNTDOWN.includes(w)))) {
      found.push({ field, range: rangeOf(node), length: 0 });
    }
  }
  return found;
}

/** Nilainya sama persis (misalnya nama panggilan = nama lengkap): lihat tulisan di sekitarnya */
function closestContext(matches: Match[], from: Element, root: Element): Match {
  let left = matches;
  for (let box: Element | null = from; box && left.length > 1; box = box === root ? null : box.parentElement) {
    const text = flat(box.textContent || '');
    const scores = left.map(({ field }) => field.near.filter((n) => text.includes(flat(n))).length);
    const best = Math.max(...scores);
    if (best > 0) left = left.filter((_, i) => scores[i] === best);
  }
  return left[0];
}

function distance(box: DOMRect, x: number, y: number) {
  return Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
}

function pick(matches: Match[], from: Element, root: Element, point?: { x: number; y: number }): Match | undefined {
  if (!matches.length) return;
  let left = matches;
  if (point) {
    const far = left.map((m) => distance(m.range.getBoundingClientRect(), point.x, point.y));
    const nearest = Math.min(...far);
    left = left.filter((_, i) => far[i] <= nearest + 1);
  }
  const longest = Math.max(...left.map((m) => m.length));
  left = left.filter((m) => m.length === longest);
  return closestContext(left, from, root);
}

const textNodes = (element: Element) => [...element.childNodes].filter((n): n is Text => n.nodeType === Node.TEXT_NODE);

/** Tulisan yang dipecah per huruf oleh tema */
function matchWhole(element: Element, fields: EditorField[], root: Element): Hit | undefined {
  if (!element.childElementCount) return;
  const text = flat(element.textContent || '');
  if (!text || text.length > 200) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  const matches = fields.flatMap((field) => (field.shown.some((s) => flat(s) === text) ? [{ field, range, length: text.length }] : []));
  if (matches.length) return { field: closestContext(matches, element, root).field, target: element };
}

function photoOf(element: Element, photos: EditorField[]) {
  const src = element.getAttribute('src') || element.getAttribute('href') || '';
  const background = src || !(element instanceof HTMLElement) ? '' : getComputedStyle(element).backgroundImage;
  return photos.find(({ value }) => src === value || src.includes(encodeURIComponent(value)) || background.includes(value));
}

/** Isian di titik yang diklik. null = bagian bawaan tema. */
export function hitTest(root: Element, fields: EditorField[], x: number, y: number): Hit | null {
  const texts = fields.filter((f) => f.kind !== 'photo');
  const photos = fields.filter((f) => f.kind === 'photo' && f.value);
  const stack = document.elementsFromPoint(x, y).filter((el) => el !== root && root.contains(el));
  let photo: Hit | null = null;
  for (const element of stack) {
    const nodes = textNodes(element);
    const best = pick(nodes.flatMap((n) => matchText(n, texts)), element, root, { x, y });
    if (best && distance(best.range.getBoundingClientRect(), x, y) < 60) return { field: best.field, target: best.range };
    const whole = matchWhole(element, texts, root);
    if (whole) return whole;
    if (!photo) {
      const field = photoOf(element, photos);
      if (field) photo = { field, target: element };
    }
  }
  return photo;
}

/** Kebalikannya: di mana isian ini tampil di undangan. Yang utuh dan sedang terlihat didahulukan. */
export function findField(root: Element, fields: EditorField[], name: string, last?: Node): Hit | null {
  const field = fields.find((f) => f.name === name);
  if (!field) return null;
  const view = root.getBoundingClientRect();
  let best: Hit | null = null;
  let bestScore = -1;
  const consider = (target: Hit['target'], node: Node, isWhole = true) => {
    const box = target.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const element = node instanceof Element ? node : node.parentElement!;
    const isInView = box.top >= view.top && box.bottom <= view.bottom && box.left >= view.left - 1 && box.right <= view.right + 1;
    // Pembuka yang sudah dibuka masih terpasang di beberapa tema, hanya tidak terlihat
    const isVisible = element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const score = (node === last ? 8 : 0) + (isWhole ? 4 : 0) + (isVisible ? 2 : 0) + (isInView ? 1 : 0);
    if (score > bestScore) [best, bestScore] = [{ field, target }, score];
  };

  if (field.kind === 'photo') {
    if (!field.value) return null;
    root.querySelectorAll('img, image, [style*="url("]').forEach((el) => photoOf(el, [field]) && consider(el, el));
    return best;
  }
  const texts = fields.filter((f) => f.kind !== 'photo');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const matches = matchText(node, texts);
    // Satu tulisan bisa memuat beberapa isian, misalnya "Budi & Siti"
    for (const own of matches) {
      if (own.field !== field) continue;
      const rivals = matches.filter((m) => m.length >= own.length
        && m.range.startOffset < own.range.endOffset && own.range.startOffset < m.range.endOffset);
      if (pick(rivals, node.parentElement!, root)?.field === field) consider(own.range, node, own.length > 0);
    }
  }
  if (best) return best;
  const wanted = field.shown.map(flat);
  for (const element of root.querySelectorAll('*')) {
    if (!element.childElementCount || (element.textContent?.length || 0) > 220 || !wanted.includes(flat(element.textContent || ''))) continue;
    if (matchWhole(element, texts, root)?.field === field) consider(element, element);
  }
  return best;
}

/** Kotak yang menggulir isi undangan. scrollIntoView tidak dipakai karena ikut menggeser halaman editor. */
export function scrollToTarget(root: Element, target: Range | Element, align: 'center' | 'start' = 'center') {
  let box = target instanceof Element ? target.parentElement : target.startContainer.parentElement;
  while (box && box !== root && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
  if (!box || box === root) return;
  const view = box.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  const scale = view.height / box.offsetHeight || 1;
  const offset = (rect.top - view.top) / scale;
  const gap = align === 'start' ? 90 : Math.max(60, (box.clientHeight - rect.height / scale) / 2);
  box.scrollTo({ top: box.scrollTop + offset - gap, behavior: 'smooth' });
}
