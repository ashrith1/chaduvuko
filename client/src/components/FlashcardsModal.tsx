import React, { useState } from 'react';
import type { SubjectType, FlashcardItem } from '../types';
import { X, RotateCw, Check, ChevronLeft, ChevronRight, Sparkles, BookOpen } from 'lucide-react';

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Curated high-yield Class 12 formulas & named reactions
const DEFAULT_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    subject: 'Physics',
    chapter: 'Waves',
    category: 'Derivation',
    front: 'Stationary waves in open vs closed organ pipes (Frequency ratios)?',
    back: 'Open pipe: All harmonics present: ν, 2ν, 3ν... (Ratio 1 : 2 : 3 : 4). Closed pipe: Only odd harmonics: ν, 3ν, 5ν... (Ratio 1 : 3 : 5 : 7).',
    highYield: true
  },
  {
    id: 'fc-2',
    subject: 'Physics',
    chapter: 'Ray Optics',
    category: 'Formula',
    front: "Lens Maker's Formula?",
    back: '1 / f = (μ - 1) × (1/R₁ - 1/R₂)\nWhere μ is the refractive index of the lens material relative to medium.',
    highYield: true
  },
  {
    id: 'fc-3',
    subject: 'Physics',
    chapter: 'Current Electricity',
    category: 'Key Law',
    front: "Wheatstone's Bridge balance condition & Proof via Kirchhoff's Rules?",
    back: 'P / Q = R / S.\nAt null deflection in the galvanometer (Ig = 0), potential at junction B equals potential at junction D.',
    highYield: true
  },
  {
    id: 'fc-4',
    subject: 'Chemistry',
    chapter: 'Organic Chemistry (Haloalkanes)',
    category: 'Named Reaction',
    front: 'Wurtz Reaction & Wurtz-Fittig Reaction?',
    back: 'Wurtz: 2 R-X + 2 Na (dry ether) → R-R + 2 NaX (alkane).\nWurtz-Fittig: Ar-X + R-X + 2 Na (dry ether) → Ar-R + 2 NaX (alkyl benzene).',
    highYield: true
  },
  {
    id: 'fc-5',
    subject: 'Chemistry',
    chapter: 'Alcohols, Phenols & Ethers',
    category: 'Named Reaction',
    front: "Reimer-Tiemann Reaction & Kolbe's Reaction?",
    back: 'Reimer-Tiemann: Phenol + CHCl₃ + aq. NaOH (340 K) → Salicylaldehyde.\nKolbe: Phenol + NaOH → Sodium phenoxide + CO₂ (400 K, 4-7 atm) followed by H⁺ → Salicylic acid.',
    highYield: true
  },
  {
    id: 'fc-6',
    subject: 'Chemistry',
    chapter: 'Electrochemistry',
    category: 'Formula',
    front: 'Nernst Equation for a single electrode & Cell EMF at 298 K?',
    back: 'E = E° - (0.0591 / n) × log₁₀([Red] / [Ox])\nFor cell: Ecell = E°cell - (0.0591 / n) × log₁₀(Q).',
    highYield: true
  },
  {
    id: 'fc-7',
    subject: 'Maths',
    chapter: 'Definite Integrals',
    category: 'Formula',
    front: 'King Property of Definite Integrals: ∫ₐᵇ f(x) dx = ?',
    back: '∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b - x) dx\nSpecial case: ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a - x) dx. Essential for solving sin/cos symmetry integrals.',
    highYield: true
  },
  {
    id: 'fc-8',
    subject: 'Maths',
    chapter: 'Integration',
    category: 'Formula',
    front: 'Standard Integral: ∫ √(a² - x²) dx = ?',
    back: '(x/2) √(a² - x²) + (a²/2) sin⁻¹(x/a) + c',
    highYield: true
  },
  {
    id: 'fc-9',
    subject: 'Maths',
    chapter: 'Circles',
    category: 'Formula',
    front: 'Length of tangent from external point P(x₁, y₁) to circle S = 0?',
    back: 'Length = √S₁₁ = √(x₁² + y₁² + 2gx₁ + 2fy₁ + c)',
    highYield: true
  }
];

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [activeSubject, setActiveSubject] = useState<'All' | SubjectType>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('chaduvuko_mastered_cards') || '[]');
    } catch {
      return [];
    }
  });

  const filteredCards = DEFAULT_FLASHCARDS.filter(
    (c) => activeSubject === 'All' || c.subject === activeSubject
  );

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredCards.length - 1));
  const card = filteredCards[safeIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const next = prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem('chaduvuko_mastered_cards', JSON.stringify(next));
      return next;
    });
  };

  const isMastered = card && masteredIds.includes(card.id);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0c0c10] border-t sm:border border-white/[0.1] rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Mobile drag handle */}
        <div className="w-10 h-1 bg-zinc-700/60 rounded-full mx-auto mt-2.5 sm:hidden" />

        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#14141a] border border-white/[0.08] flex items-center justify-center text-white">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Formula & Reaction Flashcards
              </h3>
              <p className="text-[11px] text-zinc-400">
                5-minute rapid mobile revision for board essentials
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg bg-[#14141a] transition active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Subject Filter Pills */}
        <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', 'Maths', 'Physics', 'Chemistry'] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => {
                setActiveSubject(sub);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3 py-1 rounded-xl text-xs font-medium transition ${
                activeSubject === sub
                  ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                  : 'bg-[#101014] text-zinc-400 border border-white/[0.06] hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
          <span className="text-[10px] text-zinc-500 font-mono ml-auto shrink-0">
            {masteredIds.length}/{DEFAULT_FLASHCARDS.length} Mastered
          </span>
        </div>

        {/* Flashcard Area */}
        <div className="p-4 sm:p-6 flex-1 flex flex-col items-center justify-center min-h-[280px]">
          {card ? (
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="w-full h-64 sm:h-72 mono-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between cursor-pointer border border-white/[0.12] hover:border-white/30 transition-all select-none active:scale-[0.99] relative"
            >
              {/* Category Badge & High Yield tag */}
              <div className="flex items-center justify-between text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-[#181822] border border-white/[0.06] text-zinc-300 font-mono">
                  {card.subject} • {card.category}
                </span>
                <span className="flex items-center gap-1 text-white font-mono text-[10px]">
                  <Sparkles className="w-3 h-3" />
                  {isFlipped ? 'Answer / Proof' : 'Tap to Flip'}
                </span>
              </div>

              {/* Card Question or Answer */}
              <div className="my-auto py-2">
                {!isFlipped ? (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                      Question / Concept
                    </span>
                    <p className="text-base sm:text-lg font-semibold text-white leading-snug">
                      {card.front}
                    </p>
                    <span className="text-[11px] text-zinc-400 block font-mono">
                      Chapter: {card.chapter}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 animate-fade-in">
                    <span className="text-[10px] uppercase tracking-wider text-white font-mono">
                      Formula / Solution
                    </span>
                    <p className="text-sm sm:text-base font-mono font-medium text-white whitespace-pre-line leading-relaxed">
                      {card.back}
                    </p>
                  </div>
                )}
              </div>

              {/* Card Footer indicator */}
              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-[10px] text-zinc-500 font-mono">
                <span>Card {safeIndex + 1} of {filteredCards.length}</span>
                <span className="flex items-center gap-1 text-zinc-400">
                  <RotateCw className="w-3 h-3" /> Flip card
                </span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-zinc-500">
              No flashcards found for this category.
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-3.5 border-t border-white/[0.08] bg-[#08080a] flex items-center justify-between gap-3">
          <button
            onClick={handlePrev}
            className="p-2.5 rounded-xl bg-[#14141a] border border-white/[0.08] text-zinc-300 hover:text-white transition active:scale-95"
            title="Previous Card"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {card && (
            <button
              onClick={() => toggleMastered(card.id)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 ${
                isMastered
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'bg-[#14141a] text-zinc-300 border border-white/[0.08] hover:text-white'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{isMastered ? 'Mastered ✓' : 'Mark as Mastered'}</span>
            </button>
          )}

          <button
            onClick={handleNext}
            className="p-2.5 rounded-xl bg-[#14141a] border border-white/[0.08] text-zinc-300 hover:text-white transition active:scale-95"
            title="Next Card"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
