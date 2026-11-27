
"""Logika Telegram Bot JOBBY yang terhubung langsung ke Supabase."""

from datetime import datetime, timedelta, date, time
from zoneinfo import ZoneInfo
from types import SimpleNamespace

from supabase import create_client

import config


supabase = create_client(
    config.SUPABASE_URL,
    config.SUPABASE_SERVICE_ROLE_KEY,
)

STATUSES = [
    "Wishlist",
    "Applied",
    "Document Screening",
    "Assessment Test",
    "Interview",
    "Offering",
    "Accepted",
    "Rejected",
    "Withdrawn",
]

IN_PROGRESS = [
    "Applied",
    "Document Screening",
    "Assessment Test",
    "Interview",
    "Offering",
]

TERMINAL_STATUSES = [
    "Accepted",
    "Rejected",
    "Withdrawn",
]

DEFAULT_PREFERENCES = {
    "reminder_days": "3,1,0",
    "briefing_time": "08:00",
    "telegram_notifications": True,
}


def now():
    return datetime.now(ZoneInfo(config.TZ))


def fdt(value):
    if not value:
        return "-"

    if isinstance(value, str):
        value = parse_datetime(value)

    return value.astimezone(ZoneInfo(config.TZ)).strftime(
        "%d %b %Y, %H:%M"
    )


def parse_datetime(value):
    if isinstance(value, datetime):
        result = value
    else:
        result = datetime.fromisoformat(
            str(value).replace("Z", "+00:00")
        )

    if result.tzinfo is None:
        result = result.replace(tzinfo=ZoneInfo(config.TZ))

    return result.astimezone(ZoneInfo(config.TZ))


def parse_date(value):
    if not value:
        return None

    if isinstance(value, date):
        return value

    return date.fromisoformat(str(value)[:10])


def to_dict(value):
    return value if isinstance(value, dict) else {}


def obj(value):
    return SimpleNamespace(**to_dict(value))


def user_name(user):
    return getattr(user, "name", None) or "Pengguna JOBBY"


def reminder_days(preference):
    raw = preference.get("reminder_days", "3,1,0")

    if isinstance(raw, list):
        return [int(day) for day in raw]

    try:
        return [
            int(day.strip())
            for day in str(raw).split(",")
            if day.strip()
        ]
    except (TypeError, ValueError):
        return [3, 1, 0]


def user_for(tg_id):
    result = (
        supabase.table("telegram_accounts")
        .select("user_id, telegram_user_id")
        .eq("telegram_user_id", tg_id)
        .limit(1)
        .execute()
    )

    if not result.data:
        return None

    user_id = result.data[0]["user_id"]

    try:
        auth_user = supabase.auth.admin.get_user_by_id(user_id)
        user_data = auth_user.user

        metadata = user_data.user_metadata or {}
        name = (
            metadata.get("full_name")
            or metadata.get("name")
            or metadata.get("display_name")
            or user_data.email
            or "Pengguna JOBBY"
        )
    except Exception:
        name = "Pengguna JOBBY"

    return SimpleNamespace(
        id=user_id,
        name=name,
    )


def link(code, tg_id):
    code = str(code).strip()

    if not code.isdigit() or len(code) != 6:
        return False

    result = (
        supabase.table("telegram_link_codes")
        .select("*")
        .eq("code", code)
        .eq("used", False)
        .gt("expires_at", now().isoformat())
        .limit(1)
        .execute()
    )

    if not result.data:
        return False

    link_code = result.data[0]
    user_id = link_code["user_id"]

    existing = (
        supabase.table("telegram_accounts")
        .select("id")
        .eq("telegram_user_id", tg_id)
        .limit(1)
        .execute()
    )

    if existing.data:
        return False

    account_for_user = (
        supabase.table("telegram_accounts")
        .select("id")
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )

    if account_for_user.data:
        return False

    try:
        supabase.table("telegram_accounts").insert({
            "user_id": user_id,
            "telegram_user_id": tg_id,
        }).execute()

        supabase.table("telegram_link_codes").update({
            "used": True,
        }).eq("id", link_code["id"]).execute()

        return True

    except Exception:
        return False


def disconnect(tg_id):
    supabase.table("telegram_accounts").delete().eq(
        "telegram_user_id", tg_id
    ).execute()


