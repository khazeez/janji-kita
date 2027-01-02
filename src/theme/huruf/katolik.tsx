import { Grenze_Gotisch, Spectral } from 'next/font/google';
import { bungkus } from './bungkus';

const grenze = Grenze_Gotisch({ subsets: ['latin'], variable: '--f-display', preload: false });
const spectral = Spectral({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(grenze.variable, spectral.variable);
