import { IsNotEmpty, IsString } from "class-validator";

export class CreateCommunityDto {
  @IsString()
  @IsNotEmpty()
  title?: string;
}