import { Router } from "express";
import { LocationsController } from "./controller.js";

const router = Router();
const controller = new LocationsController();

router.get("/", controller.list);

export default router;
