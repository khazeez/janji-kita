import { Dela_Gothic_One, Shantell_Sans } from 'next/font/google';
import { bungkus } from './bungkus';

const dela = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const shantell = Shantell_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(dela.variable, shantell.variable);
