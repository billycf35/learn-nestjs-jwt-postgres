import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from './entities/user.entity'

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    async create(email: string, password: string): Promise<User> {
        const user = this.userRepository.create(
            { email, password }
        )
        return this.userRepository.save(user)
    }

    async findAll(): Promise<User[]> {
        return this.userRepository.find()
    }

    async findOne(id: number): Promise<User | null> {
        return this.userRepository.findOneBy(
            { id }
        )
    }
    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOneBy({ email })
    }

    async update(id: number, email: string, password: string): Promise<User | null> {
        await this.userRepository.update(
            id,
            {
                email,
                password
            }
        )

        return this.findOne(id)
    }

    async remove(id: number): Promise<void> {
        await this.userRepository.delete(id)
    }
}
