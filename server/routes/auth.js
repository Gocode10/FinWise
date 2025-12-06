const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const router = express.Router();
const {setUser,getUser} = require('../service/service');
const {v4: uuidv4} = require('uuid');

router.post('/register', async (req,res)=> {
    try{
        const {email,password} = req.body;
        const userExist = await User.findOne({email});
        if(userExist) return res.status(400).json({msg: 'User already exists'});

        const hashedpassword = await bcrypt.hash(password, 10);
        const user = new User({ email, password: hashedpassword });
        await user.save();

        const token = setUser(user);
        res.json({ 
            token, 
            user: { 
                id: user._id, 
                email: user.email 
            } 
        });
    } catch(err){
        res.status(500).json({ msg: 'Server error', error: err });
    }
})

router.post('/login', async (req,res)=>{
    try{
        const {email,password} = req.body;
        const user = await User.findOne({email});
        if(!user) return res.status(400).json({msg: 'You need to create an account first!'});

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const token = setUser(user);
        res.json({ 
            token, 
            user: { 
                id: user._id, 
                email: user.email 
            } ,
        });
    } catch(err){
        res.status(500).json({ msg: 'Server error' });
    }
})

module.exports = router;
    