from celery import shared_task

from config.celery import app


@shared_task
def double(number: int) -> int:
    return number * 2


def test_the_celery_app_reads_django_settings() -> None:
    assert app.conf.task_always_eager is True


def test_tasks_run_eagerly_under_test() -> None:
    assert double.delay(21).get(timeout=1) == 42
