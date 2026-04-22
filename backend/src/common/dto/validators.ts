import { IsNumber, IsString, IsBoolean, Min, Max, IsOptional, IsDateString, Matches, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateWordDto {
  @IsOptional()
  @IsString()
  word?: string;

  @IsOptional()
  @IsString()
  phonetic?: string;

  @IsOptional()
  @IsString()
  meaning?: string;

  @IsOptional()
  @IsBoolean()
  showLeft?: boolean;

  @IsOptional()
  @IsBoolean()
  showRight?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  proficient?: number;

  @IsOptional()
  @IsBoolean()
  isStarred?: boolean;

  @IsOptional()
  @IsBoolean()
  isFamiliar?: boolean;

  @IsOptional()
  @IsBoolean()
  learned?: boolean;
}

export class UpdateLearningProfileDto {
  @IsOptional()
  @IsString()
  dictionaryId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(500)
  dailyWords?: number;

  @IsOptional()
  @IsBoolean()
  initialized?: boolean;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  reviewIntervals?: number[];
}

export class CreateSavedPlanDto {
  @IsString()
  dictionaryId: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsNumber()
  @Min(1)
  @Max(500)
  dailyWords: number;

  @IsNumber()
  @Min(0)
  totalWords: number;
}

export class PunchDateDto {
  @IsDateString()
  date: string;
}

export class UpdateStudyRecordDto {
  @IsNumber()
  wordId: number;

  @IsOptional()
  @IsNumber()
  correct?: number;

  @IsOptional()
  @IsNumber()
  wrong?: number;

  @IsOptional()
  @IsBoolean()
  learned?: boolean;

  @IsOptional()
  @IsBoolean()
  isStarred?: boolean;

  @IsOptional()
  @IsBoolean()
  isFamiliar?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  proficient?: number;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  coins?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  wordLimit?: number;
}

export class UpdateCoinsDto {
  @IsNumber()
  coins: number;
}

export class CreateCoinTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsString()
  reward: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class CreateCoinRedeemDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsNumber()
  @Min(1)
  cost: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
