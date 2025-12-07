import express from 'express'
const app = express()
import { UserModel, ContentModel ,LinkModel } from './db.js'
import jwt from 'jsonwebtoken'
import bcrypt from "bcrypt"
import cors from "cors"
import { userMiddleware } from './middelware.js'
import { random } from './utils.js'


app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cors())



app.post("/api/v1/signup", async (req,res) =>{

const { username , password} = req.body;
if(!username || !password){
    return res.status(400).json({msg:'Missing input fields'})
}

try {
     const salt =  await bcrypt.genSalt(10)
     const hashedPassword = await  bcrypt.hash(password,salt)
    
     await UserModel.create({
        username,
        password:hashedPassword
     })
     return res.status(200).json({msg : "Signed Up"})
    
} catch (error:any) {
    if(error.code === 11000){
        return res.status(409).json({msg:"User Already exists"});
    }

    console.error("Signup error:", error);
        return res.status(500).json({
            msg: "Something went wrong",
            error: error.message
        });
    
}
})




app.post("/api/v1/signin", async (req,res) =>{
try{
const { username ,password} = req.body;
if(!username || !password){
    return res.status(400).json({msg:'Both Username and passwword is reuired'})
}


    const user = await UserModel.findOne({username})
     if (!user) {
            return res.status(404).json({
                msg: "User not found"
            })
        }

        const isPasswordCorrect = await bcrypt.compare(password,user.password);
        if(!isPasswordCorrect){
            return res.status(401).json({
                msg: "PAssword is incorrect"
            });
        }
        const token = jwt.sign({
            id:user._id,
            username:user.username
        },process.env.JWT_SECRET!)

        return res.status(200).json({
            msg:"Login Succesfull",
            token
        })
    
} catch (error) {
    console.log("Signin error");

        return res.status(411).json({
            msg: "Something went wrong",
            error: error
        })
    
}  

})

app.post("/api/v1/content", userMiddleware,async (req,res) =>{
  
        const link = req.body.link;
        const title = req.body.title;

       const content =  await ContentModel.create({
            link,
            title,
            //@ts-ignore
            userId:req.userId,
            tags:[]
        })
        res.json({
            content,
            msg:"content added"
        })
})


app.get("/api/v1/content", userMiddleware, async(req,res) =>{
    //@ts-ignore
    const userId = req.userId
    const content = await ContentModel.find({
        userId
    }).populate("userId" , "username")

   res.status(200).json({
    content
   })

})


app.delete("/api/v1/content", async (req,res) =>{
    const contentId = req.body.contentId

    await ContentModel.deleteMany({
        contentId,
        //@ts-ignore
        userId: req.userId
    })

    res.json({
        msg: "content deleted"
    })
})









app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
    const { share } = req.body;
    if (share) {
        
        //@ts-ignore
        const existingLink = await LinkModel.findOne({ userId: req.userId });
        if (existingLink) {
            res.json({ hash: existingLink.hash }); 
            return;
        }
 
        const hash = random(10);
        //@ts-ignore
        await LinkModel.create({ userId: req.userId, hash });
        res.json({ hash }); 
    } else {
        
        //@ts-ignore
        await LinkModel.deleteOne({ userId: req.userId });
        res.json({ message: "Removed link" }); 
    }
});




app.get('/api/v1/brain/:shareLink', async (req, res) => {
    const hash = req.params.shareLink

    //find the link form hash
    const link = await LinkModel.findOne({
        hash
    })

    if (!link) {
        return res.status(411).json({
            msg: "Invalid link"
        })
    }

    //Fetch content & user details
    const content = await ContentModel.find({
        userId: link.userId
    })

    const user = await UserModel.findOne({
        _id: link.userId
    });

    if (!user) {
        return res.status(411).json({
            msg: "User not found"
        })
    }
    //if everything is fine, send username & content
    res.json({
        username: user.username,
        content
    })
})

app.listen(8080,()=>{
    console.log("Server is running on http://localhost:8080");
})