import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new Schema({

    username : {
        type : String,
        required : true,
        unique : true
    },

    password : {
        
        type : String,
        required : true,

    },

    refreshToken : {
     
        type : String,
        required : true ,
        default : " ",
    } 
})

userSchema.pre("save",async function (next){

   if(!this.isModified("password")) return next();

   const salt = 12;
   this.password = await bcrypt.hash(this.password , salt);

   next();
})

const User = model("User", userSchema);


export default User;