def own(user, app_id):
    result = (
        supabase.table("applications")
        .select("*")
        .eq("id", app_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )

    return obj(result.data[0]) if result.data else None


def last_change(application):
    value = (
        getattr(application, "updated_at", None)
        or getattr(application, "created_at", None)
    )

    return parse_datetime(value) if value else now()


def summary_text(user):
    result = (
        supabase.table("applications")
        .select("status")
        .eq("user_id", user.id)
        .execute()
    )

    counts = {}

    for row in result.data:
        status = row.get("status", "Wishlist")
        counts[status] = counts.get(status, 0) + 1

    recent = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .limit(5)
        .execute()
    )

    total = sum(counts.values())
    active = sum(counts.get(status, 0) for status in IN_PROGRESS)

    lines = [
        f"Ringkasan lamaran {user_name(user)}",
        f"Total: {total}",
        f"Dalam proses: {active}",
        f"Interview: {counts.get('Interview', 0)}",
        f"Diterima: {counts.get('Accepted', 0)}",
        f"Ditolak: {counts.get('Rejected', 0)}",
        "",
        "Terbaru:",
    ]

    lines.extend(
        f"- {row['position']} @ {row['company_name']} [{row['status']}]"
        for row in recent.data
    )

    if not recent.data:
        lines.append("Belum ada lamaran.")

    return "\n".join(lines)


def applications_text(user):
    result = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .limit(20)
        .execute()
    )

    if not result.data:
        return "Belum ada lamaran."

    return "Lamaran (20 terbaru):\n" + "\n".join(
        f"- {row['position']} @ {row['company_name']} [{row['status']}]"
        for row in result.data
    )


def find_apps(user, query):
    result = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .or_(
            f"company_name.ilike.%{query}%,position.ilike.%{query}%"
        )
        .limit(8)
        .execute()
    )

    return [obj(row) for row in result.data]


def status_text(application):
    changed = last_change(application)

    return (
        f"{application.position} @ {application.company_name}\n"
        f"Status: {application.status}\n"
        f"Tanggal melamar: {application.applied_date or '-'}\n"
        f"Terakhir diperbarui: {changed.strftime('%d %b %Y')}\n"
        "Riwayat perubahan status belum tersedia."
    )


def upcoming_text(user):
    current = now()
    items = []

    events = (
        supabase.table("events")
        .select("*")
        .eq("user_id", user.id)
        .gte("starts_at", current.isoformat())
        .order("starts_at")
        .limit(10)
        .execute()
    )

    for event in events.data:
        starts = parse_datetime(event["starts_at"])

        items.append((
            starts,
            f"{fdt(starts)} - {event['event_type']}: {event['title']}",
        ))

    deadlines = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "Wishlist")
        .not_.is_("deadline", "null")
        .gte("deadline", current.date().isoformat())
        .execute()
    )

    for application in deadlines.data:
        deadline = parse_date(application["deadline"])

        items.append((
            datetime.combine(
                deadline,
                time.min,
                tzinfo=ZoneInfo(config.TZ),
            ),
            f"{deadline:%d %b %Y} - Deadline: "
            f"{application['position']} @ {application['company_name']}",
        ))

    for application in followup_apps(user):
        items.append((
            current,
            f"Sekarang - Follow-up: "
            f"{application.position} @ {application.company_name}",
        ))

    items.sort(key=lambda item: item[0])

    if not items:
        return "Tidak ada aktivitas mendatang."

    return "Aktivitas mendatang:\n" + "\n".join(
        f"- {description}" for _, description in items
    )


def followup_apps(user, days=7):
    cutoff = now() - timedelta(days=days)

    result = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .in_("status", IN_PROGRESS)
        .execute()
    )

    rows = []

    for row in result.data:
        application = obj(row)

        if last_change(application) <= cutoff:
            rows.append(application)

    return rows


def followups_text(user):
    rows = followup_apps(user)

    if not rows:
        return "Tidak ada follow-up yang tertunda."

    return (
        "Perlu follow-up (tanpa kabar >7 hari):\n"
        + "\n".join(
            f"- {application.position} @ "
            f"{application.company_name} [{application.status}]"
            for application in rows
        )
    )


