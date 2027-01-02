import { Familjen_Grotesk } from 'next/font/google';
import { bungkus } from './bungkus';

const grotesk = Familjen_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(grotesk.variable);
