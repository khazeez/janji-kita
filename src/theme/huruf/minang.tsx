import { Mulish, Rakkas } from 'next/font/google';
import { bungkus } from './bungkus';

const rakkas = Rakkas({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mulish = Mulish({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(rakkas.variable, mulish.variable);
