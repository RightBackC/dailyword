export declare class UpdateWordDto {
    word?: string;
    phonetic?: string;
    meaning?: string;
    showLeft?: boolean;
    showRight?: boolean;
    proficient?: number;
    isStarred?: boolean;
    isFamiliar?: boolean;
    learned?: boolean;
}
export declare class UpdateLearningProfileDto {
    dictionaryId?: string;
    dailyWords?: number;
    initialized?: boolean;
    startDate?: string;
    reviewIntervals?: number[];
}
export declare class CreateSavedPlanDto {
    dictionaryId: string;
    name?: string;
    dailyWords: number;
    totalWords: number;
}
export declare class PunchDateDto {
    date: string;
}
export declare class UpdateStudyRecordDto {
    wordId: number;
    correct?: number;
    wrong?: number;
    learned?: boolean;
    isStarred?: boolean;
    isFamiliar?: boolean;
    proficient?: number;
}
export declare class UpdateUserDto {
    username?: string;
    nickname?: string;
    coins?: number;
    wordLimit?: number;
}
export declare class UpdateCoinsDto {
    coins: number;
}
export declare class CreateCoinTaskDto {
    title?: string;
    reward: string;
    active?: boolean;
}
export declare class CreateCoinRedeemDto {
    title?: string;
    cost: number;
    active?: boolean;
}
