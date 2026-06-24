import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "src/core/database/prisma.service";
import * as argon2 from "argon2";
import { Roles } from "@prisma/client";

@Injectable()
export class SeederService implements OnModuleInit {
    constructor(private prisma: PrismaService){}

    async onModuleInit() {
        const existsUser = await this.prisma.user.findFirst({
            where: {
                contact: process.env.CONTACT
            }
        })

        if (existsUser){
            Logger.log("Superadmin already exists!")
        }else {
            await this.prisma.user.create({
                data: {
                    fullname: process.env.NAME as string,
                    contact: process.env.CONTACT as string,
                    email: process.env.USER_EMAIL as string,
                    address: "Toshkent Shahar",
                    photo: "null",
                    password: await argon2.hash(process.env.PASSWORD as string),
                    role: Roles.SUPERADMIN
                }
            })
            
            Logger.log("Superadmin created!")
        }

    }
}