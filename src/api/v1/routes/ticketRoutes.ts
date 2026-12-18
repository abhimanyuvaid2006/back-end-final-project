import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { ticketSchemas } from "../validations/ticketValidation";
import * as ticketController from "../controllers/ticketController";

const router: Router = express.Router();

router.get("/", ticketController.getAllTickets);
router.post(
    "/",
    validateRequest(ticketSchemas.create),
    ticketController.createTicket
);
router.get(
    "/:id",
    validateRequest(ticketSchemas.getById),
    ticketController.getTicketById
);
router.put(
    "/:id",
    validateRequest(ticketSchemas.update),
    ticketController.updateTicket
);
router.delete(
    "/:id",
    validateRequest(ticketSchemas.delete),
    ticketController.deleteTicket
);

export default router;