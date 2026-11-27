
import logging

from services import data

log = logging.getLogger("jobby.scheduler")


async def tick(context):
    """Mengirim pengingat dan briefing dari Supabase."""

    try:
        messages = data.due_messages()
    except Exception:
        log.exception("Gagal mengambil pengingat dari Supabase.")
        return

    for message in messages:
        try:
            await context.bot.send_message(
                chat_id=message["chat_id"],
                text=message["text"][:4000],
            )

            data.mark_sent(
                message["user_id"],
                message["key"],
            )

        except Exception:
            log.exception(
                "Gagal mengirim pengingat %s.",
                message.get("key", "unknown"),
            )
