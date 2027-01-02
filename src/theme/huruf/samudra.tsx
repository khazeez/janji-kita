import { Nunito, Pirata_One } from 'next/font/google';
import { bungkus } from './bungkus';

const pirata = Pirata_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const nunito = Nunito({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(pirata.variable, nunito.variable);
