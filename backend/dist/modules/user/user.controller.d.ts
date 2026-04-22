import { UserService } from './user.service';
import { User } from './user.entity';
import { UpdateUserDto, UpdateCoinsDto } from '../../common/dto/validators';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    findAll(): Promise<User[]>;
    findOne(id: number): Promise<User>;
    login(body: {
        username: string;
        password: string;
    }): Promise<{
        token: string;
        user: {
            id: number;
            username: string;
            nickname: string;
            coins: number;
        };
    }>;
    create(user: Partial<User>): Promise<User>;
    update(id: number, user: UpdateUserDto): Promise<User>;
    updateCoins(id: number, body: UpdateCoinsDto): Promise<User>;
    delete(id: number): Promise<void>;
}
