"use server";
import { revalidatePath } from "next/cache";
import { transaction } from "./db";
import { verifyOrderToken, rateLimit } from "./security";
import { type ActionState } from "./admin-actions";
export async function requestCancellation(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const token = String(form.get("token") || "");
  const id = verifyOrderToken(token);
  if (!id || form.get("confirm") !== "on")
    return { error: "Bitte die Anfrage bestätigen." };
  try {
    await rateLimit(`membership-cancellation:${id}`, 5);
    await transaction(async (tx) => {
      const m = await tx.membership.findUnique({ where: { orderId: id } });
      if (!m || m.admission === "ENDED") return;
      const changed = await tx.membership.updateMany({
        where: { id: m.id, cancellationRequestedAt: null },
        data: { cancellationRequestedAt: new Date() },
      });
      if (!changed.count) return;
      await tx.outboxEmail.upsert({
        where: { key: `membership:${m.id}:cancellation-request` },
        update: {},
        create: {
          key: `membership:${m.id}:cancellation-request`,
          recipient: m.email,
          subject: "Beendigungsanfrage eingegangen · Cider Social Club",
          text: `Hallo ${m.name},\n\ndeine Beendigungsanfrage ist eingegangen. Der Verein bearbeitet sie nach den von dir bestätigten Bedingungen.\n\n${m.cancellationInfo}\n\nDiese Eingangsbestätigung legt noch kein Beendigungsdatum fest.\n\nCider Social Club · Mappl Streuobst e.V.\nBad Camberg im Taunus`,
        },
      });
      const settings = await tx.content.findUnique({
        where: { key: "settings" },
      });
      const email = (settings?.value as { contactEmail?: string })
        ?.contactEmail;
      if (email)
        await tx.outboxEmail.upsert({
          where: { key: `membership:${m.id}:cancellation-admin` },
          update: {},
          create: {
            key: `membership:${m.id}:cancellation-admin`,
            recipient: email,
            subject: "Neue Beendigungsanfrage",
            text: `Eine neue Beendigungsanfrage liegt vor. Bitte in der geschützten Mitgliederverwaltung prüfen. Antragsreferenz: ${m.id}`,
          },
        });
    });
    revalidatePath(`/mitgliedschaft/${token}`);
    revalidatePath("/admin/mitglieder");
    return {
      success:
        "Deine Anfrage ist eingegangen. Du erhältst eine Eingangsbestätigung. Der Verein prüft das wirksame Datum nach den geltenden Bedingungen.",
    };
  } catch {
    return {
      error:
        "Die Anfrage konnte nicht gespeichert werden. Bitte erneut versuchen oder den Verein kontaktieren.",
    };
  }
}
