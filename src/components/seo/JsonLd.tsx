/** Data terstruktur untuk mesin pencari */
export default function JsonLd({ data }: { data: object }) {
  // `<` di-escape supaya isi data tidak bisa menutup tag script
  return <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
