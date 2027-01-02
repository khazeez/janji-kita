import { Baloo_2, Share_Tech_Mono } from 'next/font/google';
import { bungkus } from './bungkus';

const baloo = Baloo_2({ subsets: ['latin'], variable: '--f-body', preload: false });
const mono = Share_Tech_Mono({ weight: '400', subsets: ['latin'], variable: '--f-mono', preload: false });

export default bungkus(baloo.variable, mono.variable);
