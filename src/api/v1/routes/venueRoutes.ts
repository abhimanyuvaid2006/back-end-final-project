import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { venueSchemas } from "../validations/venueValidation";
import * as venueController from "../controllers/venueController";

const router: Router = express.Router();

router.get("/", venueController.getAllVenues);
router.post(
    "/",
    validateRequest(venueSchemas.create),
    venueController.createVenue
);
router.get(
    "/:id",
    validateRequest(venueSchemas.getById),
    venueController.getVenueById
);
router.put(
    "/:id",
    validateRequest(venueSchemas.update),
    venueController.updateVenue
);
router.delete(
    "/:id",
    validateRequest(venueSchemas.delete),
    venueController.deleteVenue
);

export default router;