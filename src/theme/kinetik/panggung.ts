// Dua cincin bertaut dan kubus inisial, dikelilingi bangun dasar yang mengorbit dengan jarak sama
import {
  AmbientLight, BoxGeometry, CanvasTexture, ConeGeometry, DirectionalLight, Group, IcosahedronGeometry, Mesh, MeshLambertMaterial, MeshPhongMaterial, OctahedronGeometry,
  PerspectiveCamera, PointLight, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import type { Panggung3D } from '../kit/Kanvas3D';

const PALET = ['#ff5a1f', '#ffd23c', '#ffffff'];

function sisi(huruf: string, latar: string, font: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = latar;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#101430';
  g.font = `800 78px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(huruf, 64, 69);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export async function panggung(canvas: HTMLCanvasElement, inisial: string[], cincin: boolean): Promise<Panggung3D> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  const font = getComputedStyle(canvas).getPropertyValue('--f-display') || 'sans-serif';
  return {
    renderer,
    bangun: () => {
      const scene = new Scene();
      const camera = new PerspectiveCamera(38, 1, .1, 50);
      camera.position.set(0, .3, 9);
      scene.add(new AmbientLight('#cdd2ff', 1.4));
      const utama = new DirectionalLight('#ffffff', 3.2);
      utama.position.set(3, 5, 6);
      const hangat = new PointLight('#ff8a4f', 40);
      hangat.position.set(-4, -2, 3);
      scene.add(utama, hangat);

      const huruf = inisial.length ? inisial : ['♥'];
      const kubus = (i: number) => new Mesh(new BoxGeometry(1.15, 1.15, 1.15), Array.from({ length: 6 }, (_, k) => new MeshLambertMaterial({ map: sisi(huruf[i % huruf.length], PALET[(k >> 1) % 3], font) })));
      const tengah = new Group();
      if (cincin) {
        const emas = new MeshPhongMaterial({ color: '#ffc23c', specular: '#fff3c4', shininess: 90 });
        const perak = new MeshPhongMaterial({ color: '#e9ecff', specular: '#ffffff', shininess: 120 });
        const lingkar = new TorusGeometry(1.05, .17, 18, 56);
        const a = new Mesh(lingkar, emas);
        const b = new Mesh(lingkar, perak);
        a.position.x = -.58;
        b.position.x = .58;
        b.rotation.x = Math.PI / 2.1;
        const permata = new Mesh(new OctahedronGeometry(.3), new MeshPhongMaterial({ color: '#ff5a1f', specular: '#ffffff', shininess: 140, flatShading: true }));
        permata.position.set(-.58, 1.4, 0);
        tengah.add(a, b, permata);
      } else {
        const k = kubus(0);
        k.scale.setScalar(1.7);
        tengah.add(k);
      }
      scene.add(tengah);

      const orbit = new Group();
      const warna = (c: string) => new MeshPhongMaterial({ color: c, specular: '#ffffff', shininess: 60, flatShading: true });
      const benda = [
        kubus(0), new Mesh(new SphereGeometry(.34, 20, 14), new MeshPhongMaterial({ color: '#ff5a1f', specular: '#ffffff', shininess: 80 })), new Mesh(new ConeGeometry(.38, .75, 4), warna('#ffd23c')),
        kubus(1), new Mesh(new TorusGeometry(.32, .12, 10, 24), new MeshPhongMaterial({ color: '#ffffff', specular: '#ffffff', shininess: 80 })), new Mesh(new IcosahedronGeometry(.42), warna('#ff5a1f')),
      ];
      benda.forEach((b, i) => {
        const s = (i / benda.length) * Math.PI * 2;
        b.position.set(Math.cos(s) * 2.75, 0, Math.sin(s) * 2.75);
        orbit.add(b);
      });
      orbit.rotation.x = .42;
      scene.add(orbit);

      return {
        scene, camera,
        gerak: (detik, jalan) => {
          tengah.rotation.set(Math.sin(detik * .7) * .16 + jalan, detik * .55 + jalan * 4, 0);
          orbit.rotation.y = detik * .32 + jalan * 3;
          benda.forEach((b, i) => {
            b.rotation.set(detik * .5 + i, detik * .7 + i, 0);
            b.position.y = Math.sin(detik * 1.1 + i * 1.05) * .22;
          });
          // Layar sempit: mundur sedikit supaya orbitnya tidak terpotong
          camera.position.z = 9 * Math.max(1, 1.32 / camera.aspect);
        },
        bersihkan: () => scene.traverse((o) => {
          if (!(o instanceof Mesh)) return;
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose(); m.dispose(); });
        }),
      };
    },
  };
}
