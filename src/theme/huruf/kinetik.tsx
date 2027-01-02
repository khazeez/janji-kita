import { Sora, Unbounded } from 'next/font/google';
import { bungkus } from './bungkus';

const unbounded = Unbounded({ subsets: ['latin'], variable: '--f-display', preload: false });
const sora = Sora({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(unbounded.variable, sora.variable);
