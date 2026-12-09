import { IsIn } from 'class-validator';

export class UpdateLocaleDto {
  @IsIn(['en', 'el'])
  locale: 'en' | 'el';
}
