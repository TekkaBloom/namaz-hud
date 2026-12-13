import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quranRouter from "./quran";
import roomsRouter from "./rooms";
import bookmarksRouter from "./bookmarks";
import donationsRouter from "./donations";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quranRouter);
router.use(roomsRouter);
router.use(bookmarksRouter);
router.use(donationsRouter);

export default router;
