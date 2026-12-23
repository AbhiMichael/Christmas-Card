import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { BgmTrackId, CardData, TemplateId, createDefaultCard } from '../types/card';

interface CompactPayload {
  t: TemplateId;
  to: string;
  fr: string;
  c1: string;
  ch: string;
  c2: string;
  mb: string;
  mh: string;
  cb: string;
  b: BgmTrackId;
}

const VALID_TEMPLATES = new Set<TemplateId>(['storybook-fireside', 'door-santa']);
const VALID_BGMS = new Set<BgmTrackId>(['silent-night', 'winter-bells', 'joy-chimes']);

export function buildCardShareUrl(card: CardData): string {
  const payload: CompactPayload = {
    t: card.template,
    to: card.toName.trim(),
    fr: card.fromName.trim(),
    c1: card.coverLine1.trim(),
    ch: card.coverHighlight.trim(),
    c2: card.coverLine2.trim(),
    mb: card.messageBody.trim(),
    mh: card.messageHighlight.trim(),
    cb: card.closingBody.trim(),
    b: card.bgm,
  };

  const compressed = compressToEncodedURIComponent(JSON.stringify(payload));
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/card?c=${compressed}`;
}

export function parseCardFromUrl(): { isCardView: boolean; cardData: CardData | null } {
  if (typeof window === 'undefined') {
    return { isCardView: false, cardData: null };
  }

  const url = new URL(window.location.href);
  const encoded = url.searchParams.get('c');
  const isCardPath = url.pathname === '/card' || url.pathname === '/card/';

  if (encoded) {
    try {
      const jsonStr = decompressFromEncodedURIComponent(encoded);
      if (jsonStr) {
        const parsed = JSON.parse(jsonStr) as Partial<CompactPayload>;
        const template: TemplateId =
          parsed.t && VALID_TEMPLATES.has(parsed.t) ? parsed.t : 'storybook-fireside';
        const base = createDefaultCard(template);
        const bgm: BgmTrackId =
          parsed.b && VALID_BGMS.has(parsed.b) ? parsed.b : base.bgm;

        return {
          isCardView: true,
          cardData: {
            template,
            toName: parsed.to ?? base.toName,
            fromName: parsed.fr ?? base.fromName,
            coverLine1: parsed.c1 ?? base.coverLine1,
            coverHighlight: parsed.ch ?? base.coverHighlight,
            coverLine2: parsed.c2 ?? base.coverLine2,
            messageBody: parsed.mb || base.messageBody,
            messageHighlight: parsed.mh ?? base.messageHighlight,
            closingBody: parsed.cb ?? base.closingBody,
            bgm,
          },
        };
      }
    } catch {
      // Fallback below
    }
  }

  const tParam = url.searchParams.get('t') as TemplateId | null;
  if (isCardPath || (tParam && VALID_TEMPLATES.has(tParam))) {
    const template: TemplateId =
      tParam && VALID_TEMPLATES.has(tParam) ? tParam : 'storybook-fireside';
    return {
      isCardView: true,
      cardData: createDefaultCard(template),
    };
  }

  return { isCardView: false, cardData: null };
}

export async function shareCardNative(
  url: string,
  toName: string
): Promise<'shared' | 'copied' | 'failed'> {
  const cleanTo = toName.replace(/[,!]+$/, '').trim();
  const title = cleanTo
    ? `🎄 A Christmas Card for ${cleanTo} ✨`
    : '🎄 A Special Christmas Card For You ✨';
  const text =
    'I sent you an interactive Christmas card filled with music, snow, and warm wishes. Tap to open it:';

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  const copied = await copyToClipboard(url);
  return copied ? 'copied' : 'failed';
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function buildWhatsAppUrl(cardUrl: string, toName: string): string {
  const cleanTo = toName.replace(/[,!]+$/, '').trim();
  const intro = cleanTo
    ? `🎄 *Merry Christmas, ${cleanTo}!* ✨\nI made a special interactive Christmas card for you. Tap the link below to open it:`
    : `🎄 *Merry Christmas!* ✨\nI made a special interactive Christmas card for you. Tap the link below to open it:`;
  return `https://wa.me/?text=${encodeURIComponent(`${intro}\n${cardUrl}`)}`;
}
