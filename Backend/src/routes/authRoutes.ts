import express,{NextFunction} from "express";
import { body ,validationResult} from "express-validator";
import { signup, login, getMe } from "../controllers/authController";
import { protect } from "../middleware/auth";

const router = express.Router();

const signupValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is Required")
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),
    body('email').trim().notEmpty().withMessage("Email is Required").isEmail().withMessage('Please provide a valid email').normalizeEmail(),

      body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
 
];

// Validation rules for login
const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Routes
router.post('/signup',signupValidation, signup);// ,
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);

export default router
