import { onCall, HttpsError } from "firebase-functions/v2/https";
import { logger } from "firebase-functions/v2";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Anthropic from "@anthropic-ai/sdk";

initializeApp();

const STAFF_ROLES = [
  "super_admin",
  "admin",
  "designer",
  "community_manager",
  "video_editor",
  "photographer",
  "sales",
  "client",
];

/**
 * Sets agencyId/role/clientId custom claims on a user.
 * Only super_admin/admin of the SAME agency may call it. This is the only
 * place claims are written — the client SDK can never set them directly.
 */
export const setUserRole = onCall(async (req) => {
  const caller = req.auth;
  if (!caller) throw new HttpsError("unauthenticated", "Inicia sesión.");

  const callerRole = caller.token.role;
  const callerAgency = caller.token.agencyId;
  if (!["super_admin", "admin"].includes(callerRole)) {
    throw new HttpsError("permission-denied", "No autorizado.");
  }

  const { uid, role, agencyId, clientId = null } = req.data || {};
  if (!uid || !role || !agencyId) {
    throw new HttpsError("invalid-argument", "Faltan uid, role o agencyId.");
  }
  if (!STAFF_ROLES.includes(role)) {
    throw new HttpsError("invalid-argument", "Rol inválido.");
  }
  // Admins (non-super) can only assign within their own agency.
  if (callerRole === "admin" && agencyId !== callerAgency) {
    throw new HttpsError(
      "permission-denied",
      "Solo puedes gestionar tu agencia.",
    );
  }
  if (role === "client" && !clientId) {
    throw new HttpsError("invalid-argument", "Un cliente requiere clientId.");
  }

  await getAuth().setCustomUserClaims(uid, { agencyId, role, clientId });
  return { ok: true };
});

/**
 * Bootstraps a brand-new agency together with its first super_admin account.
 *
 * This is the only entry point that can create the FIRST privileged user of an
 * agency, so it cannot rely on an existing caller's role like setUserRole does.
 * Instead it is gated by a shared setup secret (AGENCY_SETUP_KEY). Anyone with
 * that key may onboard an agency; without it the call is rejected.
 *
 * Steps: validate key + input, create the Auth user, create the agency document
 * (Admin SDK, so Firestore rules don't block the bootstrap), then set the
 * super_admin claims. The logo is uploaded later from the client, once the user
 * is signed in and carries the agencyId claim that Storage rules require.
 */
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const createAgencyAccount = onCall(
  { secrets: ["AGENCY_SETUP_KEY"] },
  async (req) => {
    const { setupKey, email, password, agencyName, colors } = req.data || {};

    const expectedKey = process.env.AGENCY_SETUP_KEY;
    if (!expectedKey || setupKey !== expectedKey) {
      throw new HttpsError(
        "permission-denied",
        "Clave de configuración inválida.",
      );
    }

    if (!email || !password || !agencyName) {
      throw new HttpsError(
        "invalid-argument",
        "Faltan correo, contraseña o nombre de agencia.",
      );
    }
    if (typeof password !== "string" || password.length < 6) {
      throw new HttpsError(
        "invalid-argument",
        "La contraseña debe tener al menos 6 caracteres.",
      );
    }
    const primary = colors?.primary;
    if (!primary || !HEX_COLOR.test(primary)) {
      throw new HttpsError(
        "invalid-argument",
        "El color de marca no es válido (usa #RRGGBB).",
      );
    }

    const auth = getAuth();
    const dbAdmin = getFirestore();

    let userRecord;
    try {
      userRecord = await auth.createUser({
        email,
        password,
        displayName: agencyName,
      });
    } catch (err) {
      logger.error("createUser falló", {
        code: err.code,
        message: err.message,
      });
      if (err.code === "auth/email-already-exists") {
        throw new HttpsError(
          "already-exists",
          "Ya existe una cuenta con ese correo.",
        );
      }
      if (err.code === "auth/invalid-email") {
        throw new HttpsError("invalid-argument", "El correo no es válido.");
      }
      throw new HttpsError("internal", "No se pudo crear el usuario.");
    }

    const uid = userRecord.uid;
    const agencyRef = dbAdmin.collection("agencies").doc();
    const agencyId = agencyRef.id;

    try {
      await agencyRef.set({
        name: agencyName,
        colors: { primary },
        logoUrl: null,
        createdAt: FieldValue.serverTimestamp(),
        createdBy: uid,
      });
      await agencyRef.collection("users").doc(uid).set({
        email,
        role: "super_admin",
        createdAt: FieldValue.serverTimestamp(),
      });
      await auth.setCustomUserClaims(uid, {
        agencyId,
        role: "super_admin",
        clientId: null,
      });
    } catch (err) {
      logger.error("Creación de agencia falló", {
        code: err.code,
        message: err.message,
        uid,
      });
      // Roll back the orphaned Auth user so a retry can reuse the email.
      await auth.deleteUser(uid).catch(() => {});
      throw new HttpsError("internal", "No se pudo crear la agencia.");
    }

    return { ok: true, agencyId, uid };
  },
);

