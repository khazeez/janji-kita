import { Akaya_Kanadaka, Karla, Noto_Sans_Balinese } from 'next/font/google';
import { bungkus } from './bungkus';

const akaya = Akaya_Kanadaka({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const aksara = Noto_Sans_Balinese({ weight: '400', subsets: ['balinese'], variable: '--f-aksara', preload: false });
const karla = Karla({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(akaya.variable, aksara.variable, karla.variable);
