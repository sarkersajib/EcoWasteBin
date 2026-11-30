
from django.conf import settings
from django.db import models
from django.utils import timezone


class PickupRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACCEPTED = "ACCEPTED", "Accepted"
        COLLECTED = "COLLECTED", "Collected"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    listing = models.OneToOneField(
        "marketplace.WasteListing",
        on_delete=models.CASCADE,
        related_name="pickup_request",
    )
    collector = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_pickups",
        limit_choices_to={"role": "COLLECTOR"},
    )
    pickup_address = models.TextField()
    scheduled_at = models.DateTimeField(
        null=True,
        blank=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Pickup #{self.pk} - {self.status}"
