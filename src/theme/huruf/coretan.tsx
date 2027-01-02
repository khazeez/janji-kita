import { Gochi_Hand, Patrick_Hand } from 'next/font/google';
import { bungkus } from './bungkus';

const gochi = Gochi_Hand({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const patrick = Patrick_Hand({ weight: '400', subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(gochi.variable, patrick.variable);
