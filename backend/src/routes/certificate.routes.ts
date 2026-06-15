import { Router } from "express";
import { listCertificates } from "../controllers/certificate.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

router.get("/", authenticateUser, authorizeRoles("STUDENT"), listCertificates);

export default router;
