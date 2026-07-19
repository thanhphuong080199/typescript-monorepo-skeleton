import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import type { CreateApplicationInput } from '@org/contracts';

// class-validator decorators live here at the HTTP edge, not in @org/contracts:
// the contracts lib stays a plain-interface package the frontend can import
// without pulling in NestJS/validator dependencies.
export class CreateApplicationDto implements CreateApplicationInput {
  @IsString()
  @IsNotEmpty()
  jobListingId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  jobTitle!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  candidateName!: string;

  @IsEmail()
  candidateEmail!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  coverLetter?: string;

  @IsOptional()
  @IsUrl()
  resumeUrl?: string;
}
