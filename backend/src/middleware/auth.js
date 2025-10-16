import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ errors: ['No token provided'] });    
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId; // Attach userId to request
        req.role = decoded.role; // Attach role to request
        next();
    } catch (error) {
        console.error('Token verification error:', error.message);
        return res.status(401).json({ errors: ['Invalid or expired token'] });
    }
};

export const restrictToAdmin = (req, res, next) => {
    if (req.role !== 'admin') {
        return res.status(403).json({ errors: ['Access denied: Admins only'] });
    }
    next();
};

//export default verifyToken;