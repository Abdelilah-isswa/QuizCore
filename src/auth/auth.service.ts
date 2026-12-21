import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { User } from '../users/user.schema';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    if (await this.users.exists({ email: dto.email.toLowerCase() })) throw new ConflictException('Email already used');
    const user = await this.users.create({ ...dto, password: await bcrypt.hash(dto.password, 10) });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({ email: dto.email.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(dto.password, user.password))) throw new UnauthorizedException('Wrong credentials');
    return { accessToken: await this.jwt.signAsync({ sub: user.id, role: user.role }) };
  }
}
