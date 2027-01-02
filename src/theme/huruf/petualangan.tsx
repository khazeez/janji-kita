import { Pixelify_Sans, Space_Mono } from 'next/font/google';
import { bungkus } from './bungkus';

const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--f-display', preload: false });
const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(pixel.variable, mono.variable);
