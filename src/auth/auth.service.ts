import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { UserService } from '../user/user.service'

@Injectable()
export class AuthService {
    constructor(
        private userService: UserService,
        private jwtService: JwtService
    ) { }

    async register(
        fullName: string,
        username: string,
        email: string,
        password: string
    ) {
        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await this.userService.create(fullName, username, email, hashedPassword)

        const { password: _, ...result } = user
        return result
    }

    async login(email: string, password: string) {
        const user = await this.userService.findByEmail(email)

        if (!user) {
            throw new UnauthorizedException('Email tidak ditemukan')
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            throw new UnauthorizedException('Password salah')
        }

        const payload = { sub: user.id, email: user.email }
        return {
            access_token: this.jwtService.sign(payload)
        }
    }
}
