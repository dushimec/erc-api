import { Router, Request, Response } from "express";

import signUpRoute from "./auth.route";
import userRoute from "./user.route";
import memberRoute from "./member.route";
import formRoute from "./form.route";
import serviceRoute from "./service.route";
import pastoralRoute from "./pastoral.route";
import financialRoute from "./financial.route";
import sermonRoute from "./sermon.route";
import mediaRoute from "./media.route";
import certificationRoute from "./certification.route";
import communicationRoute from "./communication.route";
import communityRoute from "./community.route";
import overviewRoute from "./overview.route";
import websiteRoute from "./website.route";
import contactRoute from "./contact.route";
import { requestLogger } from "../middlewares/requestLogger";

const router = Router();

router.use(requestLogger);

router.get("/", (req: Request, res: Response) => {

  res.json({ message: "Welcome to ERChurch Management API v1 (Build V4 - Active)" });
});

router.use("/auth", signUpRoute);
router.use("/users", userRoute);
router.use("/members", memberRoute);
router.use("/forms", formRoute);
router.use("/services", serviceRoute);
router.use("/pastoral", pastoralRoute);
router.use("/finance", financialRoute);
router.use("/sermons", sermonRoute);
router.use("/media", mediaRoute);
router.use("/certifications", certificationRoute);
router.use("/certificates", certificationRoute);
router.use("/communication", communicationRoute);
router.use("/community", communityRoute);
router.use("/overview", overviewRoute);
router.use("/website", websiteRoute);
router.use("/contact", contactRoute);

export default router;
