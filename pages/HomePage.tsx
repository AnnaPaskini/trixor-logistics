import React, { useState } from 'react';
import { EQUIPMENT_DATA } from '../constants';
import AboutSection from '../components/AboutSection';
import ContactForm from '../components/ContactForm';
import CTABanner from '../components/CTABanner';
import Equipment from '../components/Equipment';
import FleetEvidence from '../components/FleetEvidence';
import Hero from '../components/Hero';
import Lanes from '../components/Lanes';
import Services from '../components/Services';
import TrustMarquee from '../components/TrustMarquee';
import TrustStrip from '../components/TrustStrip';


const HomePage: React.FC = () => {
    const [equipment, setEquipment] = useState(EQUIPMENT_DATA[0]);
    return (
        <>
            <Hero activeSegment={equipment} onSelect={setEquipment} />
            <TrustMarquee />
            <Equipment onSelect={setEquipment} />
            <AboutSection />
            <Lanes />
            <FleetEvidence />
            <TrustStrip />
            <Services />
            <ContactForm selected={equipment} onSelect={setEquipment} />
            <CTABanner />
            
        </>
    );
};

export default HomePage;
