import { describe, expect, it, vi } from 'vitest';
import { bacaSusunan } from '@/lib/susunan';
import { gayaSusun } from '@/theme/kit/gayaSusun';
import { kontras } from '@/lib/kontras';

vi.mock('@/theme/kit/hurufTempelan', () => ({ KELUARGA: new Proxy({}, { get: () => 'serif' }) }));

describe('pengaturan tampilan dari pengguna', () => {
  it('isian rusak tidak membuat undangan gagal tampil', () => {
    for (const bad of [null, undefined, 'x', 5, [], { latar: 'x', geseran: [null, 1], tulisan: {} }]) {
      expect(gayaSusun(bacaSusunan(bad), 'Jawa')).toBe('');
    }
  });
  it('tidak bisa menyelipkan CSS', () => {
    const jahat = '}body{display:none}</style><script>';
    const css = gayaSusun(bacaSusunan({
      latar: [{ tema: 'Jawa', bagian: jahat, warna: jahat, gambar: jahat }, { tema: 'Jawa', bagian: 'hero', warna: jahat, tulisan: jahat }],
      geseran: [{ tema: 'Jawa', bagian: 'hero', el: jahat, x: 1 }, { tema: 'Jawa', bagian: 'hero', el: 'nama', warna: jahat, x: jahat }],
    }), 'Jawa');
    expect(css).not.toContain('display:none}<');
    expect(css).not.toContain('script');
  });
  it('tulisan tetap terbaca di latar gelap maupun terang', () => {
    expect(kontras('#111111')).toBe('#ffffff');
    expect(kontras('#fff5dd')).toBe('#1a1a1a');
  });
});
