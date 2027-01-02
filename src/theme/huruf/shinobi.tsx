import { Bowlby_One, Kumbh_Sans } from 'next/font/google';
import { bungkus } from './bungkus';

const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const kumbh = Kumbh_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(bowlby.variable, kumbh.variable);
