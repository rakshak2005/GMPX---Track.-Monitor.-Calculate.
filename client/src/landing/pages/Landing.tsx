import { Story } from '../sections/Story';
import { DashboardStage } from '../sections/StoryStages';
import { FinalCTA } from '../sections/FinalCTA';
import { AiDeskHint } from '../components/AiDeskHint';
import { useMediaQuery } from '../hooks/useEnvironment';

export function Landing() {
  const isMobile = useMediaQuery('(max-width: 820px)');

  return (
    <>
      <AiDeskHint />
      <Story />
      {isMobile && <DashboardStage standalone />}
      <FinalCTA />
    </>
  );
}
