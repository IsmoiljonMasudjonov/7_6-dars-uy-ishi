import { Injectable, NotFoundException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import argon2 from "argon2";
import { GenerateToken } from 'src/core/utils/jwt';

@Injectable()
export class AuthService {
	constructor(
		private generateToken: GenerateToken,
		private prisma: PrismaService
	){}

	async loginUser(payload: LoginDto) {
		const existUser = await this.prisma.user.findFirst({
			where: {
				contact: payload.contact,
			}
		})

		if (!existUser){
			throw new NotFoundException("User not found with phone number or password!")
		}

		if (!await argon2.verify(existUser.password, payload.password)){
			throw new NotFoundException("User not found with phone number or password!")
		}

		return {
			success: true,
			accessToken: await this.generateToken.generateAccessToken(existUser.id, existUser.role),
			refreshToken: await this.generateToken.generateRefreshToken(existUser.id, existUser.role)
		}
	}

	async loginTeacher(payload: LoginDto) {
		const existTeacher = await this.prisma.teacher.findFirst({
			where: {
				contact: payload.contact,
			}
		})

		if (!existTeacher){
			throw new NotFoundException("Teacher not found with phone number or password!")
		}

		if (!await argon2.verify(existTeacher.password, payload.password)){
			throw new NotFoundException("Teacher not found with phone number or password!")
		}

		return {
			success: true,
			accessToken: await this.generateToken.generateAccessToken(existTeacher.id, existTeacher.role),
			refreshToken: await this.generateToken.generateRefreshToken(existTeacher.id, existTeacher.role)
		}
	}

	async loginStudent(payload: LoginDto) {
		const existStudent = await this.prisma.student.findFirst({
			where: {
				contact: payload.contact,
			}
		})

		if (!existStudent){
			throw new NotFoundException("Student not found with phone number or password!")
		}

		if (!await argon2.verify(existStudent.password, payload.password)){
			throw new NotFoundException("Student not found with phone number or password!")
		}

		return {
			success: true,
			accessToken: await this.generateToken.generateAccessToken(existStudent.id, existStudent.role),
			refreshToken: await this.generateToken.generateRefreshToken(existStudent.id, existStudent.role)
		}
	}
}
