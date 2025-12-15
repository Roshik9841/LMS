// Authentication Service - handles login and registration
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthPayloadDto, RegisterDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  // Check if email and password are correct
  async validateUser({ email, password }: AuthPayloadDto) {
    // Find user by email
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if password matches
    const isPasswordValid = await this.usersService.validatePassword(
      user,
      password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Return user without password
    const { password: _, ...result } = user;
    return result;
  }

  // Create JWT token for logged in user
  async login(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload), //payload ko sabai data haru token bata janxa
      user: {
        //yini haru chahi easy access garna ko lagi
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  // naya user register garni
  async register(registerDto: RegisterDto) {
    // email xa ki xainabhanera check garxa
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new UnauthorizedException('Email already exists');
    }

    //naya user banauni
    const user = await this.usersService.create({
      ...registerDto,
      role: registerDto.role || 'student', // role xaina bhaye student rakhdini
    });

    // Return user without password and log them in
    const { password: _, ...result } = user;
    return this.login(result);
  }
}
