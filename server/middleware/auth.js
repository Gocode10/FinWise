const {getUser} = require('../service/service')

async function authMiddleware(req,res,next){

    try{
    const token = req.headers.authorization?.split(' ')[1];
    if(!token){
        return res.status(401).json({msg: 'Kindly login to continue'});
    }

    const user = getUser(token);
    if(!user){
        return res.status(401).json({msg: 'Token is not valid'});
    }

    req.userId = user.id;
    next();
    } catch(error){
        res.status(401).json({ msg: 'Token is not valid' });
    }

}

module.exports = authMiddleware;