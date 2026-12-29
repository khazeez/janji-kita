'use client';

import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import ImageUploadField from './ImageUploadField';
import { TextField } from './fields';

interface Props {
  data: AllInvitationData;
  onTitleChange: (title: string) => void;
  /** Hanya kolom yang berubah, supaya unggahan yang lama selesai tidak menimpa ketikan terbaru */
  onChange: (patch: Partial<InvitationDataUser>) => void;
}

type Side = 'groom' | 'bride';

export default function EditorBasic({ data, onTitleChange, onChange }: Props) {
  const category = toCategory(data.eventCategory);
  const isWedding = category === 'wedding';
  const info = CATEGORY_INFO[category];
  const user = data.invitationDataUser;

  const person = (side: Side, heading: string) => {
    const field = (name: 'FullName' | 'NickName' | 'ParentName' | 'Instagram' | 'PhotoUrl') =>
      `${side}${name}` as keyof InvitationDataUser;
    const input = (name: Parameters<typeof field>[0]) => ({
      // Instagram dan data penyelenggara memang boleh kosong, jadi tidak ditandai
      name: `${side}${name}`,
      optional: name === 'Instagram' || (!isWedding && !info.titleFor),
      value: (user[field(name)] as string) || '',
      onChange: (value: string) => onChange({ [field(name)]: value }),
    });
    return (
      <section className='space-y-5'>
        <h3 className='text-lg font-bold text-white'>{heading}</h3>
        {isWedding && <TextField label='Nama panggilan' maxLength={100} {...input('NickName')} />}
        <TextField label={isWedding ? 'Nama lengkap' : 'Nama'} maxLength={100} {...input('FullName')} />
        {category !== 'corporate' && category !== 'other' && category !== 'gathering' && (
          <TextField label='Nama orang tua' placeholder='Bapak Ahmad & Ibu Siti' {...input('ParentName')} />
        )}
        <TextField label='Instagram (opsional)' placeholder='username' {...input('Instagram')} />
        <ImageUploadField
          label={info.titleFor || isWedding ? 'Foto' : 'Foto atau logo (opsional)'}
          {...input('PhotoUrl')}
          folder={`invitations/${data.invitationId}/bride-groom`}
          prefix={side}
        />
      </section>
    );
  };

  return (
    <div className='space-y-10'>
      {isWedding ? (
        <>
          {person('groom', 'Mempelai pria')}
          {person('bride', 'Mempelai wanita')}
        </>
      ) : (
        <>
          <TextField label='Nama acara' name='eventTitle' value={data.eventTitle || ''} onChange={onTitleChange} maxLength={100} />
          {person('groom', info.personLabel)}
        </>
      )}
    </div>
  );
}
