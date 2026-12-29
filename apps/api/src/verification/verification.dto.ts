import { IsHexadecimal, IsOptional, IsString, Length } from 'class-validator';

export class CheckHashDto {
  @IsString()
  @IsHexadecimal()
  @Length(64, 64)
  sha256: string;
}

export class VerifyActionDto {
  @IsOptional()
  @IsString()
  note?: string;
}
