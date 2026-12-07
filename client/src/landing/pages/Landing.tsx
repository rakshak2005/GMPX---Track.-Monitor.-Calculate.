import { Story } from '../sections/Story';
import { DashboardStage } from '../sections/StoryStages';
import { FeaturesSection } from '../sections/FeaturesSection';
import { FinalCTA } from '../sections/FinalCTA';
import { useMediaQuery } from '../hooks/useEnvironment';

export function Landing() {
  const isMobile = useMediaQuery('(max-width: 820px)');

  return (
    <>
      <Story />
      {isMobile && <DashboardStage standalone />}
      <FeaturesSection />
      <FinalCTA />
    </>
  );
}
