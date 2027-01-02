import { Kaushan_Script, Libre_Caslon_Text } from 'next/font/google';
import { bungkus } from './bungkus';

const kaushan = Kaushan_Script({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const caslon = Libre_Caslon_Text({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(kaushan.variable, caslon.variable);
