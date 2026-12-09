import { IsIn } from 'class-validator';
import type { OAuthConsentBody } from '@community-vote/shared';

export class ConsentDto implements OAuthConsentBody {
  @IsIn(['approve', 'deny'])
  action: 'approve' | 'deny';
}
