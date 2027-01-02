import { Gloock, Hanken_Grotesk } from 'next/font/google';
import { bungkus } from './bungkus';

const gloock = Gloock({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(gloock.variable, hanken.variable);
