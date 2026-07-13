import express from "express";
import { body, validationResult } from "express-validator";
import { signup, login } from "../controllers/auth.controller.js";

const router = express.Router();

const signupValidation = [
	body("fullName").trim().notEmpty().withMessage("Full name is required"),
	body("username").trim().isLength({ min: 3 }).withMessage("Username must be at least 3 chars"),
	body("email").isEmail().withMessage("Valid email is required"),
	body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 chars"),
	(req, res, next) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		next();
	},
];

const loginValidation = [
	body("email").notEmpty().withMessage("Email or username is required"),
	body("password").notEmpty().withMessage("Password is required"),
	(req, res, next) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
		next();
	},
];

router.post("/signup", signupValidation, signup);
router.post("/login", loginValidation, login);

export default router;
