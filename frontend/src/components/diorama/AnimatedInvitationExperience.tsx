'use client';

import * as React from 'react';
import { KagojerGhorDiorama, type DioramaInvitationProps } from './KagojerGhorDiorama';
import {
  AacholerShutoScrollEngine,
  OldDhakaPanoramaEngine,
  AmaderKhataScrollEngine,
} from './ScrollStoryEngines';
import {
  RoyalVelvetScratchEngine,
  DushtuMishtiComicEngine,
} from './PremiumStoryThemes';
import {
  BlushFloralEngine,
  FestiveCelebrationEngine,
} from './OtherAnimatedTemplates';
import { LotusPondEngine } from './ReferenceEngines';

/**
 * Dispatches any invitation or template preview to its dedicated
 * hand-painted watercolor & 3D animated storytelling engine.
 */
export function AnimatedInvitationExperience(props: DioramaInvitationProps) {
  switch (props.theme.engine) {
    case 'royal-velvet-scratch':
      return <RoyalVelvetScratchEngine {...props} />;
    case 'dushtu-mishti':
      return <DushtuMishtiComicEngine {...props} />;
    case 'vintage-diary':
      return <AmaderKhataScrollEngine {...props} />;
    case 'old-dhaka-lane':
      return <OldDhakaPanoramaEngine {...props} />;
    case 'bengali-watercolor':
      return <AacholerShutoScrollEngine {...props} />;
    case 'lotus-pond':
      return <LotusPondEngine {...props} />;
    case 'blush-floral':
      return <BlushFloralEngine {...props} />;
    case 'festive-celebration':
      return <FestiveCelebrationEngine {...props} />;
    case 'papercut-garden':
    default:
      return <KagojerGhorDiorama {...props} />;
  }
}
