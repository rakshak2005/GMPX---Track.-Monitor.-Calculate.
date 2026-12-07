import { IpoHero } from '../sections/IpoHero';
import { IpoBasics } from '../sections/IpoBasics';
import { AiFeatures } from '../sections/AiFeatures';
import { PlatformModules } from '../sections/PlatformModules';
import { StatsSection } from '../sections/StatsSection';
import { LiveIpoPreview } from '../sections/LiveMarketPreview';
import { FinalCTA } from '../sections/FinalCTA';

export function Landing() {
  return (
    <>
      <IpoHero />
      <IpoBasics />
      <AiFeatures />
      <StatsSection />
      <PlatformModules />
      <LiveIpoPreview />
      <FinalCTA />
    </>
  );
}
