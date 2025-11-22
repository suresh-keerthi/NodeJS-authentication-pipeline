import mongoose, { mongo } from "mongoose";

async function connect(){

    await mongoose.connect("mongodb://localhost:27017/local");

    console.log("connected to db");
    
};


connect().catch(console.error);