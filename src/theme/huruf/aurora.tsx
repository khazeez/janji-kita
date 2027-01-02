import { Plus_Jakarta_Sans } from 'next/font/google';
import { bungkus } from './bungkus';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(jakarta.variable);
