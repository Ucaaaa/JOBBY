
"""Entry point Telegram Bot JOBBY."""

import logging

from telegram.ext import (
    Application,
    CallbackQueryHandler,
    CommandHandler,
    MessageHandler,
    filters,
)

import config
from handlers import commands as c
from scheduler.jobs import tick


logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)

logger = logging.getLogger(__name__)


def build_telegram_app():
    config.validate_config()

    telegram_app = (
        Application.builder()
        .token(config.TOKEN)
        .build()
    )

    command_handlers = [
        ("start", c.start),
        ("help", c.help_),
        ("summary", c.summary),
        ("applications", c.applications),
        ("status", c.status),
        ("upcoming", c.upcoming),
        ("reminders", c.reminders),
        ("update", c.update_cmd),
        ("followup", c.followup),
        ("settings", c.settings),
        ("disconnect", c.disconnect),
    ]

    for command, callback in command_handlers:
        telegram_app.add_handler(
            CommandHandler(command, callback)
        )

    telegram_app.add_handler(
        CallbackQueryHandler(c.callback)
    )

    telegram_app.add_handler(
        MessageHandler(
            filters.TEXT & ~filters.COMMAND,
            c.text,
        )
    )

    if telegram_app.job_queue is None:
        raise RuntimeError(
            "JobQueue tidak tersedia. "
            "Periksa instalasi python-telegram-bot[job-queue]."
        )

    telegram_app.job_queue.run_repeating(
        tick,
        interval=60,
        first=10,
    )

    return telegram_app


def main():
    try:
        telegram_app = build_telegram_app()

        logger.info(
            "JOBBY Telegram Assistant terhubung dan sedang berjalan."
        )

        telegram_app.run_polling()

    except KeyboardInterrupt:
        logger.info("JOBBY Telegram Assistant dihentikan.")

    except Exception:
        logger.exception(
            "Terjadi kesalahan saat menjalankan Telegram Bot JOBBY."
        )
        raise


if __name__ == "__main__":
    main()
