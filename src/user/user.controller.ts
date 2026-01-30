import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Put,
    Delete,
    UseGuards
} from '@nestjs/common';
import { UserService } from './user.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService
    ) { }

    @Post()
    create(@Body() body: {
        fullName: string
        username: string
        email: string
        password: string
    }) {
        return this.userService.create(
            body.fullName,
            body.username,
            body.email,
            body.password
        )
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    findAll() {
        return this.userService.findAll()
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.userService.findOne(+id)
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() body: {
            fullName: string
            username: string
            email: string
            password: string
        }
    ) {
        return this.userService.update(
            +id,
            body.fullName,
            body.username,
            body.email,
            body.password
        )
    }
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.userService.remove(+id)
    }
}
