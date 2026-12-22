'use client';

import * as React from 'react';
import { KagojerGhorDiorama, type DioramaInvitationProps } from './KagojerGhorDiorama';
import {
  VintageDiaryEngine,
  BengaliWatercolorEngine,
  BlushFloralEngine,
  FestiveCelebrationEngine,
} from './OtherAnimatedTemplates';
import { OldDhakaLaneEngine, LotusPondEngine } from './ReferenceEngines';

/**
 * Dispatches any invitation or template preview to its dedicated multi-layer
 * living animated diorama engine based on `theme.engine`.
 */
export function AnimatedInvitationExperience(props: DioramaInvitationProps) {
  switch (props.theme.engine) {
    case 'vintage-diary':
      return <VintageDiaryEngine {...props} />;
    case 'old-dhaka-lane':
      return <OldDhakaLaneEngine {...props} />;
    case 'lotus-pond':
      return <LotusPondEngine {...props} />;
    case 'bengali-watercolor':
      return <BengaliWatercolorEngine {...props} />;
    case 'blush-floral':
      return <BlushFloralEngine {...props} />;
    case 'festive-celebration':
      return <FestiveCelebrationEngine {...props} />;
    case 'papercut-garden':
    default:
      return <KagojerGhorDiorama {...props} />;
  }
}
