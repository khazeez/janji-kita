import { Anton, Archivo } from 'next/font/google';
import { bungkus } from './bungkus';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const archivo = Archivo({ subsets: ['latin'], variable: '--f-body', preload: false });

export default bungkus(anton.variable, archivo.variable);
