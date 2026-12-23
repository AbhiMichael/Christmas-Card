import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MessageCircle,
  Music,
  Pencil,
  RotateCcw,
  Share2,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { CardData } from '../types/card';
import { audioEngine } from '../utils/audioEngine';
import { buildWhatsAppUrl, copyToClipboard, shareCardNative } from '../utils/shareLink';
import { HolidayCanvas } from './HolidayCanvas';

export type EditableFieldKey =
  | 'toName'
  | 'fromName'
  | 'coverLine1'
  | 'coverHighlight'
  | 'coverLine2'
  | 'messageBody'
  | 'messageHighlight'
  | 'closingBody';

interface ReferenceCardStageProps {
  card: CardData;
  isStandalone?: boolean;
  editable?: boolean;
  activePage?: number; // controlled page index for editor (T1: 0,1,2 | T2: 0,1)
  onChangePage?: (page: number) => void;
  onUpdateField?: (key: EditableFieldKey, value: string) => void;
  previewDoorTrigger?: number;
  shareUrl?: string;
}

const FIELD_LABELS: Record<EditableFieldKey, { label: string; multiline?: boolean; placeholder: string }> = {
  toName: { label: 'To (Recipient Name)', placeholder: 'e.g. Dearest Friend' },
  fromName: { label: 'From (Your Name)', placeholder: 'e.g. Mom & Family' },
  coverLine1: { label: 'Cover Top Line', placeholder: 'e.g. Wishing you and your family a very' },
  coverHighlight: { label: 'Cover Main Greeting', placeholder: 'e.g. Merry Christmas' },
  coverLine2: { label: 'Cover Bottom Line', placeholder: 'e.g. and a Happy New Year!' },
  messageBody: {
    label: 'Christmas Wishes Message',
    multiline: true,
    placeholder: 'Write your heartfelt Christmas wishes...',
  },
  messageHighlight: { label: 'Message Highlight Greeting', placeholder: 'e.g. Have a Blessed Christmas!' },
  closingBody: {
    label: 'Closing Gratitude Message',
    multiline: true,
    placeholder: 'e.g. Thank you for being a part of our Christmas joy!',
  },
};

const StarDivider: React.FC<{ variant?: 'star' | 'heart' }> = ({ variant = 'star' }) => (
  <div className="my-1.5 flex items-center justify-center gap-2.5">
    <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#b8862d]" />
    {variant === 'heart' ? (
      <span className="text-sm leading-none text-[#c8161d] drop-shadow-sm">♥</span>
    ) : (
      <span className="text-sm leading-none text-[#d4961a] drop-shadow-sm">★</span>
    )}
    <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#b8862d]" />
  </div>
);

