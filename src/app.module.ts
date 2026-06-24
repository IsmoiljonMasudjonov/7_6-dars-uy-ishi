import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { TeachersModule } from './modules/teachers/teachers.module';
import { StudentsModule } from './modules/students/students.module';
import { RoomsModule } from './modules/rooms/rooms.module';
import { GroupsModule } from './modules/groups/groups.module';
import { CoursesModule } from './modules/courses/courses.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtTokenModule } from './core/utils/jwt.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { SeederModule } from './common/seeders/seeder.module';
import { EmailModule } from './common/email/email.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true
		}),
		JwtModule.register({
			global: true,
			secret: process.env.JWT_SECRET
		}),
		ServeStaticModule.forRoot({
			rootPath: join(process.cwd(),"src","uploads")
		}),
		AuthModule,
		UsersModule,
		TeachersModule,
		StudentsModule,
		RoomsModule,
		GroupsModule,
		CoursesModule,
		JwtTokenModule,
		SeederModule,
		EmailModule
	]
})
export class AppModule {}
