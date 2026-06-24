import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Post("user")
	loginUser(@Body() payload: LoginDto) {
		return this.authService.loginUser(payload);
	}

	@Post("teacher")
	loginTeacher(@Body() payload: LoginDto) {
		return this.authService.loginTeacher(payload);
	}

	@Post("student")
	loginStudent(@Body() payload: LoginDto) {
		return this.authService.loginStudent(payload);
	}
}
