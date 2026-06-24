import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, UseInterceptors, UploadedFile, UnsupportedMediaTypeException } from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { RolesGuard } from 'src/common/decorators/roles';
import { Roles } from '@prisma/client';
import { RoleGuard } from 'src/common/guards/role.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.ADMIN, Roles.SUPERADMIN)
@Controller('students')
export class StudentsController {
	constructor(private readonly studentsService: StudentsService) {}

	@ApiOperation({summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}`})
	@ApiConsumes("multipart/form-data")
	@ApiBody({
		schema: {
			type: "object",
			properties: {
				fullname: {type: "string"},
				contact: {type: "string"},
				email: {type: "string"},
				address: {type: "string"},
				password: {type: "string"},
				file: {type: "string", format: "binary"}
			}
		}
	})
	@Post()
	@UseInterceptors(FileInterceptor("file", {
		storage: diskStorage({
			destination: "./src/uploads",
			filename: (req, file, cb) => {
				const filename = Date.now() + "." + file.mimetype.split("/")[1];

				cb(null, filename);
			}
		}),
		fileFilter: (req, file, cb) => {
			const existsFileType = ["jpg", "png", "jpeg", "svg"]

			if(!existsFileType.includes(file.mimetype.split("/")[1])){
				cb(new UnsupportedMediaTypeException(), false);
			};

			cb(null, true);
		}
	}))
	create(
		@Body() createStudentDto: CreateStudentDto,
		@UploadedFile() file: Express.Multer.File
	) {
		return this.studentsService.create(createStudentDto, file?.filename ?? null);
	}

	@ApiOperation({summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}`})
	@Get()
	findAll() {
		return this.studentsService.findAll();
	}

	@ApiOperation({summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}`})
	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.studentsService.findOne(id);
	}

	@ApiOperation({summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}`})
	@Patch(':id')
	update(@Param('id', ParseIntPipe) id: number, @Body() updateStudentDto: UpdateStudentDto) {
		return this.studentsService.update(id, updateStudentDto);
	}

	@ApiOperation({summary: `${Roles.ADMIN}, ${Roles.SUPERADMIN}`})
	@Delete(':id')
	remove(@Param('id',ParseIntPipe) id: number) {
		return this.studentsService.remove(id);
	}
}
