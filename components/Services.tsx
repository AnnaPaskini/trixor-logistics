import React from 'react';
import { useTranslation } from 'react-i18next';
import { Warehouse, FileCheck, Shield, Repeat } from 'lucide-react';

const Services: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="py-8 bg-neutral-900 text-neutral-400 border-b border-neutral-800">
      <div className="mx-auto max-w-screen-2xl px-4 md:px-8 flex flex-col lg:flex-row lg:justify-between items-center gap-5">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">{t('services.label')}</span>
        
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-6 md:flex md:flex-wrap md:justify-center lg:gap-x-8">
          <div className="flex items-center gap-2 [&>svg]:shrink-0 hover:text-white transition-colors cursor-default">
            <Warehouse size={16} /> <span className="text-sm font-medium">{t('services.warehousing')}</span>
          </div>
          <div className="flex items-center gap-2 [&>svg]:shrink-0 hover:text-white transition-colors cursor-default">
            <FileCheck size={16} /> <span className="text-sm font-medium">{t('services.customs')}</span>
          </div>
          <div className="flex items-center gap-2 [&>svg]:shrink-0 hover:text-white transition-colors cursor-default">
            <Shield size={16} /> <span className="text-sm font-medium">{t('services.insurance')}</span>
          </div>
          <div className="flex items-center gap-2 [&>svg]:shrink-0 hover:text-white transition-colors cursor-default">
            <Repeat size={16} /> <span className="text-sm font-medium">{t('services.crossdocking')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;