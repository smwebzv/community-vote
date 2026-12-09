import { IsNotEmpty, IsString } from 'class-validator';


export class UpdateUserStatus {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  status: string;

}