export const ReferenceCardStage: React.FC<ReferenceCardStageProps> = ({
  card,
  isStandalone = true,
  editable = false,
  activePage,
  onChangePage,
  onUpdateField,
  previewDoorTrigger = 0,
  shareUrl,
}) => {
  // Internal page state (used when standalone viewer)
  const [internalPage, setInternalPage] = useState(0);
  const currentPage = activePage !== undefined ? activePage : internalPage;

  // Template 2 3D door reveal phase: 'cover' | 'opening' | 'opened'
  const [doorPhase, setDoorPhase] = useState<'cover' | 'opening' | 'opened'>('cover');
  const [editingField, setEditingField] = useState<EditableFieldKey | null>(null);

  const [burstKey, setBurstKey] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  useEffect(() => {
    const unsub = audioEngine.subscribe(setIsPlayingMusic);
    setIsPlayingMusic(audioEngine.getIsPlaying());
    return unsub;
  }, []);

  // Reset state when switching templates
  useEffect(() => {
    setInternalPage(0);
    setDoorPhase('cover');
    setEditingField(null);
  }, [card.template]);

  // Trigger 3D door animation from studio preview button
  useEffect(() => {
    if (previewDoorTrigger > 0 && card.template === 'door-santa') {
      runDoorOpenSequence();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDoorTrigger]);

  const setPage = (p: number) => {
    setInternalPage(p);
    onChangePage?.(p);
  };

  const runDoorOpenSequence = () => {
    setDoorPhase('opening');
    setBurstKey((k) => k + 1);
    audioEngine.playUnwrapChime();
    audioEngine.startBgm(card.bgm);

    window.setTimeout(() => {
      setBurstKey((k) => k + 1);
    }, 500);

    window.setTimeout(() => {
      setDoorPhase('opened');
      setPage(1);
    }, 1850);
  };

  const handleOpenTemplate1 = () => {
    setBurstKey((k) => k + 1);
    audioEngine.playUnwrapChime();
    audioEngine.startBgm(card.bgm);
    setPage(1);
  };

  const handleFlipTemplate1 = (targetPage: number) => {
    setBurstKey((k) => k + 1);
    audioEngine.playBellTap(targetPage + 2);
    setPage(targetPage);
  };

  const handleReplay = () => {
    setEditingField(null);
    if (card.template === 'door-santa') {
      setDoorPhase('cover');
      setPage(0);
    } else {
      setPage(0);
    }
    audioEngine.playSparkleBurst();
  };

  const handleFieldClick = (e: React.MouseEvent, key: EditableFieldKey) => {
    if (!editable) return;
    e.stopPropagation();
    setEditingField(key);
  };

  const editableWrapClass = (key: EditableFieldKey) =>
    editable
      ? `relative cursor-pointer rounded-lg px-1.5 py-0.5 transition hover:bg-amber-900/10 hover:ring-1 hover:ring-rose-500/50 ${
          editingField === key ? 'bg-rose-500/12 ring-2 ring-rose-600' : 'ring-1 ring-dashed ring-amber-800/25'
        }`
      : '';

  const effectiveShareUrl =
    shareUrl || (typeof window !== 'undefined' ? window.location.href : '');

  const handleShareClick = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      const res = await shareCardNative(effectiveShareUrl, card.toName);
      if (res === 'shared') return;
      if (res === 'copied') {
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2400);
        return;
      }
    }
    setShowShareModal(true);
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(effectiveShareUrl);
    if (ok) {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2400);
    }
  };

  // Helper to render Template 2 Cover Content (reused for left/right 3D doors during split!)
  const renderT2CoverContent = (interactiveLayer: boolean) => (
    <div className="relative h-full w-full overflow-hidden bg-[#faf0dc]">
      <img
        src="/art/t2-cover-bg.jpg"
        alt="Merry Christmas Santa Cover"
        className="h-full w-full object-cover object-center select-none pointer-events-none"
      />
      {/* Text on Wooden Signboard (35.5% to 50% vertical) */}
      <div className="absolute inset-x-0 top-[35.5%] h-[14.5%] flex flex-col items-center justify-center px-10 text-center">
        <div
          onClick={(e) => interactiveLayer && handleFieldClick(e, 'coverHighlight')}
          className={interactiveLayer ? editableWrapClass('coverHighlight') : ''}
        >
          <span className="block font-card-crimson text-[26px] leading-[1.02] text-[#b91c1c] drop-shadow-[0_1px_0_rgba(255,248,230,0.85)] sm:text-[31px]">
            {card.coverHighlight}
          </span>
        </div>
      </div>

      {/* Text just below the signboard (52% to 74%) */}
      <div className="absolute inset-x-0 top-[52%] flex flex-col items-center px-8 text-center">
        <div
          onClick={(e) => interactiveLayer && handleFieldClick(e, 'coverLine1')}
          className={interactiveLayer ? editableWrapClass('coverLine1') : ''}
        >
          <span className="font-card-body text-lg font-semibold text-[#2c1810]">
            {card.coverLine1}
          </span>
        </div>

        <div
          onClick={(e) => interactiveLayer && handleFieldClick(e, 'coverLine2')}
          className={interactiveLayer ? editableWrapClass('coverLine2') : ''}
        >
          <span className="font-card-body text-[19px] font-semibold text-[#2c1810] sm:text-[21px]">
            — {card.coverLine2} —
          </span>
        </div>

        <StarDivider variant="star" />

        {interactiveLayer && !editable && (
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runDoorOpenSequence();
            }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2.1, repeat: Infinity }}
            className="mt-2 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#b91c1c] to-[#d97706] px-5 py-2 text-xs font-bold tracking-wider text-white shadow-[0_6px_20px_rgba(185,28,28,0.35)] uppercase cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tap to Open Card
          </motion.button>
        )}
      </div>
    </div>
  );

  // Sync doorPhase if studio switches between cover (0) and inside (1) directly
  const effectiveDoorPhase =
    editable && doorPhase !== 'opening'
      ? currentPage === 0
        ? 'cover'
        : 'opened'
      : doorPhase;

  return (
    <div
      className={`mobile-stage ${
        isStandalone ? 'mobile-stage-framed' : 'h-full w-full rounded-[24px]'
      } bg-[#faf0dc] select-none`}
    >
      {/* Interactive Snow & Golden Sparkle Particles */}
      <HolidayCanvas template={card.template} burstKey={burstKey} interactive={!editable} />

      {/* ==================== TEMPLATE 1: 3-PAGE STORYBOOK CARD ==================== */}
      {card.template === 'storybook-fireside' && (
        <div className="relative z-20 h-full w-full perspective-1200 overflow-hidden">
          <AnimatePresence mode="wait">
            {currentPage === 0 && (
              <motion.div
                key="t1-p1"
                initial={{ opacity: 0, rotateY: -20 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{
                  rotateY: -92,
                  opacity: 0,
                  transition: { duration: 0.65, ease: [0.4, 0, 0.2, 1] },
                }}
                style={{ transformOrigin: 'left center' }}
                onClick={() => !editable && handleOpenTemplate1()}
                className={`relative h-full w-full preserve-3d ${!editable ? 'cursor-pointer' : ''}`}
              >
                <img
                  src="/art/t1-cover-bg.jpg"
                  alt="Fireside Santa Cover"
                  className="h-full w-full object-cover object-center pointer-events-none"
                />

                {/* Upper-Half Editable Cover Typography */}
                <div className="absolute inset-x-0 top-[13%] flex flex-col items-center px-9 text-center">
                  <div
                    onClick={(e) => handleFieldClick(e, 'coverLine1')}
                    className={editableWrapClass('coverLine1')}
                  >
                    <p className="font-card-body text-[21px] leading-snug font-semibold text-[#2c1810] sm:text-[23px]">
                      {card.coverLine1}
                    </p>
                  </div>

                  <div
                    onClick={(e) => handleFieldClick(e, 'coverHighlight')}
                    className={`mt-1 ${editableWrapClass('coverHighlight')}`}
                  >
                    <h1 className="font-card-crimson text-[36px] leading-tight text-[#c8161d] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)] sm:text-[42px]">
                      {card.coverHighlight}
                    </h1>
                  </div>

                  <div
                    onClick={(e) => handleFieldClick(e, 'coverLine2')}
                    className={`mt-0.5 ${editableWrapClass('coverLine2')}`}
                  >
                    <p className="font-card-body text-[21px] leading-snug font-semibold text-[#2c1810] sm:text-[23px]">
                      {card.coverLine2}
                    </p>
                  </div>

                  <StarDivider variant="star" />

                  {!editable && (
                    <motion.div
                      animate={{ opacity: [0.75, 1, 0.75], scale: [1, 1.04, 1] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#c8161d] px-4 py-1.5 text-[11px] font-bold tracking-wider text-white shadow-md uppercase"
                    >
                      <Sparkles className="h-3 w-3" />
                      Tap to Open Card
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {currentPage === 1 && (
              <motion.div
                key="t1-p2"
                initial={{ rotateY: 55, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -65, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="relative h-full w-full preserve-3d"
              >
                <img
                  src="/art/t1-page2-bg.jpg"
                  alt="Snowy Gifts Wishes Page"
                  className="h-full w-full object-cover object-center pointer-events-none"
                />

                {/* Middle Editable Message Section with To & From */}
                <div className="absolute inset-x-0 top-[16.5%] bottom-[34%] flex flex-col items-center justify-center px-8 text-center">
                  {/* TO Section */}
                  <div
                    onClick={(e) => handleFieldClick(e, 'toName')}
                    className={`mb-1.5 ${editableWrapClass('toName')}`}
                  >
                    <p className="font-card-body text-[17px] font-bold text-[#8c1d18] sm:text-[18px]">
                      To {card.toName},
                    </p>
                  </div>

                  {/* Main Wishes Message */}
                  <div
                    onClick={(e) => handleFieldClick(e, 'messageBody')}
                    className={`max-w-[310px] ${editableWrapClass('messageBody')}`}
                  >
                    <p className="font-card-body text-[20px] leading-[1.35] font-semibold text-[#2c1810] sm:text-[22px]">
                      {card.messageBody}
                    </p>
                  </div>

                  <StarDivider variant="star" />

                  {/* Crimson Highlight Headline */}
                  <div
                    onClick={(e) => handleFieldClick(e, 'messageHighlight')}
                    className={editableWrapClass('messageHighlight')}
                  >
                    <h2 className="font-card-crimson text-[29px] leading-tight text-[#c8161d] sm:text-[33px]">
                      {card.messageHighlight}
                    </h2>
                  </div>

                  {/* FROM Section */}
                  <div
                    onClick={(e) => handleFieldClick(e, 'fromName')}
                    className={`mt-2 ${editableWrapClass('fromName')}`}
                  >
                    <p className="font-card-body text-[17px] font-bold text-[#8c1d18] sm:text-[18px]">
                      From, {card.fromName}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {currentPage === 2 && (
              <motion.div
                key="t1-p3"
                initial={{ rotateY: 55, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -55, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="relative h-full w-full preserve-3d"
              >
                <img
                  src="/art/t1-page3-bg.jpg"
                  alt="Snowy Church Closing Page"
                  className="h-full w-full object-cover object-center pointer-events-none"
                />

                {/* Middle Closing Gratitude Message */}
                <div className="absolute inset-x-0 top-[29%] bottom-[35%] flex flex-col items-center justify-center px-8 text-center">
                  <div
                    onClick={(e) => handleFieldClick(e, 'closingBody')}
                    className={`max-w-[300px] ${editableWrapClass('closingBody')}`}
                  >
                    <p className="font-card-body text-[23px] leading-[1.35] font-semibold text-[#2c1810] sm:text-[25px]">
                      {card.closingBody}
                    </p>
                  </div>

                  <StarDivider variant="heart" />

                  <div
                    onClick={(e) => handleFieldClick(e, 'fromName')}
                    className={`mt-1 ${editableWrapClass('fromName')}`}
                  >
                    <p className="font-card-body text-[18px] font-bold text-[#8c1d18]">
                      With love, {card.fromName}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ==================== TEMPLATE 2: 3D SPLIT-DOOR GOLDEN TREE REVEAL ==================== */}
      {card.template === 'door-santa' && (
        <div className="relative z-20 h-full w-full perspective-1200 overflow-hidden">
          {/* LAYER 1 (Underneath): Inside Wishes Page OR Golden Tree Reveal */}
          {effectiveDoorPhase !== 'opened' ? (
            <div className="absolute inset-0">
              {/* Radiant Golden Christmas Tree behind the splitting doors */}
              <img
                src="/art/t2-tree-reveal.jpg"
                alt="Glowing Golden Christmas Tree Reveal"
                className="h-full w-full object-cover object-center"
              />
              {/* Animated golden light aura & swirling halo */}
              <div
                className="animate-golden-pulse pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(255, 243, 176, 0.45) 0%, transparent 65%)',
                }}
              />
            </div>
          ) : (
            <motion.div
              key="t2-inside"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full"
            >
              <img
                src="/art/t2-inside-bg.jpg"
                alt="Snowman Village Wishes Page"
                className="h-full w-full object-cover object-center pointer-events-none"
              />

              {/* Middle Editable Message Section with To & From */}
              <div className="absolute inset-x-0 top-[18%] bottom-[34%] flex flex-col items-center justify-center px-8 text-center">
                {/* TO Section */}
                <div
                  onClick={(e) => handleFieldClick(e, 'toName')}
                  className={`mb-1.5 ${editableWrapClass('toName')}`}
                >
                  <p className="font-card-body text-[17px] font-bold text-[#8c1d18] sm:text-[18px]">
                    To {card.toName},
                  </p>
                </div>

                {/* Wishes Message */}
                <div
                  onClick={(e) => handleFieldClick(e, 'messageBody')}
                  className={`max-w-[310px] ${editableWrapClass('messageBody')}`}
                >
                  <p className="font-card-body text-[19.5px] leading-[1.34] font-semibold text-[#2c1810] sm:text-[21px]">
                    {card.messageBody}
                  </p>
                </div>

                {/* Merry Christmas Crimson Calligraphy */}
                <div
                  onClick={(e) => handleFieldClick(e, 'messageHighlight')}
                  className={`mt-2 ${editableWrapClass('messageHighlight')}`}
                >
                  <h2 className="font-card-crimson text-[31px] leading-tight text-[#c8161d] sm:text-[35px]">
                    {card.messageHighlight}
                  </h2>
                </div>

                <StarDivider variant="star" />

                {/* FROM Section */}
                <div
                  onClick={(e) => handleFieldClick(e, 'fromName')}
                  className={`mt-1 ${editableWrapClass('fromName')}`}
                >
                  <p className="font-card-body text-[17px] font-bold text-[#8c1d18] sm:text-[18px]">
                    From, {card.fromName}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* LAYER 2 (Top): 3D Splitting Double Doors (Left & Right Halves of Santa Cover) */}
          {effectiveDoorPhase !== 'opened' && (
            <div
              onClick={() => {
                if (!editable && effectiveDoorPhase === 'cover') {
                  runDoorOpenSequence();
                }
              }}
              className={`absolute inset-0 preserve-3d ${
                !editable && effectiveDoorPhase === 'cover' ? 'cursor-pointer' : ''
              }`}
            >
              {/* Left Door */}
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: effectiveDoorPhase === 'opening' ? -108 : 0 }}
                transition={{ duration: 1.25, ease: [0.35, 0, 0.2, 1] }}
                style={{
                  clipPath: 'inset(0 50% 0 0)',
                  transformOrigin: 'left center',
                }}
                className="absolute inset-0 preserve-3d shadow-[8px_0_24px_rgba(120,60,10,0.35)]"
              >
                {renderT2CoverContent(effectiveDoorPhase === 'cover')}
                {/* Glowing golden seam edge when opening */}
                {effectiveDoorPhase === 'opening' && (
                  <div className="pointer-events-none absolute inset-y-0 left-[49%] w-1.5 bg-amber-300 blur-[2px]" />
                )}
              </motion.div>

              {/* Right Door */}
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: effectiveDoorPhase === 'opening' ? 108 : 0 }}
                transition={{ duration: 1.25, ease: [0.35, 0, 0.2, 1] }}
                style={{
                  clipPath: 'inset(0 0 0 50%)',
                  transformOrigin: 'right center',
                }}
                className="absolute inset-0 preserve-3d shadow-[-8px_0_24px_rgba(120,60,10,0.35)]"
              >
                {renderT2CoverContent(effectiveDoorPhase === 'cover')}
                {effectiveDoorPhase === 'opening' && (
                  <div className="pointer-events-none absolute inset-y-0 right-[49%] w-1.5 bg-amber-300 blur-[2px]" />
                )}
              </motion.div>

              {/* Interactive Cover Text Layer on top when closed & editable so clicks aren't clipped */}
              {effectiveDoorPhase === 'cover' && (
                <div className="absolute inset-0 z-10 pointer-events-none">
                  <div className="pointer-events-auto h-full w-full">
                    {renderT2CoverContent(true)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== FLOATING CONTROLS (VIEWER MODE) ==================== */}
      {!editable && (
        <div
          className="absolute inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3"
          style={{ paddingBottom: isStandalone ? 'var(--sab)' : '0px' }}
        >
          {/* Page Navigation for Template 1 when opened */}
          {card.template === 'storybook-fireside' && currentPage > 0 && (
            <div className="flex items-center gap-2 rounded-full border border-amber-700/25 bg-[#fffaf0]/90 px-2.5 py-1 shadow-md backdrop-blur-md">
              <button
                type="button"
                onClick={() => handleFlipTemplate1(Math.max(0, currentPage - 1))}
                className="flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-bold text-[#7c2d12] hover:bg-amber-100 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {[0, 1, 2].map((dot) => (
                  <button
                    key={dot}
                    type="button"
                    onClick={() => handleFlipTemplate1(dot)}
                    aria-label={`Go to page ${dot + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      currentPage === dot ? 'w-5 bg-[#c8161d]' : 'w-2 bg-amber-900/25'
                    }`}
                  />
                ))}
              </div>
              {currentPage < 2 ? (
                <button
                  type="button"
                  onClick={() => handleFlipTemplate1(currentPage + 1)}
                  className="flex items-center gap-0.5 rounded-full bg-[#c8161d] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Cover
                </button>
              )}
            </div>
          )}

          {/* Action Pill Bar (Music, Sparkle, Replay, Share) */}
          {(currentPage > 0 || doorPhase === 'opened') && (
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => audioEngine.toggleBgm(card.bgm)}
                className="flex items-center gap-1 rounded-full border border-amber-900/15 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#3a161c] shadow-md backdrop-blur-md active:scale-95 cursor-pointer"
              >
                {isPlayingMusic ? (
                  <>
                    <Music className="h-3.5 w-3.5 text-[#c8161d] animate-pulse" />
                    <span>Music</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-amber-900/60" />
                    <span>Muted</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setBurstKey((k) => k + 1);
                  audioEngine.playSparkleBurst();
                }}
                className="flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-50/95 px-3 py-1.5 text-[11px] font-semibold text-amber-950 shadow-md backdrop-blur-md active:scale-95 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>Sparkle</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="flex items-center justify-center rounded-full border border-amber-900/15 bg-white/90 p-1.5 text-amber-950/80 shadow-md backdrop-blur-md active:scale-95 cursor-pointer"
                title="Replay opening animation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              {isStandalone && (
                <button
                  type="button"
                  onClick={handleShareClick}
                  className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#c8161d] to-[#d97706] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md active:scale-95 cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== INLINE CLICK-TO-EDIT POPOVER (EDITOR MODE) ==================== */}
      <AnimatePresence>
        {editable && editingField && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="absolute inset-x-3 bottom-3 z-40 rounded-2xl border border-amber-400/70 bg-white/97 p-3.5 shadow-[0_16px_45px_rgba(44,24,16,0.28)] backdrop-blur-md"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-ui text-xs font-bold text-[#9f1239]">
                <Pencil className="h-3.5 w-3.5" />
                Edit {FIELD_LABELS[editingField].label}
              </span>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="flex items-center gap-1 rounded-full bg-[#c8161d] px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
              >
                <Check className="h-3 w-3" />
                Done
              </button>
            </div>

            {FIELD_LABELS[editingField].multiline ? (
              <textarea
                autoFocus
                rows={3}
                value={card[editingField]}
                onChange={(e) => onUpdateField?.(editingField, e.target.value)}
                placeholder={FIELD_LABELS[editingField].placeholder}
                className="w-full resize-none rounded-xl border border-amber-900/20 bg-[#fffaf2] px-3 py-2 font-ui text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
              />
            ) : (
              <input
                autoFocus
                type="text"
                value={card[editingField]}
                onChange={(e) => onUpdateField?.(editingField, e.target.value)}
                placeholder={FIELD_LABELS[editingField].placeholder}
                className="w-full rounded-xl border border-amber-900/20 bg-[#fffaf2] px-3 py-2 font-ui text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Copied Toast */}
      <AnimatePresence>
        {copiedToast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 shadow-xl"
          >
            <Check className="h-4 w-4 text-emerald-600" />
            Card link copied! Ready to send.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-amber-300/70 bg-[#fffdf8] p-5 text-[#2c1810] shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-amber-900/10">
                <div>
                  <h3 className="font-ui text-sm font-bold text-[#9f1239]">
                    Share This Christmas Card
                  </h3>
                  <p className="font-ui text-xs text-amber-900/70">
                    Only this final card link will be shared
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="rounded-full p-1.5 text-amber-900/60 hover:bg-amber-900/5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={buildWhatsAppUrl(effectiveShareUrl, card.toName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-sm transition active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center justify-center gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950 transition active:scale-[0.98] cursor-pointer"
                >
                  <Copy className="h-4 w-4 text-amber-700" />
                  Copy Card Link
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
