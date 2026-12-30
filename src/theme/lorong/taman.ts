// Jalan setapak di bawah gapura bunga. Bunganya foto dan lukisan asli (lihat kit/ASET.md), dipasang berulang lewat InstancedMesh.
import {
  AmbientLight, CatmullRomCurve3, DirectionalLight, DoubleSide, Fog, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D,
  PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, SRGBColorSpace, TextureLoader, TubeGeometry, Vector3, WebGLRenderer, type Texture,
} from 'three';
import type { Panggung3D } from '../kit/Kanvas3D';
import { UKURAN } from '../kit/ukuran';
import type { NamaAset } from '../kit/Adegan';

const GAPURA = 7;
const JARAK = 5;
const UJUNG = -GAPURA * JARAK - 5;
const WARNA = ['#3a1c52', '#54255e', '#7a3168', '#a3466b', '#cb5e68', '#e57d68', '#f28f6a'];

/** Titik di sepanjang lengkung gapura; u 0 kaki kiri, .5 puncak, 1 kaki kanan */
function titik(u: number) {
  const a = Math.PI * (1 - u);
  const tegak = Math.max(0, Math.abs(u - .5) - .27) / .23;
  return tegak > 0 ? new Vector3(u < .5 ? -1.75 : 1.75, 2.75 * (1 - tegak), 0) : new Vector3(1.75 * Math.cos((a - Math.PI / 2) / .54 + Math.PI / 2), 2.75 + 1.75 * Math.sin((a - Math.PI / 2) / .54 + Math.PI / 2), 0);
}

export async function taman(canvas: HTMLCanvasElement, pasangan: boolean): Promise<Panggung3D> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  const muat = (n: string) => new TextureLoader().loadAsync(`/images/aset/${n}.webp`).then((t) => { t.colorSpace = SRGBColorSpace; return t; });
  let foto: Texture[];
  try {
    foto = await Promise.all([muat('magnolia'), muat('kamelia'), muat('narsis'), muat('sejoli-gaun'), muat('tekstur-tanah'), muat('tekstur-batu')]);
  } catch (e) {
    renderer.dispose();
    throw e;
  }

  return {
    renderer,
    bangun: () => {
      const scene = new Scene();
      scene.fog = new Fog('#b9714c', 10, 46);
      const camera = new PerspectiveCamera(58, 1, .1, 70);
      scene.add(new AmbientLight('#ffe9d6', 2.2));
      const cahaya = new DirectionalLight('#fff1d8', 1.6);
      cahaya.position.set(0, 6, -10);
      scene.add(cahaya);

      const ulang = (t: Texture, x: number, y: number) => { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(x, y); return t; };
      const tanah = new Mesh(new PlaneGeometry(60, 90), new MeshLambertMaterial({ map: ulang(foto[4], 20, 30), color: '#f0a08c' }));
      tanah.rotation.x = -Math.PI / 2;
      tanah.position.z = -25;
      const setapak = new Mesh(new PlaneGeometry(2.3, 90), new MeshLambertMaterial({ map: ulang(foto[5], 1, 39), color: '#ffc9a4' }));
      setapak.rotation.x = -Math.PI / 2;
      setapak.position.set(0, .01, -25);
      scene.add(tanah, setapak);

      const lengkung = new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => titik(i / 24))), 48, .13, 6);
      const batang = ulang(foto[5].clone(), 14, 1);
      for (let i = 0; i < GAPURA; i++) {
        const g = new Mesh(lengkung, new MeshLambertMaterial({ map: batang, color: WARNA[i] }));
        g.position.z = -4 - i * JARAK;
        scene.add(g);
      }

      // Tiap jenis bunga cukup sekali gambar
      const alat = new Object3D();
      const tanam = (i: number, n: NamaAset, lebar: number, letak: [number, number, number, number, number][]) => {
        const [w, h] = UKURAN[n];
        const m = new InstancedMesh(new PlaneGeometry(lebar, lebar * h / w), new MeshBasicMaterial({ map: foto[i], alphaTest: .45, side: DoubleSide }), letak.length);
        letak.forEach(([x, y, z, putar, skala], k) => {
          alat.position.set(x, y, z);
          alat.rotation.set(0, 0, putar);
          alat.scale.set(x > 0 ? -skala : skala, skala, 1);
          alat.updateMatrix();
          m.setMatrixAt(k, alat.matrix);
        });
        m.frustumCulled = false;
        scene.add(m);
      };
      const besar: [number, number, number, number, number][] = [];
      const kecil: [number, number, number, number, number][] = [];
      const tepi: [number, number, number, number, number][] = [];
      for (let g = 0; g < GAPURA; g++) {
        const z = -4 - g * JARAK;
        // 17 rumpun simetris: berselang-seling, mengecil ke arah kaki
        for (let k = 0; k < 17; k++) {
          const u = .1 + (k / 16) * .8;
          const p = titik(u);
          const s = 1 - Math.abs(u - .5) * .8;
          (k % 2 ? kecil : besar).push([p.x, p.y, z + (k % 2 ? .12 : .06), (.5 - u) * 2.2, s]);
        }
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) tepi.push([s * (1.45 + (k % 2) * .25), .62, z - 1.2 - k * 1.3, 0, 1]);
      }
      tanam(0, 'magnolia', 1.05, besar);
      tanam(1, 'kamelia', .62, kecil);
      tanam(2, 'narsis', .5, tepi);

      if (pasangan) {
        const [w, h] = UKURAN['sejoli-gaun'];
        const tinggi = 3;
        const dua = new Mesh(new PlaneGeometry(tinggi * w / h, tinggi), new MeshBasicMaterial({ map: foto[3], transparent: true, color: '#2a1540', fog: false }));
        dua.position.set(0, tinggi / 2, UJUNG);
        scene.add(dua);
      }

      return {
        scene, camera,
        gerak: (detik, jalan) => {
          const halus = jalan * jalan * (3 - 2 * jalan);
          camera.position.set(Math.sin(jalan * Math.PI * 3) * .22, 1.75 + Math.sin(detik * .9) * .03, 2.2 + halus * (UJUNG + 6.2 - 2.2));
          camera.lookAt(Math.sin(detik * .35) * .12, 2.05 - halus * .35, camera.position.z - 8);
        },
        bersihkan: () => {
          scene.traverse((o) => {
            if (!(o instanceof Mesh)) return;
            o.geometry.dispose();
            (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
            if (o instanceof InstancedMesh) o.dispose();
          });
          batang.dispose();
          foto.forEach((t) => t.dispose());
        },
      };
    },
  };
}
