import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { ticketSchemas } from "../validations/ticketValidation";
import * as ticketController from "../controllers/ticketController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";

const router: Router = express.Router();

router.get(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    ticketController.getAllTickets
);
router.post(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["admin", "attendee"] }),
    validateRequest(ticketSchemas.create),
    ticketController.createTicket
);
router.get(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin", "attendee"] }),
    validateRequest(ticketSchemas.getById),
    ticketController.getTicketById
);
router.put(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin", "attendee"] }),
    validateRequest(ticketSchemas.update),
    ticketController.updateTicket
);
router.delete(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin", "attendee"] }),
    validateRequest(ticketSchemas.delete),
    ticketController.deleteTicket
);

export default router;