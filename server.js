const express  = require("express")
const path = require("path")
const {open} = require("sqlite") 
const cors = require("cors") 
const sqlite3 = require("sqlite3")
const bcrypt = require("bcrypt") 
const dbpath = path.join(__dirname , "database.db")
const app = express()  
app.use(express.json()) 
app.use(cors({ origin: "*" }));
let db = null 
const initilizingDBAndServer = async()=>{
     try{
         db = await open({
             filename:dbpath , 
             driver:sqlite3.Database
         }) 
         app.listen(3000,"0.0.0.0", () => {
               console.log("This server is running at http://localhost:3000")
         })
     } 
     catch(err){
        res.status(400).send(err.message)
     }
} 
initilizingDBAndServer()   

app.post("/register/" , async(req,res)=>{
     const registerData = req.body; 
     const {username,email,password} = registerData; 
     console.log(username,email,password)  
     try{
        const userValidity =`
           select 
           * 
           from  
           users 
           where 
           username = '${username}'
        ` 
        const dbResponse = await db.get(userValidity)
        if(dbResponse !== undefined){
             res.status(400).json({success:false, message:"User Already exists"})
        } 
        else{  
              const hashedPassword = await bcrypt.hash(password , 10)
               const insertingUsersData =`
                insert 
                into users (email,password,username)
                values 
                ('${email}' , '${hashedPassword}' , '${username}')
               ` 
               const dbResponse = await db.run(insertingUsersData)
               res.json({success:true, message:"Register Successfully"})  
        }
     } 
     catch(err){
         res.status(400).json(err.message)
     }
})