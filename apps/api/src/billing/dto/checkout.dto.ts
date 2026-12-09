import { IsIn, IsOptional } from 'class-validator';

export class CheckoutDto {
  @IsIn(['PRO', 'BUSINESS'])
  plan: 'PRO' | 'BUSINESS';

  @IsOptional()
  @IsIn(['month', 'year'])
  interval?: 'month' | 'year';
}
