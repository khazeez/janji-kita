import { Alegreya, Macondo_Swash_Caps, Noto_Sans_Javanese } from 'next/font/google';
import { bungkus } from './bungkus';

const macondo = Macondo_Swash_Caps({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const aksara = Noto_Sans_Javanese({ weight: '400', subsets: ['javanese'], variable: '--f-aksara', preload: false });
const alegreya = Alegreya({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(macondo.variable, aksara.variable, alegreya.variable);