/** Maps Firebase Auth createUser errors to friendly HttpsError codes. */
function mapCreateUserError(err) {
  logger.error("createUser falló", { code: err.code, message: err.message });
  if (err.code === "auth/email-already-exists") {
    return new HttpsError("already-exists", "Ya existe una cuenta con ese correo.");
  }
  if (err.code === "auth/invalid-email") {
    return new HttpsError("invalid-argument", "El correo no es válido.");
  }
  if (err.code === "auth/invalid-password") {
    return new HttpsError("invalid-argument", "La contraseña no es válida.");
  }
  return new HttpsError("internal", "No se pudo crear el usuario.");
}

/**
 * Creates a STAFF user (any role except client) inside the caller's agency,
 * sets its claims and writes the team directory doc. Only super_admin/admin.
 */
export const createTeamUser = onCall(async (req) => {
  const caller = req.auth;
  if (!caller) throw new HttpsError("unauthenticated", "Inicia sesión.");
  if (!["super_admin", "admin"].includes(caller.token.role)) {
    throw new HttpsError("permission-denied", "No autorizado.");
  }

  const agencyId = caller.token.agencyId;
  const { email, password, name, role } = req.data || {};
  if (!email || !password || !role) {
    throw new HttpsError("invalid-argument", "Faltan correo, contraseña o rol.");
  }
  if (!STAFF_ROLES.includes(role) || role === "client") {
    throw new HttpsError("invalid-argument", "Rol de equipo inválido.");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw new HttpsError("invalid-argument", "La contraseña debe tener al menos 6 caracteres.");
  }

  const auth = getAuth();
  const dbAdmin = getFirestore();

  let userRecord;
  try {
    userRecord = await auth.createUser({ email, password, displayName: name || email });
  } catch (err) {
    throw mapCreateUserError(err);
  }

  const uid = userRecord.uid;
  try {
    await auth.setCustomUserClaims(uid, { agencyId, role, clientId: null });
    await dbAdmin.doc(`agencies/${agencyId}/users/${uid}`).set({
      name: name || "",
      email,
      role,
      active: true,
      createdAt: FieldValue.serverTimestamp(),
      createdBy: caller.uid,
    });
  } catch (err) {
    logger.error("createTeamUser falló", { code: err.code, message: err.message, uid });
    await auth.deleteUser(uid).catch(() => {});
    throw new HttpsError("internal", "No se pudo crear el usuario.");
  }

  return { ok: true, uid };
});

/**
 * Enables/disables a team member's account (and reflects it on the user doc).
 * Only super_admin/admin of the same agency; can't act on yourself.
 */
