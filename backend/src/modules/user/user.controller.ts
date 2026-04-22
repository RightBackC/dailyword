import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, ValidationPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user.entity';
import { UpdateUserDto, UpdateCoinsDto } from '../../common/dto/validators';

@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<User> {
    return this.userService.findOne(id);
  }

  // 登录接口 - 前端调用 /api/users/login
  @Post('login')
  async login(@Body() body: { username: string; password: string }) {
    const { username, password } = body;
    // 简单验证：demo/demo123
    if (username === 'demo' && password === 'demo123') {
      const user = await this.userService.findByUsername(username);
      if (user) {
        return {
          token: 'mock-jwt-token-' + Date.now(),
          user: {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            coins: user.coins,
          }
        };
      }
    }
    throw new Error('账号或密码错误');
  }

  @Post()
  create(@Body() user: Partial<User>): Promise<User> {
    return this.userService.create(user);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) user: UpdateUserDto,
  ): Promise<User> {
    return this.userService.update(id, user);
  }

  @Put(':id/coins')
  updateCoins(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) body: UpdateCoinsDto,
  ): Promise<User> {
    return this.userService.updateCoins(id, body.coins);
  }

  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.userService.delete(id);
  }
}
