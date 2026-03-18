import { Character } from "./character.entity";

export class User {
    constructor(
        public id?: string,
        public username?: string,
        public email?: string,
        public password?: string,
        public createdAt?:Date,
        public updatedAt?:Date,
        public persons?:any

    ){}
}
