
from django.conf import settings
from django.db import models


class WasteListing(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACCEPTED = "ACCEPTED", "Accepted"
        COLLECTED = "COLLECTED", "Collected"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="waste_listings",
    )
    category = models.ForeignKey(
        "service.WasteCategory",
        on_delete=models.PROTECT,
        related_name="listings",
    )
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    image = models.ImageField(
        upload_to="waste_listings/",
        blank=True,
        null=True,
    )
    quantity_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )
    price_per_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )
    pickup_address = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def estimated_total(self):
        return self.quantity_kg * self.price_per_kg

    def __str__(self):
        return f"{self.title} - {self.seller}"
