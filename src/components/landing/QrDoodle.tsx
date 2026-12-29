/** Kode QR hiasan, tidak bisa dipindai */
export default function QrDoodle({ className }: { className: string }) {
  return (
    <svg viewBox='0 0 11 11' className={className} fill='#1d2b6b' shapeRendering='crispEdges' aria-hidden='true'>
      <path d='M0 0h3v3H0zM8 0h3v3H8zM0 8h3v3H0zM4 0h1v2H4zM6 1h1v2H6zM4 3h2v1H4zM0 4h2v1H0zM3 5h1v2H3zM5 5h2v1H5zM8 4h1v2H8zM10 4h1v1h-1zM0 6h1v1H0zM6 7h1v1H6zM4 8h1v3H4zM8 7h3v1H8zM6 9h2v1H6zM9 9h1v2H9zM6 10h1v1H6z' />
      <path fill='#fffefa' d='M1 1h1v1H1zM9 1h1v1H9zM1 9h1v1H1z' />
    </svg>
  );
}
