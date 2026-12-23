export type TemplateId = 'storybook-fireside' | 'door-santa';

export type BgmTrackId = 'silent-night' | 'winter-bells' | 'joy-chimes';

export interface CardData {
  template: TemplateId;
  toName: string;
  fromName: string;
  coverLine1: string;
  coverHighlight: string;
  coverLine2: string;
  messageBody: string;
  messageHighlight: string;
  closingBody: string;
  bgm: BgmTrackId;
}

export interface TemplateDefinition {
  id: TemplateId;
  title: string;
  subtitle: string;
  badge: string;
  pagesCount: number;
  previewImage: string;
  defaults: Omit<CardData, 'template'>;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'storybook-fireside',
    title: 'Fireside Santa Storybook',
    subtitle: '3 pages: Fireside Santa • Snowy Gifts • Village Church',
    badge: '3-Page Flip Card',
    pagesCount: 3,
    previewImage: '/art/t1-cover-bg.jpg',
    defaults: {
      toName: 'Dearest Friend',
      fromName: 'Mom & Family',
      coverLine1: 'Wishing you and your family a very',
      coverHighlight: 'Merry Christmas',
      coverLine2: 'and a Happy New Year!',
      messageBody: 'May your Christmas be filled with love, laughter and endless joy.',
      messageHighlight: 'Have a Blessed Christmas!',
      closingBody: 'Thank you for being a part of our Christmas joy!',
      bgm: 'silent-night',
    },
  },
  {
    id: 'door-santa',
    title: 'Double-Door Golden Tree Reveal',
    subtitle: 'Santa Sign splits open with a glowing golden tree to Snowman Village',
    badge: '3D Split-Door Reveal',
    pagesCount: 2,
    previewImage: '/art/t2-cover-bg.jpg',
    defaults: {
      toName: 'Dearest Friend',
      fromName: 'Mom & Family',
      coverLine1: '&',
      coverHighlight: 'Merry Christmas',
      coverLine2: 'Happy New Year',
      messageBody:
        'May the magic of Christmas fill your heart with joy, your home with peace and your life with happiness.',
      messageHighlight: 'Merry Christmas!',
      closingBody: '',
      bgm: 'joy-chimes',
    },
  },
];

export const BGM_TRACKS: { id: BgmTrackId; title: string; subtitle: string }[] = [
  { id: 'silent-night', title: 'Silent Night', subtitle: 'Warm Music Box' },
  { id: 'winter-bells', title: 'Winter Starlight', subtitle: 'Crystal Chimes' },
  { id: 'joy-chimes', title: 'We Wish You Joy', subtitle: 'Festive Bells' },
];

export function getTemplateDef(id: TemplateId): TemplateDefinition {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function createDefaultCard(id: TemplateId): CardData {
  const def = getTemplateDef(id);
  return {
    template: def.id,
    ...def.defaults,
  };
}
