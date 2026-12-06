import QRCode from "qrcode";
import * as qr from "../models/qrModel.js";
import { randomToken } from "../utils/hash.js";

async function send(res, token) {
  res.json({
    qrValue: token.qr_code_value,
    expiresAt: token.expires_at,
    image: await QRCode.toDataURL(token.qr_code_value),
  });
}

export async function getMyQr(req, res) {
  const token =
    (await qr.findActiveByUser(req.user.user_id)) ??
    (await qr.saveToken(req.user.user_id, randomToken()));
  await send(res, token);
}

export async function regenerateQr(req, res) {
  await send(res, await qr.saveToken(req.user.user_id, randomToken()));
}
