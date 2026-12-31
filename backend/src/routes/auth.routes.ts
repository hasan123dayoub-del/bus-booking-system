import { Router } from "express";
import * as ctrl from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";
import { authLimiter } from "../middleware/rateLimit";
import { validateBody } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validators/auth.validators";

const router = Router();

router.post("/register", authLimiter, validateBody(registerSchema), ctrl.register);
router.post("/login", authLimiter, validateBody(loginSchema), ctrl.login);
router.get("/me", authenticate, ctrl.me);

export default router;
