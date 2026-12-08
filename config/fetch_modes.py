from django.conf import settings
from django.db.models import FETCH_PEERS, FETCH_RAISE
from django.db.models.fetch_modes import FetchMode


def selector_fetch_mode() -> FetchMode:
    return FETCH_RAISE if settings.RAISE_ON_LAZY_FETCH else FETCH_PEERS
