import { Jost } from 'next/font/google';
import { bungkus } from './bungkus';

const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(jost.variable);
