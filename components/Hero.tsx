
import { ArrowDown, Check } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { EquipmentType } from '../types';
import { EQUIPMENT_DATA } from '../constants';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

// Helper component for animated numbers
const AnimatedCounter: React.FC<{ value: string }> = ({ value }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLSpanElement>(null);

  // Skip animation for specific non-countable stats like "24/7"
  const isStatic = value === '24/7';

  useEffect(() => {
    if (isStatic) return;

    // Check if value starts with a number
    const match = value.match(/^(\d+)(.*)$/);
    if (!match) return;

    const target = parseInt(match[1], 10);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          let startTimestamp: number | null = null;

          // Adjust duration based on target size to prevent small numbers from "hanging"
          // Small numbers (e.g. 10) animate faster (1s), larger (55) take longer (up to 2s)
          const duration = Math.min(2000, Math.max(1000, target * 100));

          const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);

            // Ease Out Cubic: 1 - (1-x)^3 
            const ease = 1 - Math.pow(1 - progress, 3);

            const currentVal = Math.round(target * ease);

            setCount(currentVal);

            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              setCount(target); // exactly on the target
            }
          };

          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [value, hasAnimated, isStatic]);

  // Return static value immediately if flagged
  if (isStatic) return <span>{value}</span>;

  const match = value.match(/^(\d+)(.*)$/);

  // If not a number format we expect, return raw value
  if (!match) return <span>{value}</span>;

  // Render count + suffix (e.g., "+" or "/7")
  return (
    <span ref={elementRef}>
      {hasAnimated ? count : 0}{match[2]}
    </span>
  );
};

interface HeroProps {
  activeSegment: EquipmentType;
  onSelect: (item: EquipmentType) => void;
}

const Hero: React.FC<HeroProps> = ({ activeSegment, onSelect }) => {
  const { t } = useTranslation();
  useGSAP(() => {
              if (window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 767px)').matches) return;
              gsap.from('.hero-title', {
                y: 40,
                duration: 0.5,
                ease: 'power2.out',
              });
          
              gsap.from('.hero-subtitle', {
                y: 30,
                opacity: 0,
                duration: 1,
                delay: 0.6,
                ease: 'power2.out',
              });
              gsap.from('.hero-tabs', {
                y: 30,
                opacity: 0,
                duration: 1,
                delay: 0.9,
                ease: 'power2.out',
              });
            });

  return (
    <section className="relative min-h-screen flex flex-col pt-24 bg-neutral-900 text-white overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="/trixor/images/hero-poster.webp"
        preload="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source media="(min-width: 768px) and (prefers-reduced-motion: no-preference)" src="/trixor/video/Trixor hero v2.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 to-black/55 z-0"></div>

      <div className="container mx-auto px-4 md:px-8 relative z-10 flex-grow flex flex-col justify-center pb-12 md:pb-24">
        <div className="max-w-4xl hero-copy">
          <div className="inline-block py-1 md:py-3 text-white text-xs md:text-base font-mono font-bold tracking-widest uppercase mb-4 md:mb-6">
            {t('hero.badge')}
          </div>
          <h1 className="hero-title font-black leading-[1.08] mb-4 md:mb-6 tracking-tight">
            {t('hero.title')}<span className="text-primary" aria-hidden="true">.</span>
          </h1>
          <p className="hero-subtitle text-base md:text-2xl text-white max-w-2xl mb-6 md:mb-12 md:font-light">
            {t('hero.subtitle')} <br />
            {t('hero.subtitleLine2')}
          </p>
        </div>

        {/* UX Segmentation Tabs */}
        <div className="hero-tabs w-full md:max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {EQUIPMENT_DATA.map((item) => (
            <button
              key={item.id}
              aria-pressed={activeSegment.id === item.id}
              onClick={() => onSelect(item)}
              className={`px-4 py-3 md:p-5 lg:p-6 text-left transition-colors border-l-4 duration-300 relative group overflow-hidden rounded-xl ${activeSegment.id === item.id
                ? 'bg-neutral-700/80 backdrop-blur-md border-primary'
                : 'bg-neutral-900/75 border-transparent backdrop-blur-sm hover:bg-neutral-700/60'
                }`}
            >
              <div className="flex justify-between items-start md:mb-2">
                <span className="font-black text-lg tracking-wider uppercase">{item.name}</span>
                <item.icon className={`w-6 h-6 ${activeSegment.id === item.id ? 'text-white' : 'text-neutral-300 group-hover:text-white'}`} />
              </div>
              <p className={`text-sm ${activeSegment.id === item.id ? 'text-white' : 'text-neutral-300'}`}>
                {t(`equipment.types.${item.id}.subtitle`)}
              </p>


            </button>
          ))}
        </div>
        </div>

        {/* Dynamic Details based on Selection */}
        <div className="hero-tabs mt-4 md:mt-12 mb-2 md:mb-16 w-full md:max-w-4xl">
        <div className="flex flex-col md:flex-row gap-2 md:gap-6 items-start md:items-center text-sm md:text-lg text-neutral-200">
          <div className="flex items-center gap-2">
            <Check aria-hidden="true" strokeWidth={2.75} className="size-5 md:size-6 text-white shrink-0" />
            <span className="text-white font-medium">{t(`equipment.types.${activeSegment.id}.idealFor.0`)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Check aria-hidden="true" strokeWidth={2.75} className="size-5 md:size-6 text-white shrink-0" />
            <span>{t('hero.volume')} <span className="text-white font-mono">{activeSegment.volume}</span></span>
          </div>
          <a href="#contact" className="mt-3 md:mt-0 w-full md:w-auto md:ml-auto flex items-center justify-center px-3 py-3 gap-2 text-white bg-primary hover:bg-primary-dark rounded-lg font-bold text-center uppercase tracking-wide transition-colors group">
            {t('hero.checkAvailability')} <ArrowDown size={22} className="shrink-0 group-hover:translate-y-1 transition-transform" />
          </a>
        </div>
        </div>
      </div>

      {/* Accent Line - Animated */}
      <style>
        {`
        @keyframes scan-gradient {
          0% { background-position: 100% 0; }
          100% { background-position: -100% 0; }
        }
        .animate-scan-line {
          /* Gradient: Neutral-900 -> Dark Red -> Bright Red -> Dark Red -> Neutral-900 */
          background: linear-gradient(
            90deg, 
            #1A1a1a 0%, 
            #8B1A1F 25%, 
            #ef4444 50%, 
            #8B1A1F 75%, 
            #1A1A1A 100%
          );
          background-size: 200% 100%;
          animation: scan-gradient 3.5s linear infinite;
        }
      `}
      </style>

      {/* Stats Footer */}
      <div className="backdrop-blur md:mt-auto relative z-10 bg-neutral-900/85 shadow-2xl">
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 w-full h-0.5 animate-scan-line opacity-80 z-20"></div>

        <div className="container mx-auto px-4 md:px-8 pt-8 pb-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 lg:gap-8">
            {['fleetUnits', 'walkingFloors', 'shipments', 'onTime', 'dispatch'].map((key) => (
              <div key={key} className="flex flex-col">
                <span className="text-4xl lg:text-6xl font-black text-white font-mono">
                  <AnimatedCounter value={t(`stats.${key}.value`)} />
                </span>
                <span className="mt-1 text-xs lg:text-sm font-bold text-neutral-100 uppercase tracking-wider">{t(`stats.${key}.label`)}</span>
                <span className="mt-0.5 text-xs text-neutral-300">{t(`stats.${key}.subLabel`)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
