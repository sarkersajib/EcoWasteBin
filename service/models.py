
from django.db import models
from django.utils import timezone


class WasteCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(
        upload_to="waste_categories/",
        blank=True,
        null=True,
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Waste Categories"

    def __str__(self):
        return self.name


class WastePrice(models.Model):
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.CASCADE,
        related_name="prices",
    )
    price_per_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )
    effective_date = models.DateField(default=timezone.localdate)
    available_quantity_kg = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-effective_date", "-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["category", "effective_date"],
                name="unique_daily_waste_price",
            )
        ]

    def __str__(self):
        return (
            f"{self.category.name} - "
            f"৳{self.price_per_kg}/kg - {self.effective_date}"
        )
