import { Bodoni_Moda, Figtree } from 'next/font/google';
import { bungkus } from './bungkus';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const figtree = Figtree({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(bodoni.variable, figtree.variable);
