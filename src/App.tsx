import React, { useMemo } from 'react';
import { CardStudio } from './components/CardStudio';
import { ReferenceCardStage } from './components/ReferenceCardStage';
import { parseCardFromUrl } from './utils/shareLink';

export const App: React.FC = () => {
  const { isCardView, cardData } = useMemo(() => parseCardFromUrl(), []);

  if (isCardView && cardData) {
    return (
      <div
        className="min-h-[100dvh] w-full bg-[#f7ebd4] flex items-center justify-center sm:p-4"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 10%, rgba(254, 215, 170, 0.5), transparent 48%), radial-gradient(circle at 80% 90%, rgba(254, 205, 211, 0.45), transparent 48%)',
        }}
      >
        <ReferenceCardStage card={cardData} isStandalone={true} editable={false} />
      </div>
    );
  }

  return <CardStudio />;
};

export default App;
