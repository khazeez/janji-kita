import { Cormorant, Jost } from 'next/font/google';
import { bungkus } from './bungkus';

const cormorant = Cormorant({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(cormorant.variable, jost.variable);
