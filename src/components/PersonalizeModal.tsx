import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import type { FlowerConfig, GiftSettings } from '../types/gift';
import {
  createDefaultSettings,
  encodeSettingsToHash,
  validateGiftSettings,
} from '../utils/giftState';

interface PersonalizeModalProps {
  isOpen: boolean;
  settings: GiftSettings;
  flowers: FlowerConfig[];
  onClose: () => void;
  onSave: (updated: GiftSettings) => void;
  onResetDefaults: () => void;
}

export function PersonalizeModal({
  isOpen,
  settings,
  flowers,
  onClose,
  onSave,
  onResetDefaults,
}: PersonalizeModalProps) {
  const [draft, setDraft] = useState<GiftSettings>(settings);
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setErrors([]);
      setCopied(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateGiftSettings(draft);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    onSave(result.normalized);
    onClose();
  };

  const handleCopyShareLink = async () => {
    const result = validateGiftSettings(draft);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    const hash = encodeSettingsToHash(result.normalized);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.hash = hash;
      setCopied(true);
    }
  };

  const handleRestoreDefaults = () => {
    const defaults = createDefaultSettings();
    setDraft(defaults);
    setErrors([]);
    onResetDefaults();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#4A2535]/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-modal-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#FFF8F5] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F2DAE1] px-6 py-4">
          <div>
            <h2
              id="personalize-modal-title"
              className="font-display text-2xl font-semibold text-[#4A2535]"
            >
              Personalize This Gift
            </h2>
            <p className="text-xs text-[#7D5666]">
              Customize her name, flower notes, friendship letter, and secret surprise
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close personalization dialog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#7D5666] hover:bg-[#FCE7EC] hover:text-[#4A2535]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {errors.length > 0 && (
            <div
              role="alert"
              className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]"
            >
              {errors.map((err) => (
                <p key={err}>{err}</p>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-her-name"
                className="block text-xs font-semibold text-[#4A2535]"
              >
                Her Name
              </label>
              <input
                id="input-her-name"
                type="text"
                value={draft.herName}
                onChange={(e) => setDraft({ ...draft, herName: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#EBCAD4] bg-white px-3.5 text-sm text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
                placeholder="e.g. Maya"
              />
            </div>

            <div>
              <label
                htmlFor="input-sender-name"
                className="block text-xs font-semibold text-[#4A2535]"
              >
                Your Name (Letter Signature)
              </label>
              <input
                id="input-sender-name"
                type="text"
                value={draft.senderName}
                onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#EBCAD4] bg-white px-3.5 text-sm text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
                placeholder="e.g. Your Best Friend"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="input-welcome-sub"
              className="block text-xs font-semibold text-[#4A2535]"
            >
              Welcome Screen Subtitle
            </label>
            <input
              id="input-welcome-sub"
              type="text"
              value={draft.welcomeSubtitle}
              onChange={(e) => setDraft({ ...draft, welcomeSubtitle: e.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#EBCAD4] bg-white px-3.5 text-sm text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="input-letter-msg"
              className="block text-xs font-semibold text-[#4A2535]"
            >
              Friendship Letter Message
            </label>
            <textarea
              id="input-letter-msg"
              rows={3}
              value={draft.letterMessage}
              onChange={(e) => setDraft({ ...draft, letterMessage: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#EBCAD4] bg-white p-3.5 text-sm text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="input-surprise-msg"
              className="block text-xs font-semibold text-[#4A2535]"
            >
              Secret Surprise Message
            </label>
            <textarea
              id="input-surprise-msg"
              rows={2}
              value={draft.surpriseMessage}
              onChange={(e) => setDraft({ ...draft, surpriseMessage: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#EBCAD4] bg-white p-3.5 text-sm text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
            />
          </div>

          <div className="border-t border-[#F2DAE1] pt-4">
            <h3 className="text-xs font-semibold text-[#4A2535]">
              Garden Flower Messages
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {flowers.map((flower) => (
                <div key={flower.id}>
                  <label
                    htmlFor={`flower-msg-${flower.id}`}
                    className="block text-[11px] font-medium text-[#7D5666]"
                  >
                    {flower.name}
                  </label>
                  <input
                    id={`flower-msg-${flower.id}`}
                    type="text"
                    value={draft.flowerMessages[flower.id] ?? flower.message}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        flowerMessages: {
                          ...draft.flowerMessages,
                          [flower.id]: e.target.value,
                        },
                      })
                    }
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#EBCAD4] bg-white px-3 text-xs text-[#4A2535] focus:border-[#C85A7C] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2DAE1] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#7D5666] hover:bg-[#FCE7EC] hover:text-[#4A2535]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#EBCAD4] bg-white px-4 text-xs font-semibold text-[#4A2535] hover:bg-[#FCE7EC]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#5F8C5A]" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Gift Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-full px-4 text-xs font-semibold text-[#7D5666] hover:bg-[#FCE7EC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[#C85A7C] px-6 text-xs font-semibold text-white hover:bg-[#B24869]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
