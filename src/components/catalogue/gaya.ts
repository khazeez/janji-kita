/** Nama kategori di database → tulisan di layar */
export const segmentLabel = (segment?: string) => (({ elegant: 'elegan', rustic: 'kertas dan kriya' } as Record<string, string>)[(segment || '').toLowerCase()] || (segment || '').toLowerCase());
