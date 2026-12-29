import React from 'react';
import { useTranslation } from 'react-i18next';
import { Truck, Map, Clock, ShieldCheck } from 'lucide-react';

const TrustStrip: React.FC = () => {
  const { t } = useTranslation();
  
  const items = [
    { icon: Truck, title: t('trustStrip.ownFleet.title'), desc: t('trustStrip.ownFleet.desc') },
    { icon: Map, title: t('trustStrip.tracking.title'), desc: t('trustStrip.tracking.desc') },
    { icon: Clock, title: t('trustStrip.dispatch.title'), desc: t('trustStrip.dispatch.desc') },
    { icon: ShieldCheck, title: t('trustStrip.reliable.title'), desc: t('trustStrip.reliable.desc') },
  ];

  return (
    <div className="bg-neutral-100 border-y border-neutral-200">
      <div className="mx-auto w-full max-w-screen-2xl px-4 md:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 min-[1184px]:grid-cols-4 gap-px bg-neutral-200">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 xl:gap-4 px-2 sm:px-5 xl:px-6 py-5 sm:py-6 xl:py-8 bg-neutral-100">
              <div className="shrink-0 p-3 bg-white border border-neutral-200 rounded-lg text-primary">
                <item.icon size={24} />
              </div>
              <div className="min-w-0 break-words">
                <h4 className="font-black text-neutral-900 text-sm uppercase tracking-wider">{item.title}</h4>
                <p className="text-neutral-600 text-sm mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStrip;