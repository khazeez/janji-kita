import { Baloo_2, Chango } from 'next/font/google';
import { bungkus } from './bungkus';

const chango = Chango({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const baloo = Baloo_2({ weight: ['500', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(chango.variable, baloo.variable);