export const setUserActive = onCall(async (req) => {
  const caller = req.auth;
  if (!caller) throw new HttpsError("unauthenticated", "Inicia sesión.");
  if (!["super_admin", "admin"].includes(caller.token.role)) {
    throw new HttpsError("permission-denied", "No autorizado.");
  }

  const agencyId = caller.token.agencyId;
  const { uid, active } = req.data || {};
  if (!uid || typeof active !== "boolean") {
    throw new HttpsError("invalid-argument", "Faltan uid o active.");
  }
  if (uid === caller.uid) {
    throw new HttpsError("failed-precondition", "No puedes cambiar tu propia cuenta.");
  }

  const dbAdmin = getFirestore();
  const ref = dbAdmin.doc(`agencies/${agencyId}/users/${uid}`);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new HttpsError("not-found", "El usuario no pertenece a tu agencia.");
  }

  await getAuth().updateUser(uid, { disabled: !active });
  await ref.update({ active });
  return { ok: true };
});

/**
 * Creates a CLIENT portal user bound to an existing client (claim clientId),
 * and links it back on the client doc. Only super_admin/admin/sales.
 */
export const createClientUser = onCall(async (req) => {
  const caller = req.auth;
  if (!caller) throw new HttpsError("unauthenticated", "Inicia sesión.");
  if (!["super_admin", "admin", "sales"].includes(caller.token.role)) {
    throw new HttpsError("permission-denied", "No autorizado.");
  }

  const agencyId = caller.token.agencyId;
  const { clientId, email, password } = req.data || {};
  if (!clientId || !email || !password) {
    throw new HttpsError("invalid-argument", "Faltan clientId, correo o contraseña.");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw new HttpsError("invalid-argument", "La contraseña debe tener al menos 6 caracteres.");
  }

  const auth = getAuth();
  const dbAdmin = getFirestore();

  const clientRef = dbAdmin.doc(`agencies/${agencyId}/clients/${clientId}`);
  const clientSnap = await clientRef.get();
  if (!clientSnap.exists) {
    throw new HttpsError("not-found", "El cliente no existe.");
  }

  let userRecord;
  try {
    userRecord = await auth.createUser({
      email,
      password,
      displayName: clientSnap.data().name || email,
    });
  } catch (err) {
    throw mapCreateUserError(err);
  }

  const uid = userRecord.uid;
  try {
    await auth.setCustomUserClaims(uid, { agencyId, role: "client", clientId });
    await dbAdmin.doc(`agencies/${agencyId}/users/${uid}`).set({
      email,
      role: "client",
      clientId,
      active: true,
      createdAt: FieldValue.serverTimestamp(),
      createdBy: caller.uid,
    });
    await clientRef.update({ portalUid: uid, email });
  } catch (err) {
    logger.error("createClientUser falló", { code: err.code, message: err.message, uid });
    await auth.deleteUser(uid).catch(() => {});
    throw new HttpsError("internal", "No se pudo crear el acceso del cliente.");
  }

  return { ok: true, uid };
});

/**
 * AI generation via Claude. The Anthropic API key stays server-side
 * (Functions secret ANTHROPIC_API_KEY) so it is never exposed to the browser.
 * `kind` selects the prompt template; `input` carries module-specific context.
 */
export const aiGenerate = onCall(
  { secrets: ["ANTHROPIC_API_KEY"] },
  async (req) => {
    if (!req.auth) throw new HttpsError("unauthenticated", "Inicia sesión.");
    if (req.auth.token.role === "client") {
      throw new HttpsError("permission-denied", "No autorizado.");
    }

    const {
      kind = "ideas",
      prompt = "",
      model = "claude-sonnet-4-6",
    } = req.data || {};
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const systemByKind = {
      ideas:
        "Eres un estratega de contenido para una agencia de marketing. Devuelve ideas concretas y accionables.",
      copy: "Eres un copywriter senior de redes sociales. Escribe copies listos para publicar.",
      calendar:
        "Eres un planner de contenido. Devuelve un calendario mensual estructurado.",
      analysis:
        "Eres un analista de métricas de redes sociales. Resume hallazgos y recomendaciones.",
    };

    const message = await anthropic.messages.create({
      model,
      max_tokens: 1500,
      system: systemByKind[kind] || systemByKind.ideas,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("");
    return { text };
  },
);
