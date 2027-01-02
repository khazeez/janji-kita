import { Bangers, Comic_Neue } from 'next/font/google';
import { bungkus } from './bungkus';

const bangers = Bangers({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const comic = Comic_Neue({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(bangers.variable, comic.variable);
