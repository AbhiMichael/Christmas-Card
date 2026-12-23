import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Heart,
  MessageCircle,
  Music,
  Play,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BGM_TRACKS,
  CardData,
  TEMPLATES,
  TemplateId,
  createDefaultCard,
} from '../types/card';
import { audioEngine } from '../utils/audioEngine';
import {
  buildCardShareUrl,
  buildWhatsAppUrl,
  copyToClipboard,
  shareCardNative,
} from '../utils/shareLink';
import { EditableFieldKey, ReferenceCardStage } from './ReferenceCardStage';

export const CardStudio: React.FC = () => {
  // null = template selection view; non-null = clicked & editing that template
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | null>(null);
  const [card, setCard] = useState<CardData>(() => createDefaultCard('storybook-fireside'));
  const [activePage, setActivePage] = useState(0);
  const [doorTrigger, setDoorTrigger] = useState(0);
  const [isPlayingPreviewBgm, setIsPlayingPreviewBgm] = useState(false);

  const [finalizedUrl, setFinalizedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => buildCardShareUrl(card), [card]);

  const handleChooseTemplate = (id: TemplateId) => {
    setSelectedTemplate(id);
    setCard(createDefaultCard(id));
    // Jump right to Page 1 / Inside or Cover cleanly; start on Cover (0) so she sees full card
    setActivePage(0);
    audioEngine.stopBgm();
    setIsPlayingPreviewBgm(false);
  };

  const handleUpdateField = (key: EditableFieldKey, value: string) => {
    setCard((prev) => ({ ...prev, [key]: value }));
  };

  const handleTogglePreviewMusic = () => {
    const playing = audioEngine.toggleBgm(card.bgm);
    setIsPlayingPreviewBgm(playing);
  };

  const handleTestDoorAnimation = () => {
    setActivePage(0);
    setDoorTrigger((n) => n + 1);
  };

  const handleFinalizeAndOpen = () => {
    const url = buildCardShareUrl(card);
    setFinalizedUrl(url);
    audioEngine.stopBgm();
    setIsPlayingPreviewBgm(false);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyFinal = async () => {
    if (!finalizedUrl) return;
    const ok = await copyToClipboard(finalizedUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (!finalizedUrl) return;
    const res = await shareCardNative(finalizedUrl, card.toName);
    if (res === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div
      className="min-h-[100dvh] w-full bg-[#fdf6e9] text-[#2c1810] font-ui flex flex-col"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 0%, rgba(253, 224, 170, 0.45), transparent 45%), radial-gradient(circle at 88% 10%, rgba(254, 205, 211, 0.38), transparent 42%)',
      }}
    >
      {/* Top Header */}
      <header
        className="sticky top-0 z-30 border-b border-amber-900/10 bg-[#fffdf8]/92 backdrop-blur-xl px-4 py-3"
        style={{ paddingTop: 'max(12px, var(--sat))' }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {selectedTemplate && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTemplate(null);
                  audioEngine.stopBgm();
                  setIsPlayingPreviewBgm(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-900/15 bg-white text-[#7c2d12] shadow-sm hover:bg-amber-50 cursor-pointer"
                aria-label="Back to templates"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#c8161d] to-[#d97706] text-white shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-card-crimson text-lg sm:text-xl leading-none text-[#b91c1c]">
                Christmas Card Studio
              </h1>
              <p className="mt-0.5 text-[11px] text-amber-950/65 flex items-center gap-1">
                Crafted with <Heart className="h-2.5 w-2.5 fill-rose-500 text-rose-500" /> for Mom
              </p>
            </div>
          </div>

          {selectedTemplate && (
            <button
              type="button"
              onClick={handleFinalizeAndOpen}
              className="hidden sm:flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c8161d] to-[#d97706] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(185,28,28,0.28)] transition hover:brightness-105 active:scale-95 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Finalize & Open Card
            </button>
          )}
        </div>
      </header>

      {/* ==================== VIEW 1: 2-TEMPLATE PICKER ==================== */}
      {!selectedTemplate ? (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-6 sm:py-10">
          <div className="mb-6 text-center max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-white/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#9f1239] uppercase shadow-sm">
              <Sparkles className="h-3 w-3 text-amber-600" />
              Choose a Christmas Card Template
            </span>
            <h2 className="mt-3 font-card-body text-2xl sm:text-3xl font-bold text-[#2c1810]">
              Tap a card design to edit its To, From & Christmas Wishes
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-amber-950/70">
              Both cards include animated snow, golden sparkles, Christmas music, and a shareable standalone card link.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl">
            {TEMPLATES.map((tpl, idx) => (
              <motion.button
                key={tpl.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleChooseTemplate(tpl.id)}
                className="group relative flex flex-col overflow-hidden rounded-[28px] border-2 border-amber-400/55 bg-[#fffdf8] p-4 text-left shadow-[0_18px_45px_rgba(90,45,20,0.14)] transition hover:border-[#c8161d] cursor-pointer"
              >
                {/* Badge */}
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] font-bold text-[#b91c1c]">
                    Template {idx + 1} • {tpl.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-800 group-hover:translate-x-0.5 transition">
                    Customize →
                  </span>
                </div>

                {/* Card Preview Thumbnail Strip */}
                {tpl.id === 'storybook-fireside' ? (
                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#f5e7ce] p-2">
                    <img
                      src="/art/t1-cover-bg.jpg"
                      alt="Template 1 Page 1"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-700/20 shadow-sm"
                    />
                    <img
                      src="/art/t1-page2-bg.jpg"
                      alt="Template 1 Page 2"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-700/20 shadow-sm"
                    />
                    <img
                      src="/art/t1-page3-bg.jpg"
                      alt="Template 1 Page 3"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-700/20 shadow-sm"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#f5e7ce] p-2">
                    <img
                      src="/art/t2-cover-bg.jpg"
                      alt="Template 2 Cover"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-700/20 shadow-sm"
                    />
                    <img
                      src="/art/t2-tree-reveal.jpg"
                      alt="Template 2 Golden Tree Reveal"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-500/40 shadow-sm"
                    />
                    <img
                      src="/art/t2-inside-bg.jpg"
                      alt="Template 2 Inside"
                      className="aspect-[9/16] w-full rounded-xl object-cover border border-amber-700/20 shadow-sm"
                    />
                  </div>
                )}

                <div className="mt-3.5">
                  <h3 className="font-card-crimson text-xl text-[#b91c1c]">{tpl.title}</h3>
                  <p className="mt-0.5 text-xs text-amber-950/70">{tpl.subtitle}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </main>
      ) : (
        /* ==================== VIEW 2: CLICK-TO-EDIT CARD STUDIO ==================== */
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:grid lg:grid-cols-12 lg:gap-8 px-4 py-4 pb-24 sm:pb-8">
          {/* LEFT/CENTER: Live Click-to-Edit Card Stage */}
          <section className="lg:col-span-6 flex flex-col items-center">
            {/* Page Switcher Bar */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
              {card.template === 'storybook-fireside' ? (
                <>
                  {[
                    { idx: 0, label: 'Page 1: Cover' },
                    { idx: 1, label: 'Page 2: To / Wishes / From' },
                    { idx: 2, label: 'Page 3: Closing' },
                  ].map((p) => (
                    <button
                      key={p.idx}
                      type="button"
                      onClick={() => setActivePage(p.idx)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        activePage === p.idx
                          ? 'bg-[#c8161d] text-white shadow-sm'
                          : 'border border-amber-900/15 bg-white text-[#5c2c16] hover:bg-amber-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActivePage(0)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      activePage === 0
                        ? 'bg-[#c8161d] text-white shadow-sm'
                        : 'border border-amber-900/15 bg-white text-[#5c2c16]'
                    }`}
                  >
                    Front Cover
                  </button>
                  <button
                    type="button"
                    onClick={handleTestDoorAnimation}
                    className="flex items-center gap-1 rounded-full border border-amber-500/50 bg-amber-100 px-3 py-1.5 text-[11px] font-bold text-amber-950 shadow-sm hover:bg-amber-200 cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-amber-700 text-amber-700" />
                    Play 3D Door Open
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage(1)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      activePage === 1
                        ? 'bg-[#c8161d] text-white shadow-sm'
                        : 'border border-amber-900/15 bg-white text-[#5c2c16]'
                    }`}
                  >
                    Inside: To / Wishes / From
                  </button>
                </>
              )}
            </div>

            <p className="mb-2 text-[11px] font-semibold text-[#9f1239]">
              Tap any text directly on the card below to edit it ✏️
            </p>

            {/* 9:16 Interactive Mobile Card Frame */}
            <div className="relative aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-[26px] border-[3px] border-white bg-[#faf0dc] shadow-[0_22px_60px_rgba(72,38,16,0.22)] ring-1 ring-amber-800/20">
              <ReferenceCardStage
                card={card}
                isStandalone={false}
                editable={true}
                activePage={activePage}
                onChangePage={setActivePage}
                onUpdateField={handleUpdateField}
                previewDoorTrigger={doorTrigger}
                shareUrl={shareUrl}
              />
            </div>
          </section>

          {/* RIGHT: Message, To & From Form + Music + Finalize */}
          <section className="lg:col-span-6 mt-6 lg:mt-0 flex flex-col gap-4">
            <div className="rounded-3xl border border-amber-900/12 bg-white/90 p-4 sm:p-5 shadow-sm backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
                <div>
                  <h2 className="font-card-crimson text-xl text-[#b91c1c]">
                    Card Message, To & From
                  </h2>
                  <p className="text-[11px] text-amber-950/65">
                    Edit here or tap any text directly on the card
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage(1)}
                  className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-[#b91c1c] cursor-pointer"
                >
                  View Message Page
                </button>
              </div>

              {/* TO & FROM Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#7c2d12]">To (Friend&apos;s Name)</label>
                  <input
                    type="text"
                    value={card.toName}
                    onFocus={() => setActivePage(1)}
                    onChange={(e) => handleUpdateField('toName', e.target.value)}
                    placeholder="e.g. Dearest Sarah"
                    className="w-full rounded-xl border border-amber-900/15 bg-[#fffaf2] px-3 py-2 text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#7c2d12]">From (Your Name)</label>
                  <input
                    type="text"
                    value={card.fromName}
                    onFocus={() => setActivePage(1)}
                    onChange={(e) => handleUpdateField('fromName', e.target.value)}
                    placeholder="e.g. Mom & Family"
                    className="w-full rounded-xl border border-amber-900/15 bg-[#fffaf2] px-3 py-2 text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
                  />
                </div>
              </div>

              {/* Wishes Message */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#7c2d12]">
                  Christmas Wishes Message
                </label>
                <textarea
                  rows={3}
                  value={card.messageBody}
                  onFocus={() => setActivePage(1)}
                  onChange={(e) => handleUpdateField('messageBody', e.target.value)}
                  className="w-full resize-none rounded-xl border border-amber-900/15 bg-[#fffaf2] px-3 py-2 text-sm leading-relaxed text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
                />
              </div>

              {/* Highlight Greeting */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#7c2d12]">
                  Festive Highlight Greeting
                </label>
                <input
                  type="text"
                  value={card.messageHighlight}
                  onFocus={() => setActivePage(1)}
                  onChange={(e) => handleUpdateField('messageHighlight', e.target.value)}
                  className="w-full rounded-xl border border-amber-900/15 bg-[#fffaf2] px-3 py-2 text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
                />
              </div>

              {/* Closing Message (Template 1 Page 3) */}
              {card.template === 'storybook-fireside' && (
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[#7c2d12]">
                    Page 3 Closing Gratitude Text
                  </label>
                  <input
                    type="text"
                    value={card.closingBody}
                    onFocus={() => setActivePage(2)}
                    onChange={(e) => handleUpdateField('closingBody', e.target.value)}
                    className="w-full rounded-xl border border-amber-900/15 bg-[#fffaf2] px-3 py-2 text-sm text-[#2c1810] focus:border-[#c8161d] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Background Music Selector */}
            <div className="rounded-3xl border border-amber-900/12 bg-white/90 p-4 shadow-sm backdrop-blur-md space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#7c2d12] uppercase tracking-wider">
                  <Music className="h-3.5 w-3.5 text-[#c8161d]" />
                  Christmas Background Music
                </span>
                <button
                  type="button"
                  onClick={handleTogglePreviewMusic}
                  className="flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-950 cursor-pointer"
                >
                  {isPlayingPreviewBgm ? (
                    <>
                      <VolumeX className="h-3 w-3 text-[#c8161d]" /> Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3 w-3 text-amber-700" /> Preview
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {BGM_TRACKS.map((track) => {
                  const active = card.bgm === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setCard((prev) => ({ ...prev, bgm: track.id }));
                        if (isPlayingPreviewBgm) {
                          audioEngine.setTrack(track.id);
                        }
                      }}
                      className={`rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#c8161d] bg-rose-50'
                          : 'border-amber-900/10 bg-[#fffaf2] hover:bg-amber-50'
                      }`}
                    >
                      <p className="text-[11px] font-bold text-[#2c1810] truncate">{track.title}</p>
                      <p className="text-[10px] text-amber-950/60 truncate">{track.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Finalize Action */}
            <button
              type="button"
              onClick={handleFinalizeAndOpen}
              className="hidden sm:flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c8161d] to-[#d97706] px-6 py-4 text-sm font-bold text-white shadow-[0_10px_28px_rgba(185,28,28,0.28)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
            >
              <ExternalLink className="h-4 w-4" />
              Finalize & Open Final Card in New Tab
            </button>
          </section>
        </main>
      )}

      {/* Mobile Sticky Bottom Finalize Bar */}
      {selectedTemplate && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-amber-900/10 bg-[#fffdf8]/95 px-4 py-3 backdrop-blur-xl sm:hidden"
          style={{ paddingBottom: 'max(12px, var(--sab))' }}
        >
          <button
            type="button"
            onClick={handleFinalizeAndOpen}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c8161d] to-[#d97706] px-5 py-3.5 text-sm font-bold text-white shadow-lg active:scale-[0.98] cursor-pointer"
          >
            <ExternalLink className="h-4 w-4" />
            Finalize & Open Card in New Tab
          </button>
        </div>
      )}

      {/* Finalized Share Modal */}
      <AnimatePresence>
        {finalizedUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            onClick={() => setFinalizedUrl(null)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 36, opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-amber-300/70 bg-[#fffdf8] p-5 text-[#2c1810] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-amber-900/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-[#c8161d]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-card-crimson text-xl text-[#b91c1c]">
                      Card Ready to Share!
                    </h3>
                    <p className="text-xs text-amber-950/70">
                      Opened in a new tab — only this final card will be shared.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFinalizedUrl(null)}
                  className="rounded-full p-1.5 text-amber-900/50 hover:bg-amber-900/5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <a
                  href={finalizedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c8161d] to-[#d97706] px-4 py-3 text-sm font-bold text-white shadow-md active:scale-[0.98] transition"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Final Card in New Tab
                </a>

                <a
                  href={buildWhatsAppUrl(finalizedUrl, card.toName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white active:scale-[0.98] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share Directly on WhatsApp
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-amber-900/15 bg-white px-3 py-3 text-xs font-semibold text-[#2c1810] active:scale-[0.98] transition cursor-pointer"
                  >
                    <Share2 className="h-4 w-4 text-[#c8161d]" />
                    Share Sheet
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyFinal}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-amber-400/50 bg-amber-50 px-3 py-3 text-xs font-semibold text-amber-950 active:scale-[0.98] transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-amber-700" />
                        Copy Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