def pending_items(user, limit=5):
    result = (
        supabase.table("checklist_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("done", False)
        .order("created_at")
        .limit(limit)
        .execute()
    )

    return [obj(row) for row in result.data]


def prefs(user):
    result = (
        supabase.table("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )

    if result.data:
        preference = result.data[0]
    else:
        inserted = (
            supabase.table("user_preferences")
            .insert({
                "user_id": user.id,
                **DEFAULT_PREFERENCES,
            })
            .execute()
        )

        preference = inserted.data[0]

    preference = dict(preference)
    preference["reminder_days"] = reminder_days(preference)

    return SimpleNamespace(
        **preference,
        to_dict=lambda: preference,
    )


def reminders_text(user):
    preference = prefs(user).to_dict()

    events = (
        supabase.table("events")
        .select("*")
        .eq("user_id", user.id)
        .gte("starts_at", now().isoformat())
        .order("starts_at")
        .limit(5)
        .execute()
    )

    days = preference["reminder_days"]

    result = (
        f"Pengingat: H-{', H-'.join(map(str, days))} "
        f"| notifikasi "
        f"{'aktif' if preference['telegram_notifications'] else 'mati'}\n"
    )

    if events.data:
        result += "Jadwal berikutnya:\n"
        result += "\n".join(
            f"- {fdt(event['starts_at'])} {event['title']}"
            for event in events.data
        )
    else:
        result += "Belum ada jadwal."

    return result


def set_status(user, app_id, status):
    application = own(user, app_id)

    if not application or status not in STATUSES:
        return None

    result = (
        supabase.table("applications")
        .update({
            "status": status,
            "updated_at": now().isoformat(),
        })
        .eq("id", app_id)
        .eq("user_id", user.id)
        .execute()
    )

    return obj(result.data[0]) if result.data else None


def add_note(user, app_id, text):
    application = own(user, app_id)

    if not application:
        return None

    existing = (
        supabase.table("notes")
        .select("id, content")
        .eq("user_id", user.id)
        .eq("application_id", app_id)
        .eq("category", "General Notes")
        .limit(1)
        .execute()
    )

    timestamp = now().strftime("%d %b %Y")
    new_content = f"[{timestamp}] {text.strip()}"

    if existing.data:
        note = existing.data[0]
        content = note.get("content") or ""

        supabase.table("notes").update({
            "content": (
                content + ("\n" if content else "") + new_content
            ),
            "updated_at": now().isoformat(),
        }).eq("id", note["id"]).eq(
            "user_id", user.id
        ).execute()
    else:
        supabase.table("notes").insert({
            "user_id": user.id,
            "application_id": app_id,
            "title": "Catatan Telegram",
            "content": new_content,
            "category": "General Notes",
        }).execute()

    return application


def toggle_day(user, day):
    if day not in [0, 1, 2, 3, 4, 5, 6, 7, 14, 30]:
        return

    preference = prefs(user).to_dict()
    days = set(preference["reminder_days"])

    if day in days:
        days.remove(day)
    else:
        days.add(day)

    supabase.table("user_preferences").update({
        "reminder_days": ",".join(
            str(value) for value in sorted(days, reverse=True)
        ),
        "updated_at": now().isoformat(),
    }).eq("user_id", user.id).execute()


def toggle_notif(user):
    preference = prefs(user).to_dict()

    supabase.table("user_preferences").update({
        "telegram_notifications": not preference["telegram_notifications"],
        "updated_at": now().isoformat(),
    }).eq("user_id", user.id).execute()


def set_time(user, hhmm):
    try:
        datetime.strptime(hhmm, "%H:%M")
    except ValueError:
        return False

    supabase.table("user_preferences").update({
        "briefing_time": hhmm,
        "updated_at": now().isoformat(),
    }).eq("user_id", user.id).execute()

    return True


def event_text(event, delta):
    when = "HARI INI" if delta == 0 else f"H-{delta}"

    application = None

    if event.get("application_id"):
        result = (
            supabase.table("applications")
            .select("*")
            .eq("id", event["application_id"])
            .eq("user_id", event["user_id"])
            .limit(1)
            .execute()
        )

        if result.data:
            application = result.data[0]

    result = (
        f"Pengingat {when}: {event['event_type']}\n"
        f"{event['title']}\n"
    )

    if application:
        result += (
            f"Perusahaan: {application['company_name']}\n"
            f"Posisi: {application['position']}\n"
        )

    result += (
        f"Waktu: {fdt(event['starts_at'])}\n"
        f"Lokasi/Link: {event.get('location') or '-'}"
    )

    if application:
        notes = (
            supabase.table("notes")
            .select("id, title")
            .eq("application_id", application["id"])
            .eq("user_id", event["user_id"])
            .execute()
        )

        if notes.data:
            result += "\n\nCatatan persiapan:\n"

            for note in notes.data:
                checklist = (
                    supabase.table("checklist_items")
                    .select("done")
                    .eq("note_id", note["id"])
                    .eq("user_id", event["user_id"])
                    .execute()
                )

                done = sum(
                    1 for item in checklist.data if item["done"]
                )

                result += (
                    f"- {note['title']} "
                    f"({done}/{len(checklist.data)})\n"
                )

    return result


def briefing_text(user, current):
    applications = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .in_("status", IN_PROGRESS)
        .execute()
    )

    start = datetime.combine(
        current.date(),
        time.min,
        tzinfo=ZoneInfo(config.TZ),
    )

    end = start + timedelta(days=1)

    events = (
        supabase.table("events")
        .select("*")
        .eq("user_id", user.id)
        .gte("starts_at", start.isoformat())
        .lt("starts_at", end.isoformat())
        .order("starts_at")
        .execute()
    )

    deadlines = (
        supabase.table("applications")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "Wishlist")
        .gte("deadline", current.date().isoformat())
        .lte(
            "deadline",
            (current.date() + timedelta(days=3)).isoformat(),
        )
        .execute()
    )

    pending = pending_items(user)

    followups = followup_apps(user)

    return (
        f"Briefing pagi, {user_name(user)}\n"
        f"Lamaran aktif: {len(applications.data)}\n\n"
        "Jadwal hari ini:\n"
        + (
            "\n".join(
                f"- {parse_datetime(event['starts_at']):%H:%M} "
                f"{event['title']}"
                for event in events.data
            )
            or "- tidak ada"
        )
        + "\n\nDeadline 3 hari ke depan:\n"
        + (
            "\n".join(
                f"- {parse_date(row['deadline']):%d %b} "
                f"{row['position']} @ {row['company_name']}"
                for row in deadlines.data
            )
            or "- tidak ada"
        )
        + "\n\nPerlu follow-up:\n"
        + (
            "\n".join(
                f"- {application.position} @ {application.company_name}"
                for application in followups
            )
            or "- tidak ada"
        )
        + "\n\nChecklist belum selesai:\n"
        + (
            "\n".join(f"- {item.text}" for item in pending)
            or "- tidak ada"
        )
    )


def due_messages(current=None):
    """Mengambil pengingat yang jatuh tempo dari Supabase."""

    current = current or now()
    today = current.date()
    output = []

    accounts = (
        supabase.table("telegram_accounts")
        .select("user_id, telegram_user_id")
        .execute()
    )

    for account in accounts.data:
        user_id = account["user_id"]
        chat_id = account["telegram_user_id"]

        preference_result = (
            supabase.table("user_preferences")
            .select("*")
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )

        if preference_result.data:
            preference = preference_result.data[0]
        else:
            preference = DEFAULT_PREFERENCES.copy()

        if not preference.get("telegram_notifications", True):
            continue

        days = reminder_days(preference)

        def add(key, message):
            exists = (
                supabase.table("notification_logs")
                .select("id")
                .eq("user_id", user_id)
                .eq("ref", key)
                .limit(1)
                .execute()
            )

            if not exists.data:
                output.append({
                    "chat_id": chat_id,
                    "user_id": user_id,
                    "key": key,
                    "text": message,
                })

        events = (
            supabase.table("events")
            .select("*")
            .eq("user_id", user_id)
            .gte("starts_at", current.isoformat())
            .execute()
        )

        for event in events.data:
            starts = parse_datetime(event["starts_at"])
            delta = (starts.date() - today).days

            if delta in days:
                add(
                    f"ev:{event['id']}:d{delta}",
                    event_text(event, delta),
                )

        applications = (
            supabase.table("applications")
            .select("*")
            .eq("user_id", user_id)
            .eq("status", "Wishlist")
            .not_.is_("deadline", "null")
            .execute()
        )

        for application in applications.data:
            deadline = parse_date(application["deadline"])
            delta = (deadline - today).days

            if delta in days:
                label = "HARI INI" if delta == 0 else f"H-{delta}"

                add(
                    f"dl:{application['id']}:d{delta}",
                    f"Deadline {label}: {application['position']} "
                    f"@ {application['company_name']} "
                    f"({deadline:%d %b %Y})",
                )

        user = SimpleNamespace(
            id=user_id,
            name="Pengguna JOBBY",
        )

        for application in followup_apps(user):
            changed = last_change(application)

            add(
                f"fu:{application.id}:{changed:%Y%m%d}",
                f"Follow-up: {application.position} "
                f"@ {application.company_name} belum ada kabar sejak "
                f"{changed:%d %b %Y} (status {application.status}).",
            )

        yesterday = today - timedelta(days=1)

        interviews = (
            supabase.table("events")
            .select("*")
            .eq("user_id", user_id)
            .eq("event_type", "Interview")
            .gte(
                "starts_at",
                datetime.combine(
                    yesterday,
                    time.min,
                    tzinfo=ZoneInfo(config.TZ),
                ).isoformat(),
            )
            .lt(
                "starts_at",
                datetime.combine(
                    today,
                    time.min,
                    tzinfo=ZoneInfo(config.TZ),
                ).isoformat(),
            )
            .execute()
        )

        for event in interviews.data:
            add(
                f"fi:{event['id']}",
                f"Kemarin kamu interview: {event['title']}. "
                "Sudah kirim email terima kasih/follow-up?",
            )

        try:
            briefing_time = datetime.strptime(
                preference.get("briefing_time", "08:00"),
                "%H:%M",
            ).time()

            briefing_at = datetime.combine(
                today,
                briefing_time,
                tzinfo=ZoneInfo(config.TZ),
            )

            if briefing_at <= current <= briefing_at + timedelta(hours=3):
                add(
                    f"brief:{today}",
                    briefing_text(user, current),
                )

        except ValueError:
            pass

    return output


def mark_sent(user_id, key):
    supabase.table("notification_logs").insert({
        "user_id": user_id,
        "kind": key.split(":")[0],
        "ref": key,
    }).execute()
