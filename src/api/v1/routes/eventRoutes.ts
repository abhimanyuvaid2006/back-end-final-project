import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { eventSchemas } from "../validations/eventValidation";
import * as eventController from "../controllers/eventController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";

const router: Router = express.Router();

router.get("/", authenticate, eventController.getAllEvents);
router.post(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["admin", "organizer"] }),
    validateRequest(eventSchemas.create),
    eventController.createEvent
);
router.get(
    "/:id",
    authenticate,
    validateRequest(eventSchemas.getById),
    eventController.getEventById
);
router.put(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin", "organizer"] }),
    validateRequest(eventSchemas.update),
    eventController.updateEvent
);
router.delete(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin", "organizer"] }),
    validateRequest(eventSchemas.delete),
    eventController.deleteEvent
);

export default router;