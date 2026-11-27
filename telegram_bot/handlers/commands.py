
import re
from functools import wraps

from telegram import (
    InlineKeyboardButton as B,
    InlineKeyboardMarkup as M,
    Update,
)
from telegram.ext import ContextTypes

from services import data


STATUSES = data.STATUSES

HELP = (
    "/summary - ringkasan lamaran\n"
    "/applications - daftar lamaran\n"
    "/status <nama> - cek status lamaran\n"
    "/upcoming - aktivitas mendatang\n"
    "/reminders - pengaturan pengingat\n"
    "/update - ubah status atau tambah catatan\n"
    "/followup - daftar follow-up\n"
    "/settings - pengaturan notifikasi\n"
    "/settings 07:30 - ubah jam briefing\n"
    "/disconnect - putuskan akun"
)


async def reply(update, text, kb=None):
    message = update.effective_message

    if message:
        await message.reply_text(
            str(text)[:4000],
            reply_markup=kb,
        )


def linked(fn):
    @wraps(fn)
    async def wrapper(
        update: Update,
        context: ContextTypes.DEFAULT_TYPE,
    ):
        user = data.user_for(update.effective_user.id)

        if not user:
            return await reply(
                update,
                "Akun belum terhubung.\n\n"
                "Buka website JOBBY, masuk ke menu Telegram, "
                "buat kode koneksi, lalu kirim /start KODE.",
            )

        return await fn(update, context, user)

    return wrapper


async def start(update, context):
    telegram_id = update.effective_user.id

    if context.args:
        code = context.args[0].strip()

        if not re.fullmatch(r"\d{6}", code):
            return await reply(
                update,
                "Kode harus terdiri dari 6 angka. "
                "Buat kode baru melalui menu Telegram di website JOBBY.",
            )

        success = data.link(code, telegram_id)

        if success:
            return await reply(
                update,
                "Akun berhasil terhubung ke JOBBY!\n\n"
                "Ketik /help untuk melihat daftar perintah.",
            )

        return await reply(
            update,
            "Kode tidak valid, sudah digunakan, atau kedaluwarsa.\n"
            "Pastikan kamu menggunakan kode terbaru dari website JOBBY.",
        )

    user = data.user_for(telegram_id)

    if user:
        return await reply(
            update,
            f"Halo {user.name}! Akun JOBBY kamu sudah terhubung.\n"
            "Ketik /help untuk melihat daftar perintah.",
        )

    await reply(
        update,
        "Halo! Aku JOBBY Assistant.\n\n"
        "Untuk menghubungkan akun:\n"
        "1. Buka website JOBBY.\n"
        "2. Masuk ke menu Telegram.\n"
        "3. Buat kode koneksi.\n"
        "4. Kirim /start KODE ke bot ini.",
    )


async def help_(update, context):
    await reply(update, HELP)


@linked
async def summary(update, context, user):
    await reply(update, data.summary_text(user))


@linked
async def applications(update, context, user):
    await reply(update, data.applications_text(user))


@linked
async def upcoming(update, context, user):
    await reply(update, data.upcoming_text(user))


@linked
async def reminders(update, context, user):
    await reply(update, data.reminders_text(user))


@linked
async def followup(update, context, user):
    await reply(update, data.followups_text(user))


def app_buttons(rows, prefix):
    buttons = []

    for application in rows:
        label = (
            f"{application.position} @ {application.company_name}"
        )

        buttons.append([
            B(
                label[:55],
                callback_data=f"{prefix}:{application.id}",
            )
        ])

    return M(buttons)


@linked
async def status(update, context, user):
    query = " ".join(context.args).strip()

    if not query:
        return await reply(
            update,
            "Contoh penggunaan:\n/status Gojek",
        )

    rows = data.find_apps(user, query)

    if not rows:
        return await reply(
            update,
            "Tidak ada lamaran yang cocok dengan pencarian tersebut.",
        )

    if len(rows) == 1:
        return await send_status(update, rows[0])

    await reply(
        update,
        "Ada beberapa hasil. Pilih lamaran:",
        app_buttons(rows, "st"),
    )


async def send_status(update, application):
    keyboard = M([
        [
            B(
                "Tambah catatan",
                callback_data=f"nt:{application.id}",
            ),
            B(
                "Ubah status",
                callback_data=f"up:{application.id}",
            ),
        ]
    ])

    await reply(
        update,
        data.status_text(application),
        keyboard,
    )


@linked
async def update_cmd(update, context, user):
    query = " ".join(context.args).strip()

    if query:
        rows = data.find_apps(user, query)
    else:
        rows = data.latest_apps(user, 8)

    if not rows:
        return await reply(
            update,
            "Tidak ada lamaran yang ditemukan.",
        )

    await reply(
        update,
        "Pilih lamaran yang ingin diperbarui:",
        app_buttons(rows, "up"),
    )


