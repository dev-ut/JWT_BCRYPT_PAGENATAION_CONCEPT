import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
dotenv.config();


const app = express();
app.use(express.json());

// server test ke liye in memory user save
const user = [];
const loggedinuser = [];

// register
app.post('/register', (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            message: "all fields are required"
        });
    }

    if (user.find(u => u.email === email)) {
        return res.status(400).json({
            message: "user already exists"
        });
    }
    const hashedPassword = bcrypt.hashSync(password, 8);

    user.push({ username, email, password: hashedPassword });

    res.status(200).json({
        message: "user registered successfully"
    });
});

// fetch users with pagenation for optimization
const alluser=[];
app.get('/getuser', (req, res) => {
   const page=parseInt(req.query.page) ||1;
   console.log(req.query.page);
   const limit=parseInt(req.query.limit)||2;
   const stindex=(page-1)*limit;
   const eindex=page*limit;
   // now array ko chunksmein todenge
   const paginateduser=user.slice(stindex,eindex);

    res.status(200).json({
        message:`users fetched successfully ,page ${page}`,
        alluser:user,
        paginateduser:paginateduser
    });
});

// login
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const founduser = user.find(u => u.username === username);
    if (!founduser) {
        return res.status(400).json({ message: "invalid credentials" });
    }

    const passMatch = bcrypt.compareSync(password, founduser.password);
    if (!passMatch) {
        return res.status(400).json({ message: "password does not match" });
    }

    const id = user.indexOf(founduser);

    const token = jwt.sign(
        { id: id },                     // ✅ payload object
        process.env.JWT_SECRET,         // ✅ secret exists
        { expiresIn: "1h" }
    );

    loggedinuser.push({
        id,
        username,
        token
    });

    return res.status(200).json({
    message: "login successful",
    loggedinuser: loggedinuser
});

});





// test
app.get('/', (req, res) => {
    res.status(200).json({
        message: "server is running"
    });
});

app.listen(3000, () => {
    console.log("server is running on port 3000");
});