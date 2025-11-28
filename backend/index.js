import dotenv from 'dotenv';
dotenv.config() // loads .env file contents into process.env by default

import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const app = express();

// middleware setup
app.use(cors()); 
app.use(express.json()); 


const SECRET = process.env.SECRET_KEY;


// dummy user (legal/compliance reviewer) credentials for login (in real systems -> database)
const USER = {username: "reviewer", password: "legal123"};



//------------------------------- LOGIN ROUTE -----------------------------------------------

// authenticates the user and returns a JWT token
app.post("/login", (req,res)=>{
    const {username, password} = req.body;

    // check if credentials match our demo user 
    if (username === USER.username && password === USER.password){

        // compact string --> header.payload.signature 
        const token = jwt.sign({username}, SECRET, {expiresIn: "1h"});

        // send the token back to frontend
        return res.json({token});
    }

    // otherwise respond with unauthorized
    res.status(401).json({error: "Invalid credentials"});
});

// ------------------------------ AUTH MIDDLEWARE ------------------------------

// used to protect routes that require login - protects routes from unauthorized access
function auth(req, res, next){
    const token = req.headers.authorization; //token expected in Authorization header

    // if no token, user is not logged in
    if (!token) return res.status(401).json({error: "Missing token"});

    try {
        req.user = jwt.verify(token, SECRET); // verify and decode token
        next(); // continue to actual route
    } catch {
        res.status(401).json({error: "Invalid or expired token"})
    }
}


//------------------------------- COMPLIANCE NOTES STORAGE ----------------------------

// temporary in-memory store (resets when server restarts)
let complianceNotes = [];

// protected route: add a new compliance review note
app.post("/notes", auth, (req, res) => {
    complianceNotes.push(req.body.text);
    res.json({message: "Compliance note saved"});
});

// protected route: get all tax notes
app.get("/notes", auth, (req, res) => {
    res.json(complianceNotes);
});


// analyze the note using agentic workflow
app.post("/analyze", async (req, res) => {
  try {
    const response = await fetch("http://127.0.0.1:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: req.body.text })
    });

    const data = await response.json();
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI service failed" });
  }
});



//------------------------------- START SERVER ---------------------------------------
app.listen(3000, () => console.log("Compliance Note Review backend running on http://localhost:3000"));