@linked
async def settings(update, context, user):
    if context.args:
        success = data.set_time(user, context.args[0])

        if not success:
            return await reply(
                update,
                "Format jam tidak valid.\n"
                "Contoh: /settings 07:30",
            )

    await show_settings(update, user)


async def show_settings(update, user):
    preference = data.prefs(user).to_dict()
    days = preference["reminder_days"]

    keyboard = M([
        [
            B(
                f"{'✅' if day in days else '⬜'} H-{day}",
                callback_data=f"rd:{day}",
            )
            for day in (3, 1, 0)
        ],
        [
            B(
                (
                    "Notifikasi: aktif"
                    if preference["telegram_notifications"]
                    else "Notifikasi: mati"
                ),
                callback_data="rd:n",
            )
        ],
    ])

    await reply(
        update,
        "Pengaturan JOBBY\n\n"
        f"Briefing harian: {preference['briefing_time']}\n"
        f"Pengingat: "
        f"{', '.join('H-' + str(day) for day in days) if days else 'tidak ada'}\n"
        f"Notifikasi: "
        f"{'aktif' if preference['telegram_notifications'] else 'mati'}",
        keyboard,
    )


@linked
async def disconnect(update, context, user):
    data.disconnect(update.effective_user.id)

    context.user_data.clear()

    await reply(
        update,
        "Akun JOBBY berhasil diputuskan.\n"
        "Kamu bisa menghubungkan kembali kapan saja "
        "dengan kode baru dari website.",
    )


@linked
async def callback(update, context, user):
    query = update.callback_query
    await query.answer()

    kind, _, value = query.data.partition(":")

    if kind == "st":
        application = data.own(user, value)

        if not application:
            return await reply(
                update,
                "Lamaran tidak ditemukan.",
            )

        return await send_status(update, application)

    if kind == "up":
        application = data.own(user, value)

        if not application:
            return await reply(
                update,
                "Lamaran tidak ditemukan.",
            )

        keyboard = M([
            [
                B(
                    status,
                    callback_data=f"us:{value}:{index}",
                )
            ]
            for index, status in enumerate(STATUSES)
        ])

        return await reply(
            update,
            (
                f"Pilih status baru untuk:\n"
                f"{application.position} @ {application.company_name}"
            ),
            keyboard,
        )

    if kind == "us":
        try:
            application_id, index = value.rsplit(":", 1)
            index = int(index)

            if index < 0 or index >= len(STATUSES):
                raise ValueError
        except ValueError:
            return await reply(
                update,
                "Pilihan status tidak valid.",
            )

        application = data.set_status(
            user,
            application_id,
            STATUSES[index],
        )

        if not application:
            return await reply(
                update,
                "Gagal memperbarui status. "
                "Pastikan lamaran masih tersedia.",
            )

        return await reply(
            update,
            f"Status berhasil diperbarui!\n\n"
            f"{application.position} @ {application.company_name}\n"
            f"Status sekarang: {application.status}",
        )

    if kind == "nt":
        application = data.own(user, value)

        if not application:
            return await reply(
                update,
                "Lamaran tidak ditemukan.",
            )

        context.user_data["note_for"] = value

        return await reply(
            update,
            "Kirim catatan singkat sebagai pesan berikutnya.\n\n"
            "Contoh: HR menghubungi untuk jadwal interview.",
        )

    if kind == "rd":
        if value == "n":
            data.toggle_notif(user)
        else:
            try:
                data.toggle_day(user, int(value))
            except ValueError:
                return await reply(
                    update,
                    "Pengaturan pengingat tidak valid.",
                )

        return await show_settings(update, user)


async def text(update, context):
    """Menangani kode koneksi dan catatan lamaran."""

    telegram_id = update.effective_user.id
    message = (update.effective_message.text or "").strip()

    user = data.user_for(telegram_id)

    if not user:
        if re.fullmatch(r"\d{6}", message):
            success = data.link(message, telegram_id)

            if success:
                return await reply(
                    update,
                    "Akun berhasil terhubung ke JOBBY!\n"
                    "Ketik /help untuk melihat daftar perintah.",
                )

            return await reply(
                update,
                "Kode tidak valid, sudah digunakan, atau kedaluwarsa. "
                "Buat kode baru melalui website JOBBY.",
            )

        return await reply(
            update,
            "Akun belum terhubung.\n"
            "Kirim kode koneksi dari website atau gunakan /start.",
        )

    application_id = context.user_data.pop(
        "note_for",
        None,
    )

    if application_id:
        if not message:
            return await reply(
                update,
                "Catatan tidak boleh kosong.",
            )

        application = data.add_note(
            user,
            application_id,
            message,
        )

        return await reply(
            update,
            (
                "Catatan berhasil disimpan ke lamaran JOBBY."
                if application
                else "Lamaran tidak ditemukan. Catatan gagal disimpan."
            ),
        )

    await reply(
        update,
        "Pesan diterima. Ketik /help untuk melihat daftar perintah.",
    )
