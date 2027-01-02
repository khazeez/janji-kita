import { Mukta, Yatra_One } from 'next/font/google';
import { bungkus } from './bungkus';

const yatra = Yatra_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mukta = Mukta({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(yatra.variable, mukta.variable);
