import mongoose, { Schema , model} from "mongoose";
import dotenv from "dotenv";

dotenv.config()


mongoose.connect(process.env.MONGO_URI!)
    .then(() => console.log("db connected")
    )
const UserSchema = new Schema({
   username : {
     type: String,
     required : true,
     unique :true
    },
    password : {
        type : String ,
        required : true,
    }
})


const ContentSchema = new Schema({
    title : String,
    link : String,
    tags : [{
        type: mongoose.Types.ObjectId,
        ref : 'Tag'
    }],
    type:  String  ,
    userId : [{
        type : mongoose.Types.ObjectId ,
        ref : 'User',
        required : true
    }]
    
})


const LinkShare = new Schema({
    hash : String,
    userId : [{
        type: mongoose.Types.ObjectId,
        ref : 'User',
        required:true,
        unique : true
    }]
})

export const LinkModel = model("Share",LinkShare)
export const ContentModel = model("Content" , ContentSchema)
export const UserModel = model("User",UserSchema);
