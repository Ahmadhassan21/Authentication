import config from "../config/config.js";

const baseOptions = () => ({
  httpOnly: config.cookie.httpOnly,
  secure: config.cookie.secure,
  sameSite: config.cookie.sameSite,
  path: config.cookie.path,
});

export function setRefreshTokenCookie(res, token) {
  res.cookie(config.cookie.name, token, {
    ...baseOptions(),
    maxAge: config.cookie.maxAgeMs,
  });
}

export function clearRefreshTokenCookie(res) {
  res.clearCookie(config.cookie.name, baseOptions());
}

export function getRefreshTokenFromRequest(req) {
  return req.cookies?.[config.cookie.name] || null;
}
