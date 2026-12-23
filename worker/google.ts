import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);

export async function verifyGoogle(
  credential: string,
  client: string,
  nonce: string,
  key: JWTVerifyGetKey = keys,
) {
  const { payload } = await jwtVerify(credential, key, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: client,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "iat", "sub", "nonce"],
    maxTokenAge: "10m",
  });
  if (
    !payload.sub ||
    payload.nonce !== nonce ||
    (payload.azp !== undefined && payload.azp !== client) ||
    typeof payload.email !== "string" ||
    !payload.email ||
    payload.email_verified !== true
  )
    throw Error("Unverified identity");
  return { sub: payload.sub, email: payload.email };
}
