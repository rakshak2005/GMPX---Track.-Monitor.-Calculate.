import { Story } from '../sections/Story';
import { DashboardStage } from '../sections/StoryStages';
import { FinalCTA } from '../sections/FinalCTA';
import { useMediaQuery } from '../hooks/useEnvironment';

export function Landing() {
  const isMobile = useMediaQuery('(max-width: 820px)');

  return (
    <>
      <Story />
      {isMobile && <DashboardStage standalone />}
      <FinalCTA />
    </>
  );
}
