import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { Status } from '@prisma/client';
import argon2 from "argon2"
import { EmailSevice } from 'src/common/email/email.service';

@Injectable()
export class StudentsService {
  	constructor(
		private prisma: PrismaService,
		private emailService: EmailSevice
	){}
	
	async create(payload: CreateStudentDto, filename: string) {
		const exists = await this.prisma.student.findFirst({
			where: {
				OR:[{email:payload.email}, {contact: payload.contact}]
			}
		})

		if (exists){
			throw new ConflictException("Student already exists with this phone number or email!")
		}
		
		const hash = await argon2.hash(payload.password)

		await this.prisma.student.create({
			data: {
				...payload,
				password: hash,
				photo: filename ?? "null"
			}
		})

		this.emailService.sendEmail(payload.email, payload.contact, payload.password)

		return {
			success: true,
			message: "Student created successfully!"
		}
	} 

	async findAll() {
		const students = await this.prisma.student.findMany({
			where: {
				status: Status.ACTIVE
			},
			select: {
				id: true,
				fullname: true,
				email: true,
				contact: true,
				address: true,
				photo: true, 
				created_at: true
			}
		});

		return {
			success: true,
			data: students
		};
	}

	async findOne(id: number) {
		const student = await this.prisma.student.findUnique({
			where: { id },
			select: {
				id: true,
				fullname: true,
				email: true,
				contact: true,
				address: true,
				photo: true, 
				created_at: true
			}
		});

		if (!student){
			throw new NotFoundException("Student not found with this id!")
		}

		return {
			success: true,
			data: student
		};
	}

	async update(id: number, payload: UpdateStudentDto) {
		const student = await this.prisma.student.findUnique({
			where: { id }
		});

		if (!student){
			throw new NotFoundException("Student not found with this id!")
		}

		await this.prisma.student.update({
			where: { id },
			data: payload,
		})

		return {
			success: true,
			message: "Student updated successfully!"
		}
	}

	async remove(id: number) {
		const student = await this.prisma.student.findUnique({
			where: { id }
		});

		if (!student){
			throw new NotFoundException("Student not found with this id!")
		}

		await this.prisma.student.delete({
			where: { id }
		})

		return {
			success: true,
			message: "Student deleted successfully!"
		}
	}
}
