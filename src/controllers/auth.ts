import { generateOTP, verifyOTP } from "../service/auth.service";
import express from "express";

const authRouter = express.Router();

authRouter.post("/generate-otp", async (req: any, res: any) => {
  const { userId } = req.body;
  const companyId = req.query.co;

  if (!userId || !companyId) {
    return res
      .status(400)
      .json({ error: "Missing required fields", status: 400 });
  }

  const result = await generateOTP(userId, companyId);

  res.json({ result });
});

authRouter.post("/verify-otp", async (req: any, res: any) => {
  const { userId, otp } = req.body;
  const companyId = req.query.co;
  if (!otp || !userId || !companyId) {
    return res
      .status(400)
      .json({ error: "Missing required fields", status: 400 });
  }
  const result = await verifyOTP(otp, userId, companyId);
  res.json({ result });
});

export default authRouter;
