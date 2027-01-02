import { Aladin, Amiri, Readex_Pro } from 'next/font/google';
import { bungkus } from './bungkus';

const aladin = Aladin({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const amiri = Amiri({ weight: '700', subsets: ['arabic'], variable: '--f-arab', preload: false });
const readex = Readex_Pro({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(aladin.variable, amiri.variable, readex.variable);
