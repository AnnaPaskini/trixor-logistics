
import React from 'react';
import { useTranslation, Trans } from 'react-i18next';
import ScrollReveal from './ScrollReveal';

const AboutSection: React.FC = () => {
  const { t } = useTranslation();
  return (
    <section className="bg-neutral-900 py-48 border-t border-neutral-800 relative overflow-hidden">
      {/* Subtle texture overlay */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      </div>

      <ScrollReveal>
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <h2 className="section-caption mb-10">{t('about.title')}</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            {/* Text Content */}
            <div className="order-2 lg:order-1 space-y-6">
              <p className="text-[21px] md:text-[25px] font-normal text-neutral-200 leading-[1.45] text-center lg:text-left">
                <Trans 
                  i18nKey="about.intro" 
                  components={{ strong: <span className="text-white font-bold" /> }} 
                />
              </p>
              
              <p className="text-[19px] md:text-[22px] font-normal text-neutral-300 leading-[1.5] text-center lg:text-left">
                {t('about.history')}
              </p>

              <blockquote className="text-[19px] md:text-[21px] font-normal text-neutral-200 leading-[1.5] italic border-l-4 border-primary pl-4 md:pl-6 text-left">
                "{t('about.quote')}"
              </blockquote>
              
              <p className="text-base md:text-[17px] font-bold text-neutral-100 uppercase tracking-wide text-center lg:text-left">
                – {t('about.quoteAuthor')}
              </p>
              
              <div className="mt-12 w-24 h-1 bg-neutral-800 rounded-full mx-auto lg:mx-0"></div>
            </div>

            {/* Image */}
            <div className="order-1 lg:order-2">
              <div className="relative group overflow-hidden rounded-xl border border-neutral-800 bg-neutral-800 shadow-2xl">
                <img loading="lazy" decoding="async"
                  src="/trixor/images/Jura 4.webp"
                  width={1900} height={1877}
                  alt="Trixor Fleet"
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default AboutSection;
