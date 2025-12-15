import adminDB from "@/app/lib/admin/instant";
import { authenticateRequest, jsonResponse } from "@/helpers/loginHelper";
import { getKudoDetails } from "@/app/actions/kudo";
import * as Sentry from "@sentry/nextjs";
import { NextRequest } from "next/server";

export async function DELETE(request: NextRequest) {
  try {
   const user = await authenticateRequest(request);

    if (!user) {
      return jsonResponse(401, "Unauthorized");
    }
    const { kudoId } = await request.json();

    if (!kudoId) {
      return jsonResponse(400, "Invalid kudo!");
    }

    const kudo = await getKudoDetails(kudoId);

    if (!kudo) {
      return jsonResponse(404, "Kudo not found");
    }

    const isSender = kudo.$users[0]?.id === user.id;

    const receiver = kudo.kudo_receiver.find(
      (receiver: any) => receiver.$users[0]?.id === user.id
    );
    if (!isSender && !receiver) {
      return jsonResponse(403, "Not authorized to delete this kudo");
    }

    if (isSender || (receiver && kudo.kudo_receiver.length === 1)) {
      // Delete the kudo
      await adminDB.transact(
        kudo.kudo_receiver.map((receiver: any) =>
          adminDB.tx.kudo_receiver[receiver.id].delete()
        )
      );
      await adminDB.transact([adminDB.tx.kudos[kudoId].delete()]);
      return jsonResponse(200, "Kudo deleted successfully");
    }

    if (receiver) {
      // Delete kudo receiver
      await adminDB.transact([adminDB.tx.kudo_receiver[receiver.id].delete()]);
      return jsonResponse(200, "Kudo deleted successfully");
    }
    return jsonResponse(500, "Something went wrong!");
  } catch (error: any) {
      const status = error?.response?.status || 500;
        if (status >= 500) {
          Sentry.captureException(error);
        }
        console.error("Error deleting kudo:", error);
        return jsonResponse(
          status,
          error?.response?.data.message || "Internal server error"
        );
  }
}
